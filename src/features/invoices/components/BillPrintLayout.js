"use client";

import { forwardRef } from "react";

/**
 * BillPrintLayout Component
 * Modern, compact thermal-printer-friendly billing layout
 * Designed for 80mm thermal receipt printers
 */
const BillPrintLayout = forwardRef(({ invoice, clinic }, ref) => {
  const formatCurrency = (amount) => {
    const num = parseFloat(amount || 0);
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  };

  // Remove doctor name from description (e.g., "Consultation Fee - Dr. Name" -> "Consultation Fee")
  const formatDescription = (desc) => {
    if (!desc) return "Item";
    // Remove " - Dr. ..." pattern from consultation fees
    return desc.replace(/\s*-\s*Dr\..*$/i, "").trim();
  };

  const formatDateTime = () => {
    return new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDueDate = () => {
    const date = new Date(invoice.invoice_date || new Date());
    date.setDate(date.getDate() + 30);
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const remainingAmount =
    parseFloat(invoice.total || 0) - parseFloat(invoice.paid_amount || 0);

  return (
    <div ref={ref} className="bill-print-layout">
      <style jsx>{`
        .bill-print-layout {
          font-family: "Courier New", monospace;
          font-size: 10px;
          line-height: 1.3;
          color: #000;
          background: #fff;
          padding: 8px;
          width: 100%;
          max-width: 240px;
          margin: 0 auto;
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
          font-family: "Courier New", monospace;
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
          font-family: "Courier New", monospace;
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
          color: #000;
        }

        @media print {
          .bill-print-layout {
            /* Keep original width constraint and center on page */
            padding: 0 10px;
            margin: 0 auto !important;
            position: relative;
            /* Shift left (away from right edge) by 5% and up from bottom by 15% */
            transform: translate(-5%, -15%);
            /* Provide extra bottom space so content ends 15% above bottom */
            margin-bottom: 15%;
          }
        }
      `}</style>

      {/* Header */}
      <div className="header">
        <div className="clinic-name">
          {clinic?.clinic_name || "Clinical MS"}
        </div>
        <div className="receipt-label">RECEIPT</div>
      </div>

      <hr className="separator-solid" />

      {/* Bill Info */}
      <div className="info-section">
        <div className="info-row">
          <span className="label">Bill #</span>
          <span className="value">{invoice.invoice_number}</span>
        </div>
        {remainingAmount > 0 && (
          <div className="info-row">
            <span className="label">Due Date</span>
            <span className="value">{getDueDate()}</span>
          </div>
        )}
        <div className="info-row">
          <span className="label">Patient</span>
          <span className="value">{invoice.patients?.name || "N/A"}</span>
        </div>
      </div>

      <hr className="separator" />

      {/* Items Header */}
      <div className="items-header">
        <span className="desc">Description</span>
        <span className="qty">Qty</span>
        <span className="amt">Amount</span>
      </div>

      {/* Items */}
      <div className="items-table">
        {invoice.invoice_items?.map((item, index) => (
          <div key={index} className="item-row">
            <span className="desc">{formatDescription(item.description)}</span>
            <span className="qty">{item.quantity || 1}</span>
            <span className="amt">{formatCurrency(item.amount)}</span>
          </div>
        ))}
        {(!invoice.invoice_items || invoice.invoice_items.length === 0) && (
          <div className="item-row">
            <span className="desc">No items</span>
            <span className="qty">-</span>
            <span className="amt">0.00</span>
          </div>
        )}
      </div>

      <hr className="separator" />

      {/* Totals */}
      <div className="totals-section">
        <div className="total-row">
          <span className="label">Subtotal</span>
          <span className="value">{formatCurrency(invoice.subtotal)}</span>
        </div>
        <div className="total-row">
          <span className="label">Paid</span>
          <span className="value">{formatCurrency(invoice.paid_amount)}</span>
        </div>
      </div>

      {/* Balance Due or Total */}
      {remainingAmount > 0 ? (
        <div className="balance-due">
          <div className="total-row">
            <span className="label">Balance Due</span>
            <span className="value">{formatCurrency(remainingAmount)}</span>
          </div>
        </div>
      ) : (
        <div className="balance-due">
          <div className="total-row">
            <span className="label">TOTAL</span>
            <span className="value">{formatCurrency(invoice.total)}</span>
          </div>
        </div>
      )}

      <hr className="separator" />

      {/* Footer */}
      <div className="footer">
        <div className="thank-you">Thank you for your visit!</div>
        <hr className="separator" />
        <div className="print-time">Printed: {formatDateTime()}</div>
      </div>
    </div>
  );
});

BillPrintLayout.displayName = "BillPrintLayout";

export default BillPrintLayout;
