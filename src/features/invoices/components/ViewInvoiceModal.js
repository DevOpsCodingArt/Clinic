"use client";

import { useState, useEffect } from "react";
import { Drawer } from "@/shared/components/ui";
import { db } from "@/lib/supabase";
import {
  FileText,
  User,
  Calendar,
  CreditCard,
  Package,
  DollarSign,
  Stethoscope,
  Download,
} from "lucide-react";
import { logger } from "@/lib/logger";
import jsPDF from "jspdf";
import "jspdf-autotable";

export default function ViewInvoiceModal({ isOpen, onClose, invoiceId }) {
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [clinicSettings, setClinicSettings] = useState({});

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadInvoice();
      loadClinicSettings();
    } else if (!isOpen) {
      setTimeout(() => {
        setInvoice(null);
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadInvoice = async () => {
    try {
      setLoading(true);
      const invoiceData = await db.invoices.getById(invoiceId);
      setInvoice(invoiceData);
    } catch (err) {
      logger.error("Error loading invoice in view modal", err);
    } finally {
      setLoading(false);
    }
  };

  const loadClinicSettings = async () => {
    try {
      const settings = await db.settings.getByCategory("clinic");
      const parsed = (settings || []).reduce((acc, s) => {
        let value = s.setting_value;
        if (s.setting_type === "boolean")
          value = value === "true" || value === true;
        if (s.setting_type === "number") value = parseFloat(value);
        if (s.setting_type === "json") value = JSON.parse(value);
        acc[s.setting_key] = value;
        return acc;
      }, {});

      setClinicSettings({
        clinic_name: parsed.clinic_name || "Clinical Management System",
        registration_number: parsed.registration_number || "REG-12345",
        phone: parsed.phone || "+1-800-CLINIC",
        email: parsed.email || "info@clinic.com",
        website: parsed.website || "www.clinic.com",
        address: parsed.address || "123 Medical Center, Healthcare City",
        logo_url: parsed.logo_url || "",
        ...parsed,
      });
    } catch (err) {
      logger.error("Error loading clinic settings", err);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const getStatusColor = (status) => {
    const statusLower = (status || "").toLowerCase();
    if (statusLower === "paid")
      return "bg-secondary/10 text-secondary-dark border-secondary/20";
    if (statusLower === "partially paid")
      return "bg-accent/10 text-accent-dark border-accent/20";
    return "bg-red-100 text-red-700 border-red-200";
  };

  const generatePDF = async () => {
    if (!invoice) return;

    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.width;
      let yPos = 20;

      // Add logo if available
      if (clinicSettings.logo_url) {
        try {
          // Convert logo to base64 if needed
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = clinicSettings.logo_url;
          await new Promise((resolve, reject) => {
            img.onload = () => resolve();
            img.onerror = () => reject();
          });
          doc.addImage(img, "PNG", 15, yPos, 30, 30);
        } catch (err) {
          logger.error("Failed to load logo in PDF", err);
        }
      }

      // Clinic Info (Header)
      doc.setFontSize(18);
      doc.setFont("helvetica", "bold");
      doc.text(clinicSettings.clinic_name || "Clinical Management System", 50, yPos + 5);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text(clinicSettings.address || "", 50, yPos + 12);
      doc.text(`Phone: ${clinicSettings.phone || ""}  Email: ${clinicSettings.email || ""}`, 50, yPos + 17);
      if (clinicSettings.registration_number) {
        doc.text(`License: ${clinicSettings.registration_number}`, 50, yPos + 22);
      }

      // Invoice Number and Date (Right aligned)
      doc.setFontSize(14);
      doc.setFont("helvetica", "bold");
      doc.text("INVOICE", pageWidth - 15, yPos + 5, { align: "right" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(invoice.invoice_number, pageWidth - 15, yPos + 12, { align: "right" });
      doc.text(formatDate(invoice.invoice_date), pageWidth - 15, yPos + 17, { align: "right" });

      yPos += 40;

      // Patient and Doctor Info
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Bill To:", 15, yPos);
      doc.text("Doctor:", pageWidth / 2 + 10, yPos);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      yPos += 7;
      doc.text(invoice.patients?.name || "N/A", 15, yPos);
      doc.text(invoice.doctors?.name || "N/A", pageWidth / 2 + 10, yPos);
      yPos += 5;
      doc.text(`MR: ${invoice.patients?.mr_number || "N/A"}`, 15, yPos);
      doc.text(invoice.doctors?.specialization || "", pageWidth / 2 + 10, yPos);
      yPos += 5;
      doc.text(`Phone: ${invoice.patients?.phone || "N/A"}`, 15, yPos);

      yPos += 12;

      // Invoice Items Table
      const tableData = (invoice.invoice_items || []).map((item, idx) => [
        idx + 1,
        item.description,
        item.quantity,
        `Rs ${parseFloat(item.unit_price || 0).toLocaleString()}`,
        `Rs ${parseFloat(item.amount || 0).toLocaleString()}`,
      ]);

      doc.autoTable({
        startY: yPos,
        head: [["#", "Description", "Qty", "Unit Price", "Amount"]],
        body: tableData,
        theme: "striped",
        headStyles: { fillColor: [41, 128, 185], textColor: 255, fontStyle: "bold" },
        styles: { fontSize: 9 },
        columnStyles: {
          0: { cellWidth: 10, halign: "center" },
          1: { cellWidth: 80 },
          2: { cellWidth: 15, halign: "center" },
          3: { cellWidth: 30, halign: "right" },
          4: { cellWidth: 35, halign: "right" },
        },
      });

      yPos = doc.lastAutoTable.finalY + 10;

      // Financial Summary
      const summaryX = pageWidth - 80;
      doc.setFontSize(9);
      doc.text("Subtotal:", summaryX, yPos);
      doc.text(`Rs ${parseFloat(invoice.subtotal || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      yPos += 6;
      doc.text(`Tax (${invoice.tax_rate || 0}%):`, summaryX, yPos);
      doc.text(`Rs ${parseFloat(invoice.tax_amount || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      yPos += 6;
      doc.text("Discount:", summaryX, yPos);
      doc.text(`- Rs ${parseFloat(invoice.discount || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      yPos += 8;

      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Total:", summaryX, yPos);
      doc.text(`Rs ${parseFloat(invoice.total || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      yPos += 6;

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.text("Paid Amount:", summaryX, yPos);
      doc.text(`Rs ${parseFloat(invoice.paid_amount || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      yPos += 6;

      doc.setFont("helvetica", "bold");
      doc.setTextColor(220, 38, 38);
      doc.text("Outstanding:", summaryX, yPos);
      doc.text(`Rs ${parseFloat(invoice.outstanding || 0).toLocaleString()}`, pageWidth - 15, yPos, { align: "right" });
      doc.setTextColor(0, 0, 0);

      // Notes
      if (invoice.notes) {
        yPos += 15;
        doc.setFontSize(9);
        doc.setFont("helvetica", "italic");
        doc.text(`Notes: ${invoice.notes}`, 15, yPos);
      }

      // Save PDF
      doc.save(`Invoice_${invoice.invoice_number}.pdf`);
    } catch (error) {
      logger.error("Error generating PDF", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Invoice Details"
      size="xl"
      closeOnBackdropClick={!loading}
    >
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-secondary"></div>
        </div>
      ) : invoice ? (
        <div className="space-y-4">
          {/* Invoice Header: clinic info + invoice meta */}
          <div className="flex items-start justify-between gap-4 pb-2">
            <div className="flex items-start gap-3">
              {clinicSettings.logo_url ? (
                <img
                  src={clinicSettings.logo_url}
                  alt={clinicSettings.clinic_name || "Clinic Logo"}
                  className="w-20 h-20 object-contain rounded"
                />
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded flex items-center justify-center text-sm font-semibold text-slate-600">
                  {clinicSettings.clinic_name
                    ? clinicSettings.clinic_name.charAt(0)
                    : "C"}
                </div>
              )}

              <div>
                <div className="text-xs text-slate-600">
                  {clinicSettings.clinic_name}
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {clinicSettings.address}
                </div>
                <div className="text-xs text-slate-600 mt-1">
                  {clinicSettings.phone && (
                    <span>Phone: {clinicSettings.phone}</span>
                  )}
                  {clinicSettings.email && (
                    <span className="ml-3">Email: {clinicSettings.email}</span>
                  )}
                </div>
                {clinicSettings.registration_number && (
                  <div className="text-xs text-slate-600 mt-1">
                    License: {clinicSettings.registration_number}
                  </div>
                )}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs font-medium text-slate-600 mb-0.5">
                INVOICE
              </div>
              <div className="text-xl font-bold text-slate-900">
                {invoice.invoice_number}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {formatDate(invoice.invoice_date)}
              </div>
              <div className="mt-2">
                <div
                  className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                    invoice.status
                  )}`}
                >
                  {invoice.status || "Pending"}
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Number and Date */}
          <div className="bg-gradient-to-r from-secondary/5 to-primary/5 border border-secondary/20 rounded-lg p-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-xs font-medium text-slate-600 mb-0.5">
                  Invoice Number
                </div>
                <div className="text-sm font-bold text-slate-900">
                  {invoice.invoice_number}
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-600 mb-0.5">
                  Invoice Date
                </div>
                <div className="text-sm font-bold text-slate-900 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-secondary" />
                  {formatDate(invoice.invoice_date)}
                </div>
              </div>
            </div>
          </div>

          {/* Patient and Doctor Info */}
          <div className="grid grid-cols-2 gap-3">
            {/* Patient Info */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <User className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Patient Information
                </h3>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Name:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">MR Number:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.mr_number || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Phone:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.patients?.phone || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Email:</span>
                  <span className="font-medium text-slate-900 truncate">
                    {invoice.patients?.email || "N/A"}
                  </span>
                </div>
                {invoice.patients?.address && (
                  <div className="pt-1.5 border-t border-slate-200">
                    <span className="text-slate-600">Address:</span>
                    <p className="font-medium text-slate-900 mt-0.5">
                      {invoice.patients.address}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Doctor Info */}
            <div className="bg-white border border-slate-200 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Stethoscope className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Doctor Information
                </h3>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-600">Name:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.doctors?.name || "N/A"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Specialization:</span>
                  <span className="font-medium text-slate-900">
                    {invoice.doctors?.specialization || "N/A"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Invoice Items */}
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <Package className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold text-slate-900">
                Invoice Items
              </h3>
              <span className="ml-1 px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full text-xs font-medium">
                {invoice.invoice_items?.length || 0} items
              </span>
            </div>
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-slate-50 to-slate-100">
                  <tr>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-slate-700">
                      #
                    </th>
                    <th className="text-left py-2 px-3 text-xs font-semibold text-slate-700">
                      Description
                    </th>
                    <th className="text-center py-2 px-3 text-xs font-semibold text-slate-700">
                      Qty
                    </th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-slate-700">
                      Unit Price
                    </th>
                    <th className="text-right py-2 px-3 text-xs font-semibold text-slate-700">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.invoice_items && invoice.invoice_items.length > 0 ? (
                    invoice.invoice_items.map((item, index) => (
                      <tr
                        key={item.id}
                        className="border-t border-slate-200 hover:bg-slate-50"
                      >
                        <td className="py-2 px-3 text-xs text-slate-600">
                          {index + 1}
                        </td>
                        <td className="py-2 px-3 text-xs font-medium text-slate-900">
                          {item.description}
                        </td>
                        <td className="py-2 px-3 text-xs text-center text-slate-600">
                          {item.quantity}
                        </td>
                        <td className="py-2 px-3 text-xs text-right text-slate-600">
                          Rs {parseFloat(item.unit_price || 0).toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-xs text-right font-semibold text-slate-900">
                          Rs {parseFloat(item.amount || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="py-6 text-center text-slate-500 text-xs"
                      >
                        No items found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Financial Summary */}
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-2">
              <DollarSign className="w-4 h-4 text-secondary" />
              <h3 className="text-sm font-semibold text-slate-900">
                Financial Summary
              </h3>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-medium text-slate-900">
                  Rs {parseFloat(invoice.subtotal || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">
                  Tax ({invoice.tax_rate || 0}%):
                </span>
                <span className="font-medium text-slate-900">
                  Rs {parseFloat(invoice.tax_amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Discount:</span>
                <span className="font-medium text-slate-900">
                  - Rs {parseFloat(invoice.discount || 0).toLocaleString()}
                </span>
              </div>
              <div className="border-t border-slate-300 pt-1.5 mt-1.5"></div>
              <div className="flex justify-between text-sm font-bold">
                <span className="text-slate-900">Total:</span>
                <span className="text-secondary">
                  Rs {parseFloat(invoice.total || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-secondary font-medium">Paid Amount:</span>
                <span className="font-semibold text-secondary">
                  Rs {parseFloat(invoice.paid_amount || 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold bg-red-50 px-2 py-1.5 rounded-lg border border-red-200">
                <span className="text-red-700">Outstanding:</span>
                <span className="text-red-700">
                  Rs {parseFloat(invoice.outstanding || 0).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Notes */}
          {invoice.notes && (
            <div className="bg-accent/5 border border-accent/20 rounded-lg p-2.5">
              <div className="text-xs font-semibold text-accent-dark mb-1">
                Notes:
              </div>
              <div className="text-xs text-accent-dark">{invoice.notes}</div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-3 border-t border-slate-200">
            <button
              onClick={generatePDF}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-secondary to-secondary text-white rounded-lg hover:from-secondary-dark hover:to-secondary-dark transition-all text-sm font-semibold flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all text-sm font-semibold"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-500">
          No invoice data available
        </div>
      )}
    </Drawer>
  );
}
