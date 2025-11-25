"use client";

import { useState, useMemo } from "react";
import { db } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import {
  FileText,
  Search,
  Eye,
  DollarSign,
  Plus,
  CheckCircle,
  Trash2,
  Download,
  Printer,
} from "lucide-react";
import {
  AddInvoiceModal,
  ViewInvoiceModal,
  AddPaymentModal,
  AddChargeModal,
  InvoicePrintModal,
} from "@/features/invoices/components";
import { useToast, ConfirmDialog, Pagination } from "@/shared/components/ui";
import {
  useInvoices,
  useDeleteInvoice,
  useInvalidateQueries,
} from "@/hooks/useData";
import { useDebounce } from "@/hooks/useDebounce";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function InvoicesPage() {
  const toast = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("all"); // 'today', 'week', 'month', '6months', 'year', 'all'

  // Debounce search
  const debouncedSearch = useDebounce(searchTerm, 300);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAddChargeModal, setShowAddChargeModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);

  // Confirm dialog states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showMarkPaidConfirm, setShowMarkPaidConfirm] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState(null);
  const [invoiceToMarkPaid, setInvoiceToMarkPaid] = useState(null);

  // Fetch invoices with event-based data synchronization
  const { data: invoicesData, isLoading } = useInvoices({
    page: 1,
    limit: 500,
  });
  const deleteMutation = useDeleteInvoice();
  const { invalidateInvoices } = useInvalidateQueries();

  const invoices = invoicesData || [];

  // Helper function to filter invoices by date range
  const filterByDateRange = (invoicesList) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    return invoicesList.filter((inv) => {
      const invoiceDate = new Date(inv.created_at || inv.issue_date);

      switch (dateFilter) {
        case "today":
          const invToday = new Date(
            invoiceDate.getFullYear(),
            invoiceDate.getMonth(),
            invoiceDate.getDate()
          );
          return invToday.getTime() === today.getTime();

        case "week":
          const weekAgo = new Date(today);
          weekAgo.setDate(weekAgo.getDate() - 7);
          return invoiceDate >= weekAgo;

        case "month":
          const monthAgo = new Date(today);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          return invoiceDate >= monthAgo;

        case "6months":
          const sixMonthsAgo = new Date(today);
          sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
          return invoiceDate >= sixMonthsAgo;

        case "year":
          const yearAgo = new Date(today);
          yearAgo.setFullYear(yearAgo.getFullYear() - 1);
          return invoiceDate >= yearAgo;

        case "all":
        default:
          return true;
      }
    });
  };

  // Calculate stats with memoization (filtered by date)
  const stats = useMemo(() => {
    const dateFilteredInvoices = filterByDateRange(invoices);
    const totalInvoices = dateFilteredInvoices.length;
    const pending = dateFilteredInvoices.filter(
      (inv) => inv.status === "pending" || inv.status === "Pending"
    ).length;
    const paid = dateFilteredInvoices.filter(
      (inv) => inv.status === "paid" || inv.status === "Paid"
    ).length;
    return { totalInvoices, pending, paid };
  }, [invoices, dateFilter]);

  // Memoize filtered invoices
  const filteredInvoices = useMemo(() => {
    let filtered = [...invoices];

    // Apply date filter
    filtered = filterByDateRange(filtered);

    // Apply status filter
    if (statusFilter !== "All") {
      filtered = filtered.filter(
        (inv) => inv.status === statusFilter.toLowerCase()
      );
    }

    // Apply search (debounced)
    if (debouncedSearch.trim()) {
      filtered = filtered.filter(
        (inv) =>
          inv.invoice_number
            ?.toLowerCase()
            .includes(debouncedSearch.toLowerCase()) ||
          inv.patients?.name
            ?.toLowerCase()
            .includes(debouncedSearch.toLowerCase())
      );
    }

    return filtered;
  }, [invoices, statusFilter, debouncedSearch, dateFilter]);

  const handleDelete = (id) => {
    setInvoiceToDelete(id);
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    try {
      setConfirmLoading(true);
      await deleteMutation.mutateAsync(invoiceToDelete);
      toast.success("Invoice deleted successfully!");
      setShowDeleteConfirm(false);
      setInvoiceToDelete(null);
    } catch (error) {
      logger.error("Error deleting invoice", error);
      toast.error("Failed to delete invoice. Please try again.");
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleMarkPaid = (id) => {
    setInvoiceToMarkPaid(id);
    setShowMarkPaidConfirm(true);
  };

  const confirmMarkPaid = async () => {
    try {
      setConfirmLoading(true);
      const invoice = invoices.find((inv) => inv.id === invoiceToMarkPaid);
      await db.invoices.update(invoiceToMarkPaid, {
        status: "Paid",
        paid_amount: invoice.total,
        outstanding: 0,
      });
      toast.success("Invoice marked as paid successfully!");
      setShowMarkPaidConfirm(false);
      setInvoiceToMarkPaid(null);
      invalidateInvoices();
    } catch (error) {
      logger.error("Error marking invoice as paid", error);
      toast.error("Failed to update invoice. Please try again.");
    } finally {
      setConfirmLoading(false);
    }
  };

  const handleViewInvoice = (id) => {
    setSelectedInvoiceId(id);
    setShowViewModal(true);
  };

  const handleAddPayment = (id) => {
    setSelectedInvoiceId(id);
    setShowPaymentModal(true);
  };

  const handleAddCharge = (id) => {
    setSelectedInvoiceId(id);
    setShowAddChargeModal(true);
  };

  const handlePrintReceipt = (id) => {
    setSelectedInvoiceId(id);
    setShowPrintModal(true);
  };

  const handlePrint = async (id) => {
    try {
      toast.info("Generating PDF...");

      // Get invoice details
      const invoice = await db.invoices.getById(id);

      // Load clinic settings for printable header
      const clinicSettingsArr = await db.settings.getByCategory("clinic");
      console.log(clinicSettingsArr);

      const parsedClinic = (clinicSettingsArr || []).reduce((acc, s) => {
        let v = s.setting_value;
        if (s.setting_type === "boolean") v = v === "true" || v === true;
        if (s.setting_type === "number") v = parseFloat(v);
        if (s.setting_type === "json") {
          try {
            v = JSON.parse(v);
          } catch (e) {
            // ignore parse error
          }
        }
        acc[s.setting_key] = v;
        return acc;
      }, {});

      const clinic = {
        clinic_name: parsedClinic.clinic_name || "",
        address: parsedClinic.address || "",
        phone: parsedClinic.phone || "",
        email: parsedClinic.email || "",
        registration_number: parsedClinic.registration_number || "",
        logo_url: parsedClinic.logo_url || "",
        ...parsedClinic,
      };

      // Debug: show which clinic values are used for PDF header (check browser console)
      try {
        console.log("[PDF] clinic header:", clinic);
      } catch (e) {}

      // Ensure logo is inline (data URL) for html2canvas to avoid CORS/tainted canvas.
      const ensureInlineLogo = async (logoUrl) => {
        if (!logoUrl) return "";
        if (typeof logoUrl === "string" && logoUrl.startsWith("data:"))
          return logoUrl;
        try {
          const res = await fetch(logoUrl, { mode: "cors" });
          const blob = await res.blob();
          return await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
        } catch (err) {
          console.warn(
            "[PDF] could not inline logo, falling back to original URL",
            err
          );
          return logoUrl;
        }
      };

      let logoForHtml = clinic.logo_url || "";
      try {
        logoForHtml = await ensureInlineLogo(logoForHtml);
      } catch (e) {
        console.warn("[PDF] inline logo step failed", e);
        logoForHtml = clinic.logo_url || "";
      }

      // Get current date for PDF generation timestamp
      const printDate = new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      // Create a temporary iframe for PDF generation (isolated styles)
      const iframe = document.createElement("iframe");
      iframe.style.position = "absolute";
      iframe.style.left = "-9999px";
      iframe.style.top = "0";
      iframe.style.width = "794px";
      iframe.style.height = "1122px";
      iframe.style.border = "0";
      // Use srcdoc to avoid cross-origin issues and keep content same-origin
      document.body.appendChild(iframe);

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Invoice #${invoice.invoice_number}</title>
          <meta charset="UTF-8">
          <style>
            :root { --pdf-accent: #059669; --pdf-text:#333; }
            .invoice-container { box-sizing: border-box; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; background: white; color: var(--pdf-text); }
            .invoice-container { max-width: 100%; margin: 0 auto; background: white; padding: 25px; }
            .header { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:20px; padding-bottom:15px; border-bottom:2px solid var(--pdf-accent); }
            .clinic-info { flex:1 }
            .clinic-info h1 { color: var(--pdf-accent); font-size:22px; font-weight:700; margin-bottom:5px }
            .clinic-info p { color:#666; font-size:11px; line-height:1.4; margin:2px 0 }
            .invoice-meta { text-align:right }
            .invoice-title { font-size:20px; font-weight:700; color:#1e293b; margin-bottom:5px }
            .invoice-number { font-size:13px; color:#666; margin-bottom:3px }
            .invoice-date { font-size:11px; color:#666 }
            .status-badge { display:inline-block; padding:4px 12px; border-radius:15px; font-size:10px; font-weight:600; margin-top:5px }
            .status-paid { background:#d1fae5; color:#065f46 }
            .status-pending { background:#fee2e2; color:#991b1b }
            .status-partial { background:#fef3c7; color:#92400e }
            .details-section { display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-bottom:20px }
            .detail-box { background:#f8fafc; padding:12px; border-radius:6px; border-left:3px solid var(--pdf-accent) }
            .detail-box h3 { color: var(--pdf-accent); font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.3px; margin-bottom:8px }
            .detail-row { display:flex; justify-content:space-between; margin-bottom:4px; font-size:10px }
            .detail-label { color:#64748b; font-weight:500 }
            .detail-value { color:#1e293b; font-weight:600 }
            .items-section { margin-bottom:15px }
            .items-title { font-size:13px; font-weight:700; color:#1e293b; margin-bottom:10px }
            table { width:100%; border-collapse:collapse; margin-bottom:15px }
            thead { background: linear-gradient(135deg, var(--pdf-accent) 0%, #047857 100%) }
            th { color:white; padding:8px; text-align:left; font-size:10px; font-weight:600; text-transform:uppercase; letter-spacing:0.3px }
            th:last-child, td:last-child { text-align:right }
            tbody tr { border-bottom:1px solid #e2e8f0 }
            td { padding:8px; font-size:10px; color:#475569 }
            .item-description { font-weight:600; color:#1e293b }
            .totals-section { display:flex; justify-content:flex-end; margin-top:15px }
            .totals-box { width:300px; background:#f8fafc; padding:12px; border-radius:6px }
            .total-row { display:flex; justify-content:space-between; padding:5px 0; font-size:10px }
            .total-row.subtotal { border-bottom:1px solid #cbd5e1 }
            .total-row.grand-total { border-top:2px solid var(--pdf-accent); margin-top:5px; padding-top:8px; font-size:13px; font-weight:700; color:var(--pdf-accent) }
            .total-row.paid { color:var(--pdf-accent); font-weight:600 }
            .total-row.outstanding { color:#dc2626; font-weight:700; background:#fee2e2; padding:8px 10px; border-radius:4px; margin-top:5px }
            .footer { margin-top:20px; padding-top:15px; border-top:1px solid #e2e8f0; text-align:center }
            .footer-notes { color:#64748b; font-size:9px; margin-bottom:8px; line-height:1.4 }
            .print-info { color:#94a3b8; font-size:8px }
          </style>
        </head>
        <body>
          <div class="invoice-container">
            <!-- Header Section -->
            <div class="header">
              <div class="clinic-info">
                ${
                  logoForHtml
                    ? `<img src="${logoForHtml}" style="max-width:120px;max-height:80px;object-fit:contain;margin-bottom:8px;"/>`
                    : ""
                }
                <h1>${clinic.clinic_name}</h1>
                <p><strong>Address:</strong> ${clinic.address}</p>
                <p><strong>Phone:</strong> ${clinic.phone}</p>
                <p><strong>Email:</strong> ${clinic.email}</p>
                <p><strong>License No:</strong> ${
                  clinic.registration_number
                }</p>
              </div>
              <div class="invoice-meta">
                <div class="invoice-title">INVOICE</div>
                <div class="invoice-number">#${invoice.invoice_number}</div>
                <div class="invoice-date">Date: ${formatDate(
                  invoice.invoice_date
                )}</div>
                <div class="status-badge status-${
                  invoice.status?.toLowerCase().replace(" ", "-") || "pending"
                }">
                  ${invoice.status || "Pending"}
                </div>
              </div>
            </div>

            <!-- Patient and Doctor Details -->
            <div class="details-section">
              <div class="detail-box">
                <h3>Patient Information</h3>
                <div class="detail-row">
                  <span class="detail-label">Name:</span>
                  <span class="detail-value">${
                    invoice.patients?.name || "N/A"
                  }</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">MR Number:</span>
                  <span class="detail-value">${
                    invoice.patients?.mr_number || "N/A"
                  }</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Phone:</span>
                  <span class="detail-value">${
                    invoice.patients?.phone || "N/A"
                  }</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Email:</span>
                  <span class="detail-value">${
                    invoice.patients?.email || "N/A"
                  }</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Address:</span>
                  <span class="detail-value">${
                    invoice.patients?.address || "N/A"
                  }</span>
                </div>
              </div>

              <div class="detail-box">
                <h3>Doctor Information</h3>
                <div class="detail-row">
                  <span class="detail-label">Name:</span>
                  <span class="detail-value">${
                    invoice.doctors?.name || "N/A"
                  }</span>
                </div>
                <div class="detail-row">
                  <span class="detail-label">Specialization:</span>
                  <span class="detail-value">${
                    invoice.doctors?.specialization || "N/A"
                  }</span>
                </div>
              </div>
            </div>

            <!-- Invoice Items -->
            <div class="items-section">
              <div class="items-title">Services & Charges</div>
              <table>
                <thead>
                  <tr>
                    <th style="width: 10%">#</th>
                    <th style="width: 45%">Description</th>
                    <th style="width: 15%">Quantity</th>
                    <th style="width: 15%">Unit Price</th>
                    <th style="width: 15%">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${
                    invoice.invoice_items
                      ?.map(
                        (item, index) => `
                    <tr>
                      <td>${index + 1}</td>
                      <td class="item-description">${
                        item.description || "N/A"
                      }</td>
                      <td>${item.quantity || 0}</td>
                      <td>Rs ${parseFloat(
                        item.unit_price || 0
                      ).toLocaleString()}</td>
                      <td><strong>Rs ${parseFloat(
                        item.amount || 0
                      ).toLocaleString()}</strong></td>
                    </tr>
                  `
                      )
                      .join("") ||
                    '<tr><td colspan="5" style="text-align: center; padding: 30px; color: #94a3b8;">No items found</td></tr>'
                  }
                </tbody>
              </table>
            </div>

            <!-- Totals Section -->
            <div class="totals-section">
              <div class="totals-box">
                <div class="total-row subtotal">
                  <span>Subtotal:</span>
                  <span>Rs ${parseFloat(
                    invoice.subtotal || 0
                  ).toLocaleString()}</span>
                </div>
                <div class="total-row">
                  <span>Tax (${invoice.tax_rate || 0}%):</span>
                  <span>Rs ${parseFloat(
                    invoice.tax_amount || 0
                  ).toLocaleString()}</span>
                </div>
                <div class="total-row">
                  <span>Discount:</span>
                  <span>- Rs ${parseFloat(
                    invoice.discount || 0
                  ).toLocaleString()}</span>
                </div>
                <div class="total-row grand-total">
                  <span>Total Amount:</span>
                  <span>Rs ${parseFloat(
                    invoice.total || 0
                  ).toLocaleString()}</span>
                </div>
                <div class="total-row paid">
                  <span>Paid Amount:</span>
                  <span>Rs ${parseFloat(
                    invoice.paid_amount || 0
                  ).toLocaleString()}</span>
                </div>
                <div class="total-row outstanding">
                  <span>Outstanding:</span>
                  <span>Rs ${parseFloat(
                    invoice.outstanding || 0
                  ).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="footer">
              <div class="footer-notes">
                <strong>Notes:</strong> ${
                  invoice.notes ||
                  "Thank you for choosing our medical services. Please make payment by the due date."
                }<br>
                <strong>Payment Terms:</strong> Payment is due within 30 days of invoice date.
              </div>
              <div class="print-info">
                Printed on: ${printDate} | This is a computer-generated invoice and does not require a signature.
              </div>
            </div>
          </div>
      `;

      // Write the HTML into the iframe and wait for it to load
      iframe.srcdoc = html;

      await new Promise((resolve) => {
        iframe.onload = () => setTimeout(resolve, 50);
        // Fallback timeout
        setTimeout(resolve, 2000);
      });

      // Generate PDF from the iframe's body (isolated from main page)
      let canvas;
      try {
        canvas = await html2canvas(iframe.contentDocument.body, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
        });
      } catch (err) {
        console.error("[PDF] html2canvas error", err);
        throw err;
      }

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);

      // Download PDF
      const fileName = `Invoice_${invoice.invoice_number}_${
        new Date().toISOString().split("T")[0]
      }.pdf`;
      pdf.save(fileName);

      // Clean up
      try {
        document.body.removeChild(iframe);
      } catch (e) {}

      toast.success("PDF downloaded successfully!");
    } catch (error) {
      logger.error("Error downloading PDF", error);
      toast.error("Failed to download PDF. Please try again.");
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

  const getStatusBadge = (status) => {
    const statusLower = (status || "").toLowerCase();
    const styles = {
      pending: "bg-accent/10 text-accent-dark border-accent/20",
      "partially paid": "bg-accent/10 text-accent-dark border-accent/20",
      paid: "bg-secondary/10 text-secondary-dark border-secondary/20",
      overdue: "bg-red-100 text-red-800 border-red-200",
    };
    return styles[statusLower] || styles.pending;
  };

  // Calculate pagination
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedInvoices = filteredInvoices.slice(startIndex, endIndex);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Invoices</h1>
          <p className="text-slate-600 mt-1">
            Manage patient invoices and payments
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg hover:shadow-xl"
        >
          <FileText className="w-5 h-5" />
          <span className="font-medium">New Invoice</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-primary to-primary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">
            Total Invoices
          </h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.totalInvoices}
          </p>
        </div>

        <div className="bg-gradient-to-br from-accent to-accent rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <FileText className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Pending</h3>
          <p className="text-3xl font-bold">
            {isLoading ? "..." : stats.pending}
          </p>
          <p className="text-white/80 text-xs mt-1">Awaiting payment</p>
        </div>

        <div className="bg-gradient-to-br from-secondary to-secondary rounded-xl p-6 text-white shadow-lg hover:shadow-xl transition-all hover:scale-105">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-white/20 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>
          <h3 className="text-white/80 text-sm font-medium mb-2">Paid</h3>
          <p className="text-3xl font-bold">{isLoading ? "..." : stats.paid}</p>
          <p className="text-white/80 text-xs mt-1">Completed</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by invoice # or patient name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition-all"
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>

        {/* Date Filter Buttons */}
        <div className="flex items-center flex-wrap gap-3 pt-4 border-t border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700">
            Filter by Date:
          </h3>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "today", label: "Today" },
              { value: "week", label: "Week" },
              { value: "month", label: "Month" },
              { value: "6months", label: "6 Months" },
              { value: "year", label: "Year" },
              { value: "all", label: "All Time" },
            ].map((filter) => (
              <button
                key={filter.value}
                onClick={() => setDateFilter(filter.value)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
                  dateFilter === filter.value
                    ? "bg-primary text-white shadow-md"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              setSearchTerm("");
              setStatusFilter("All");
            }}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-900">
            All Invoices ({filteredInvoices.length})
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredInvoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    # Invoice
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Paid
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Outstanding
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {paginatedInvoices.map((invoice) => {
                  const total = parseFloat(invoice.total) || 0;
                  const paid = parseFloat(invoice.paid_amount) || 0;
                  const outstanding = total - paid;

                  return (
                    <tr
                      key={invoice.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600">
                        #{invoice.invoice_number || invoice.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                        {invoice.patients?.name || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                        {formatDate(invoice.invoice_date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        Rs {total.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-secondary">
                        Rs {paid.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600">
                        Rs {outstanding.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusBadge(
                            invoice.status
                          )}`}
                        >
                          {invoice.status || "pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex gap-2 flex-wrap">
                          {/* View - Always visible */}
                          <button
                            onClick={() => handleViewInvoice(invoice.id)}
                            className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors"
                            title="View Invoice"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Add Payment - Only show if not fully paid */}
                          {invoice.status?.toLowerCase() !== "paid" && (
                            <button
                              onClick={() => handleAddPayment(invoice.id)}
                              className="p-1.5 text-primary hover:bg-primary/5 rounded transition-colors"
                              title="Add Payment"
                            >
                              <DollarSign className="w-4 h-4" />
                            </button>
                          )}

                          {/* Print Receipt - Always visible */}
                          <button
                            onClick={() => handlePrintReceipt(invoice.id)}
                            className="p-1.5 text-secondary hover:bg-secondary/10 rounded transition-colors"
                            title="Print Receipt"
                          >
                            <Printer className="w-4 h-4" />
                          </button>

                          {/* Download PDF - Always visible */}
                          <button
                            onClick={() => handlePrint(invoice.id)}
                            className="p-1.5 text-gray-600 hover:bg-gray-50 rounded transition-colors"
                            title="Download PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>

                          {/* Add Charge - Only show if not fully paid */}
                          {invoice.status?.toLowerCase() !== "paid" && (
                            <button
                              onClick={() => handleAddCharge(invoice.id)}
                              className="p-1.5 text-secondary hover:bg-secondary/5 rounded transition-colors"
                              title="Add Charge"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          )}

                          {/* Mark as Paid - Only show if not fully paid */}
                          {invoice.status?.toLowerCase() !== "paid" && (
                            <button
                              onClick={() => handleMarkPaid(invoice.id)}
                              className="p-1.5 text-secondary hover:bg-secondary/5 rounded transition-colors"
                              title="Mark as Paid"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}

                          {/* Delete - Always visible */}
                          <button
                            onClick={() => handleDelete(invoice.id)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete Invoice"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-slate-500">
            <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium">No invoices found</p>
            <p className="text-sm">Try adjusting your search filters</p>
          </div>
        )}

        {/* Pagination */}
        {!isLoading && filteredInvoices.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={filteredInvoices.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setCurrentPage}
            onItemsPerPageChange={setItemsPerPage}
          />
        )}
      </div>

      {/* Modals */}
      <AddInvoiceModal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSuccess={invalidateInvoices}
      />
      <ViewInvoiceModal
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedInvoiceId(null);
        }}
        invoiceId={selectedInvoiceId}
      />
      <AddPaymentModal
        isOpen={showPaymentModal}
        onClose={() => {
          setShowPaymentModal(false);
          setSelectedInvoiceId(null);
        }}
        onSuccess={invalidateInvoices}
        invoiceId={selectedInvoiceId}
      />
      <AddChargeModal
        isOpen={showAddChargeModal}
        onClose={() => {
          setShowAddChargeModal(false);
          setSelectedInvoiceId(null);
        }}
        onSuccess={invalidateInvoices}
        invoiceId={selectedInvoiceId}
      />
      <InvoicePrintModal
        isOpen={showPrintModal}
        onClose={() => {
          setShowPrintModal(false);
          setSelectedInvoiceId(null);
        }}
        invoiceId={selectedInvoiceId}
      />

      {/* Confirm Dialogs */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setInvoiceToDelete(null);
        }}
        onConfirm={confirmDelete}
        title="Delete Invoice"
        message="Are you sure you want to delete this invoice? This action cannot be undone and will permanently remove all invoice data."
        confirmText="Delete Invoice"
        cancelText="Cancel"
        type="danger"
        loading={confirmLoading}
      />

      <ConfirmDialog
        isOpen={showMarkPaidConfirm}
        onClose={() => {
          setShowMarkPaidConfirm(false);
          setInvoiceToMarkPaid(null);
        }}
        onConfirm={confirmMarkPaid}
        title="Mark as Paid"
        message="Are you sure you want to mark this invoice as fully paid? The outstanding balance will be set to zero."
        confirmText="Mark as Paid"
        cancelText="Cancel"
        type="success"
        loading={confirmLoading}
      />
    </div>
  );
}
