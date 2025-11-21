"use client";

import { useState, useEffect, useRef } from "react";
import { X, Printer } from "lucide-react";
import { db } from "@/lib/supabase";
import { logger } from "@/lib/logger";
import BillPrintLayout from "./BillPrintLayout";

/**
 * BillPrintModal Component
 * Modal for previewing and printing compact billing receipts
 */
export default function BillPrintModal({ isOpen, onClose, invoiceId }) {
  const [loading, setLoading] = useState(false);
  const [invoice, setInvoice] = useState(null);
  const [clinic, setClinic] = useState(null);
  const printRef = useRef(null);

  useEffect(() => {
    if (isOpen && invoiceId) {
      loadData();
    }
  }, [isOpen, invoiceId]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load invoice data
      const invoiceData = await db.invoices.getById(invoiceId);
      setInvoice(invoiceData);

      // Load clinic settings
      const clinicSettingsArr = await db.settings.getByCategory("clinic");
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

      setClinic({
        clinic_name: parsedClinic.clinic_name || "",
        address: parsedClinic.address || "",
        phone: parsedClinic.phone || "",
        email: parsedClinic.email || "",
        registration_number: parsedClinic.registration_number || "",
        ...parsedClinic,
      });
    } catch (error) {
      logger.error("Error loading print data", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    if (!printRef.current) return;

    // Create a new window for printing
    const printWindow = window.open("", "_blank", "width=400,height=600");

    if (!printWindow) {
      alert("Please allow popups for printing");
      return;
    }

    // Get the print content
    const printContent = printRef.current.innerHTML;

    // Write the print document
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bill #${invoice?.invoice_number || ""}</title>
        <meta charset="UTF-8">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          body {
            font-family: 'Courier New', monospace;
            font-size: 10px;
            line-height: 1.3;
            color: #000 !important;
            background: #fff;
            padding: 5px;
            font-weight: bold;
            -webkit-font-smoothing: none;
          }

          .bill-print-layout {
            width: 100%;
            max-width: 72mm;
            margin: 0 auto;
            padding: 0 2mm;
            color: #000 !important;
            font-weight: bold;
          }

          .header {
            text-align: center;
            margin-bottom: 10px;
          }

          .clinic-name {
            font-size: 13px;
            font-weight: bold;
            margin-bottom: 3px;
            letter-spacing: 0.5px;
          }

          .receipt-label {
            font-size: 11px;
            font-weight: bold;
            margin-bottom: 8px;
            letter-spacing: 1px;
          }

          .separator {
            border: none;
            border-top: 1px dashed #000;
            margin: 8px 0;
          }

          .separator-solid {
            border: none;
            border-top: 1px solid #000;
            margin: 8px 0;
          }

          .info-section {
            margin-bottom: 8px;
          }

          .info-row {
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            padding: 2px 0;
            line-height: 1.4;
          }

          .info-row .label {
            min-width: 60px;
          }

          .info-row .value {
            text-align: right;
            word-break: break-word;
            max-width: 120px;
          }

          .items-table {
            width: 100%;
            margin: 8px 0;
          }

          .items-header {
            display: flex;
            font-size: 9px;
            padding: 4px 0 2px 0;
            border-bottom: 1px dashed #000;
          }

          .items-header .desc {
            flex: 1;
            padding-right: 4px;
          }
          .items-header .qty {
            width: 25px;
            text-align: center;
            padding: 0 2px;
          }
          .items-header .amt {
            width: 50px;
            text-align: right;
          }

          .item-row {
            display: flex;
            font-size: 9px;
            padding: 3px 0;
            line-height: 1.3;
          }

          .item-row .desc {
            flex: 1;
            word-break: break-word;
            padding-right: 4px;
          }
          .item-row .qty {
            width: 25px;
            text-align: center;
            padding: 0 2px;
          }
          .item-row .amt {
            width: 50px;
            text-align: right;
            font-family: 'Courier New', monospace;
          }

          .totals-section {
            margin-top: 8px;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            font-size: 10px;
            padding: 3px 0;
            line-height: 1.3;
          }

          .total-row .value {
            text-align: right;
            min-width: 55px;
            font-family: 'Courier New', monospace;
          }

          .balance-due {
            margin-top: 8px;
            padding: 6px 0;
            border-top: 1px solid #000;
            border-bottom: 1px solid #000;
          }

          .balance-due .total-row {
            font-size: 11px;
            font-weight: bold;
          }

          .total-row.grand {
            font-weight: bold;
            font-size: 11px;
            padding: 6px 0;
            margin-top: 4px;
          }

          .total-row.grand .value {
            font-size: 11px;
          }

          .due-date-section {
            margin-top: 10px;
            text-align: center;
            font-size: 11px;
            padding: 4px 0;
          }

          .footer {
            text-align: center;
            margin-top: 15px;
            padding-bottom: 10px;
          }

          .thank-you {
            font-size: 10px;
            margin-bottom: 12px;
            letter-spacing: 0.5px;
          }

          .print-time {
            font-size: 8px;
          }

          @media print {
            @page {
              size: 80mm auto;
              margin: 0;
            }

            body {
              padding: 3mm;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

            .bill-print-layout {
              max-width: 74mm;
              width: 100%;
              margin: 0 auto;
              padding: 0 2mm;
              position: relative;
              /* Offset in print: move 5% from right (shift left) and 15% from bottom */
              transform: translate(-5%, -15%);
              margin-bottom: 15%;
            }
          }
        </style>
      </head>
      <body>
        ${printContent}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 250);
            window.onafterprint = function() {
              window.close();
            };
          };
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">Print Bill</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4 bg-slate-50">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : invoice ? (
            <div className="bg-white shadow-sm rounded-lg p-2">
              <BillPrintLayout
                ref={printRef}
                invoice={invoice}
                clinic={clinic}
              />
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              Failed to load invoice data
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-4 border-t border-slate-200 bg-white">
          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            disabled={loading || !invoice}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
