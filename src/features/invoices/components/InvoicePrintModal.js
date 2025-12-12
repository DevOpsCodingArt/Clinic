"use client";

import { useState, useEffect } from "react";
import { X, Printer, AlertCircle } from "lucide-react";
import { db } from "@/lib/supabase";
import { useToast } from "@/shared/components/ui";
import { logger } from "@/lib/logger";

export default function InvoicePrintModal({ isOpen, onClose, invoiceId }) {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [clinicSettings, setClinicSettings] = useState({});
  const [printerSettings, setPrinterSettings] = useState({
    defaultPrinter: null,
    printers: [],
  });

  const isElectron =
    typeof window !== "undefined" && !!window.electronAPI?.isElectron;

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadData();
    } else if (!isOpen) {
      setTimeout(() => {
        setInvoice(null);
      }, 300);
    }
  }, [isOpen, invoiceId]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load invoice, clinic settings, and printer settings in parallel
      const [invoiceData, clinicSettingsArr, printerSettingsArr] =
        await Promise.all([
          db.invoices.getById(invoiceId),
          db.settings.getByCategory("clinic"),
          db.settings.getByCategory("printer"),
        ]);

      setInvoice(invoiceData);

      // Parse clinic settings
      const parsedClinic = (clinicSettingsArr || []).reduce((acc, s) => {
        let value = s.setting_value;
        if (s.setting_type === "boolean")
          value = value === "true" || value === true;
        if (s.setting_type === "number") value = parseFloat(value);
        if (s.setting_type === "json") {
          try {
            value = JSON.parse(value);
          } catch (e) {}
        }
        acc[s.setting_key] = value;
        return acc;
      }, {});

      setClinicSettings({
        clinic_name: parsedClinic.clinic_name || "Clinical MS",
        phone: parsedClinic.phone || "",
        address: parsedClinic.address || "",
        logo_url: parsedClinic.logo_url || "",
        ...parsedClinic,
      });

      // Parse printer settings
      const defaultPrinter = printerSettingsArr?.find(
        (s) => s.setting_key === "default_printer"
      );
      const savedPrinters = printerSettingsArr?.find(
        (s) => s.setting_key === "saved_printers"
      );

      setPrinterSettings({
        defaultPrinter: defaultPrinter?.setting_value || null,
        printers: savedPrinters?.setting_value
          ? JSON.parse(savedPrinters.setting_value)
          : [],
      });
    } catch (err) {
      logger.error("Error loading data for print modal", err);
      toast.error("Failed to load invoice data");
    } finally {
      setLoading(false);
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

  const handlePrint = async () => {
    if (!isElectron) {
      toast.warning("Printing requires the desktop app (Electron)");
      return;
    }

    if (!printerSettings.defaultPrinter) {
      toast.error(
        "No default printer configured. Please set up a printer in Settings."
      );
      return;
    }

    if (!invoice) {
      toast.error("No invoice data to print");
      return;
    }

    setPrinting(true);

    try {
      // Prepare receipt data for thermal printer
      const receiptData = {
        clinicName: clinicSettings.clinic_name || "Clinical MS",
        logoUrl: clinicSettings.logo_url || "",
        invoiceNumber: invoice.invoice_number,
        dueDate: formatDate(invoice.due_date || invoice.invoice_date),
        patientName: invoice.patients?.name || "N/A",
        items: (invoice.invoice_items || []).map((item) => ({
          name: item.description,
          quantity: item.quantity || 1,
          price: parseFloat(item.amount || 0),
        })),
        subtotal: parseFloat(invoice.subtotal || invoice.total || 0),
        paid: parseFloat(invoice.paid_amount || 0),
        balanceDue: parseFloat(invoice.outstanding || 0),
        footerMessage: "Thank you for your visit!",
      };

      // Send to thermal printer via Electron API
      const result = await window.electronAPI.printInvoice(
        printerSettings.defaultPrinter,
        receiptData
      );

      if (result?.success) {
        toast.success("Receipt printed successfully!");
        onClose();
      } else if (result?.canceled) {
        toast.info("Print canceled");
      } else {
        toast.error(`Print failed: ${result?.reason || "Unknown error"}`);
      }
    } catch (error) {
      logger.error("Print error:", error);
      toast.error("Failed to print receipt");
    } finally {
      setPrinting(false);
    }
  };

  if (!isOpen) return null;

  const total = parseFloat(invoice?.total || invoice?.subtotal || 0);
  const paid = parseFloat(invoice?.paid_amount || 0);
  const balanceDue = parseFloat(invoice?.outstanding || total - paid);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 top-[-30%] bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Printer className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Print Receipt
              </h2>
              <p className="text-xs text-slate-500">Preview before printing</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : invoice ? (
            <>
              {/* Receipt Preview */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 font-mono text-sm">
                {/* Clinic Header */}
                <div className="text-center mb-4">
                  {/* Logo */}
                  {clinicSettings.logo_url && (
                    <div className="flex justify-center mb-3">
                      <div className="p-1.5 border-2 border-primary rounded-lg bg-white w-16 h-16 flex items-center justify-center overflow-hidden">
                        <img
                          src={clinicSettings.logo_url}
                          alt="Clinic Logo"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.target.parentElement.style.display = 'none';
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <h3 className="text-base font-bold text-slate-800">
                    {clinicSettings.clinic_name}
                  </h3>
                  <p className="text-xs text-slate-500">RECEIPT</p>
                </div>

                {/* Dashed separator */}
                <div className="border-t border-dashed border-slate-300 my-3"></div>

                {/* Invoice Details */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Bill #</span>
                    <span className="font-medium text-slate-800">
                      {invoice.invoice_number}
                    </span>
                  </div>
                  {/* Only show due date if there's a balance due */}
                  {balanceDue > 0 && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Due Date</span>
                      <span className="text-slate-800">
                        {formatDate(invoice.due_date || invoice.invoice_date)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-600">Patient</span>
                    <span className="text-slate-800">
                      {invoice.patients?.name || "N/A"}
                    </span>
                  </div>
                </div>

                {/* Dashed separator */}
                <div className="border-t border-dashed border-slate-300 my-3"></div>

                {/* Items Header */}
                <div className="flex justify-between text-xs font-semibold text-slate-700 mb-2">
                  <span>Description</span>
                  <div className="flex gap-4">
                    <span className="w-8 text-center">Qty</span>
                    <span className="w-16 text-right">Amount</span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-1.5">
                  {(invoice.invoice_items || []).map((item, index) => (
                    <div key={index} className="flex justify-between text-xs">
                      <span className="text-slate-700 truncate max-w-[140px]">
                        {item.description}
                      </span>
                      <div className="flex gap-4">
                        <span className="w-8 text-center text-slate-600">
                          {item.quantity || 1}
                        </span>
                        <span className="w-16 text-right text-slate-800">
                          {parseFloat(item.amount || 0).toLocaleString(
                            "en-US",
                            {
                              minimumFractionDigits: 2,
                            }
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dashed separator */}
                <div className="border-t border-dashed border-slate-300 my-3"></div>

                {/* Totals */}
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Subtotal</span>
                    <span className="text-slate-800">
                      {total.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Paid</span>
                    <span className="text-slate-800">
                      {paid.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between font-bold text-sm mt-2">
                    <span className="text-slate-900">Balance Due</span>
                    <span className="text-slate-900">
                      {balanceDue.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>

                {/* Dashed separator */}
                <div className="border-t border-dashed border-slate-300 my-3"></div>

                {/* Footer */}
                <div className="text-center">
                  <p className="text-xs text-slate-600">
                    Thank you for your visit!
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Printed: {new Date().toLocaleDateString()}{" "}
                    {new Date().toLocaleTimeString()}
                  </p>
                </div>
              </div>

              {/* Printer Info */}
              {printerSettings.defaultPrinter ? (
                <div className="mt-4 p-3 bg-secondary/5 border border-secondary/20 rounded-lg">
                  <div className="flex items-center gap-2 text-xs">
                    <Printer className="w-4 h-4 text-secondary" />
                    <span className="text-slate-600">Printer:</span>
                    <span className="font-medium text-slate-800">
                      {printerSettings.defaultPrinter}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex items-center gap-2 text-xs text-amber-700">
                    <AlertCircle className="w-4 h-4" />
                    <span>No default printer configured</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-8 text-slate-500">
              No invoice data available
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-100 transition-colors font-medium text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            disabled={printing || loading || !printerSettings.defaultPrinter}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-lg hover:shadow-lg transition-all font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {printing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                Printing...
              </>
            ) : (
              <>
                <Printer className="w-4 h-4" />
                Print Receipt
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
