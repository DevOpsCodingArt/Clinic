/**
 * Shared utilities for formatting invoice data for thermal printing.
 * Used by all three printing methods to maintain consistent output.
 */

export const formatInvoiceForPrint = (invoice) => {
  if (!invoice) return {};

  const items = Array.isArray(invoice.invoice_items)
    ? invoice.invoice_items
    : Array.isArray(invoice.items)
    ? invoice.items
    : [];

  const total = invoice.total || 0;
  const paidAmount = invoice.paid_amount || 0;
  const outstanding = invoice.outstanding !== undefined
    ? invoice.outstanding
    : (total - paidAmount);

  return {
    invoiceNumber: invoice.invoice_number || "N/A",
    date: invoice.created_at
      ? new Date(invoice.created_at).toLocaleDateString("en-PK")
      : "N/A",
    dueDate: invoice.due_date
      ? new Date(invoice.due_date).toLocaleDateString("en-PK")
      : "",
    patientName: invoice.patient_name || invoice.patients?.name || "N/A",
    patientEmail: invoice.patient_email || invoice.patients?.email || "",
    patientPhone: invoice.patient_phone || invoice.patients?.phone || "",
    items: items,
    subtotal: invoice.subtotal || 0,
    discount: invoice.discount || 0,
    tax: invoice.tax_amount || invoice.tax || 0,
    total: total,
    paidAmount: paidAmount,
    outstanding: outstanding,
    notes: invoice.notes || "",
    paymentStatus: invoice.payment_status || invoice.status || "Pending",
  };
};

/**
 * Generate plain text representation of invoice for thermal printer
 */
export const generateInvoiceText = (invoice, clinicName = "Clinical MS") => {
  const data = formatInvoiceForPrint(invoice);

  const line = (width = 48) => "=".repeat(width);
  const pad = (text, width = 48, align = "left") => {
    if (align === "center") {
      return text.padStart(Math.floor((width + text.length) / 2)).padEnd(width);
    }
    return text.padEnd(width).substring(0, width);
  };

  let text = "";
  text += "\n";
  text += pad(clinicName, 48, "center") + "\n";
  text += pad("INVOICE", 48, "center") + "\n";
  text += line(48) + "\n";
  text += `Invoice #: ${data.invoiceNumber}\n`;
  text += `Date: ${data.date}\n`;
  if (data.outstanding > 0 && data.dueDate) {
    text += `Due Date: ${data.dueDate}\n`;
  }
  text += `Status: ${data.paymentStatus}\n`;
  text += line(48) + "\n\n";

  text += "PATIENT INFORMATION\n";
  text += line(48) + "\n";
  text += `Name: ${data.patientName}\n`;
  if (data.patientEmail) text += `Email: ${data.patientEmail}\n`;
  if (data.patientPhone) text += `Phone: ${data.patientPhone}\n`;
  text += "\n";

  text += "ITEMIZED SERVICES\n";
  text += line(48) + "\n";
  text += "Description                    Qty    Amount\n";
  text += line(48) + "\n";

  data.items.forEach((item) => {
    const qty = item.quantity || 1;
    const price = item.unit_price || item.price || 0;
    const amount = item.amount || price * qty;
    const desc = (item.description || item.service_name || "Service").substring(
      0,
      25
    );
    text += `${desc.padEnd(25)} ${String(qty).padStart(3)}  ${String(
      amount.toFixed(0)
    ).padStart(14)}\n`;
  });

  text += line(48) + "\n";
  text += `Subtotal: ${" ".repeat(32)}${String(
    data.subtotal.toFixed(0)
  ).padStart(10)}\n`;
  if (data.discount > 0) {
    text += `Discount: ${" ".repeat(32)}${String(
      data.discount.toFixed(0)
    ).padStart(10)}\n`;
  }
  if (data.tax > 0) {
    text += `Tax: ${" ".repeat(37)}${String(data.tax.toFixed(0)).padStart(
      10
    )}\n`;
  }
  if (data.paidAmount > 0) {
    text += `Paid: ${" ".repeat(36)}${String(
      data.paidAmount.toFixed(0)
    ).padStart(10)}\n`;
  }
  text += line(48) + "\n";

  const finalLabel = data.outstanding > 0 ? "OUTSTANDING:" : "TOTAL:";
  const spaces = data.outstanding > 0 ? 29 : 35;
  text += `${finalLabel} ${" ".repeat(spaces)}${String(
    data.outstanding.toFixed(0)
  ).padStart(10)}\n`;
  text += line(48) + "\n\n";

  if (data.notes) {
    text += "NOTES:\n";
    text += data.notes + "\n\n";
  }

  text += pad("Thank you for your visit!", 48, "center") + "\n\n";

  return text;
};

/**
 * Generate Receipt-style HTML for POS printer (80mm thermal format)
 * Clean, modern receipt layout matching professional POS output
 */
export const generateReceiptHTML = (invoice, clinicName = "Clinical MS") => {
  const data = formatInvoiceForPrint(invoice);

  return `
    <html>
    <head>
      <meta charset="UTF-8">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { 
          width: 100%;
          height: 100%;
        }
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif; 
          font-size: 14px; 
          line-height: 1.5;
          background: white;
          color: #1a1a1a;
          padding: 0;
        }
        .receipt { 
          background: white;
          max-width: 420px;
          margin: 0 auto;
          padding: 32px 28px;
        }
        
        /* Header */
        .header {
          text-align: center;
          margin-bottom: 28px;
          padding-bottom: 18px;
          border-bottom: 3px solid #000;
        }
        .clinic-name { 
          font-size: 24px; 
          font-weight: 700;
          letter-spacing: -0.3px;
          margin-bottom: 8px;
          color: #000;
        }
        .receipt-type { 
          font-size: 12px;
          color: #999;
          font-weight: 500;
          letter-spacing: 2.5px;
          text-transform: uppercase;
        }
        
        /* Info Section */
        .info-section {
          margin-bottom: 26px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e5e5e5;
        }
        .info-line {
          display: flex;
          justify-content: space-between;
          margin-bottom: 11px;
          font-size: 14px;
        }
        .info-line:last-child {
          margin-bottom: 0;
        }
        .info-label {
          font-weight: 500;
          color: #666;
          flex: 0 0 auto;
        }
        .info-value {
          text-align: right;
          color: #1a1a1a;
          flex: 1;
          word-break: break-word;
          padding-left: 16px;
          font-weight: 500;
        }
        
        /* Items Section */
        .items-header {
          display: flex;
          margin-bottom: 16px;
          padding-bottom: 12px;
          border-bottom: 2px solid #000;
          font-size: 11px;
          font-weight: 700;
          color: #000;
          text-transform: uppercase;
          letter-spacing: 0.8px;
        }
        .item-desc-col {
          flex: 2.2;
          padding-right: 8px;
        }
        .item-qty-col {
          flex: 0.5;
          text-align: center;
        }
        .item-price-col {
          flex: 0.9;
          text-align: right;
        }
        
        .items-body {
          margin-bottom: 20px;
        }
        
        .item-row {
          display: flex;
          margin-bottom: 14px;
          font-size: 14px;
          line-height: 1.4;
        }
        .item-desc-val {
          flex: 2.2;
          font-weight: 400;
          color: #333;
          word-break: break-word;
          padding-right: 8px;
        }
        .item-qty-val {
          flex: 0.5;
          text-align: center;
          color: #666;
          font-weight: 400;
        }
        .item-price-val {
          flex: 0.9;
          text-align: right;
          color: #1a1a1a;
          font-weight: 500;
        }
        
        .items-end {
          border-bottom: 2px solid #000;
          margin-bottom: 20px;
        }
        
        /* Totals Section */
        .totals-section {
          margin-bottom: 26px;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          font-size: 14px;
        }
        .total-label {
          font-weight: 400;
          color: #666;
        }
        .total-value {
          text-align: right;
          color: #1a1a1a;
          min-width: 100px;
          font-weight: 500;
        }
        
        .grand-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 0;
          margin-top: 14px;
          border-top: 2px solid #000;
          border-bottom: 2px solid #000;
          font-size: 20px;
          font-weight: 700;
          color: #000;
          letter-spacing: -0.2px;
        }
        .grand-total-value {
          text-align: right;
          min-width: 120px;
        }
        
        /* Footer */
        .footer {
          text-align: center;
          margin-top: 28px;
          padding-top: 20px;
          border-top: 1px dashed #ccc;
        }
        .thank-you {
          font-size: 16px;
          font-weight: 600;
          color: #1a1a1a;
          margin-bottom: 6px;
          letter-spacing: -0.1px;
        }
        .tagline {
          font-size: 13px;
          color: #999;
          margin-bottom: 16px;
        }
        .timestamp {
          font-size: 11px;
          color: #bbb;
          border-top: 1px dashed #ddd;
          padding-top: 12px;
          margin-top: 12px;
        }
        
        /* Print Styles */
        @media print {
          body {
            padding: 0;
            background: white;
          }
          .receipt {
            max-width: 100%;
            padding: 0;
          }
        }
      </style>
    </head>
    <body>
      <div class="receipt">
        <!-- Header -->
        <div class="header">
          <div class="clinic-name">${clinicName}</div>
          <div class="receipt-type">Receipt</div>
        </div>
        
        <!-- Info Section -->
        <div class="info-section">
          <div class="info-line">
            <span class="info-label">Bill #</span>
            <span class="info-value">${data.invoiceNumber}</span>
          </div>
          <div class="info-line">
            <span class="info-label">Date</span>
            <span class="info-value">${data.date}</span>
          </div>
          ${
            data.outstanding > 0 && data.dueDate
              ? `<div class="info-line">
            <span class="info-label">Due Date</span>
            <span class="info-value" style="color: #dc2626; font-weight: 600;">${data.dueDate}</span>
          </div>`
              : ""
          }
          <div class="info-line">
            <span class="info-label">Patient</span>
            <span class="info-value">${data.patientName}</span>
          </div>
        </div>
        
        <!-- Items Header -->
        <div class="items-header">
          <div class="item-desc-col">Description</div>
          <div class="item-qty-col">Qty</div>
          <div class="item-price-col">Amount</div>
        </div>
        
        <!-- Items Body -->
        <div class="items-body">
          ${data.items
            .map((item) => {
              const qty = item.quantity || 1;
              const price = item.unit_price || item.price || 0;
              const amount = item.amount || price * qty;
              const desc = (
                item.description ||
                item.service_name ||
                "Service"
              ).substring(0, 35);
              return `
          <div class="item-row">
            <div class="item-desc-val">${desc}</div>
            <div class="item-qty-val">${qty}</div>
            <div class="item-price-val">${amount.toFixed(0)}</div>
          </div>
              `;
            })
            .join("")}
        </div>
        
        <div class="items-end"></div>
        
        <!-- Totals -->
        <div class="totals-section">
          <div class="total-row">
            <span class="total-label">Subtotal</span>
            <span class="total-value">${data.subtotal.toFixed(0)}</span>
          </div>
          ${
            data.discount > 0
              ? `<div class="total-row">
                  <span class="total-label">Discount</span>
                  <span class="total-value">-${data.discount.toFixed(0)}</span>
                </div>`
              : ""
          }
          ${
            data.tax > 0
              ? `<div class="total-row">
                  <span class="total-label">Tax</span>
                  <span class="total-value">${data.tax.toFixed(0)}</span>
                </div>`
              : ""
          }
          ${
            data.paidAmount > 0
              ? `<div class="total-row">
                  <span class="total-label" style="color: #059669;">Paid</span>
                  <span class="total-value" style="color: #059669;">-${data.paidAmount.toFixed(0)}</span>
                </div>`
              : ""
          }

          <div class="grand-total">
            <span>${data.outstanding > 0 ? 'OUTSTANDING' : 'TOTAL'}</span>
            <span class="grand-total-value">${data.outstanding.toFixed(0)}</span>
          </div>
        </div>

        <!-- Footer -->
        <div class="footer">
          <div class="thank-you">Thank You!</div>
          <div class="tagline">Please visit us again</div>
          <div class="timestamp">Printed: ${new Date().toLocaleString(
            "en-PK"
          )}</div>
        </div>
      </div>
    </body>
    </html>
  `;
};

/**
 * Generate HTML for React print component (detailed invoice view)
 */
export const generateInvoiceHTML = (invoice, clinicName = "Clinical MS") => {
  const data = formatInvoiceForPrint(invoice);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="margin: 0; font-size: 28px; color: #2c3e50;">${clinicName}</h1>
        <h2 style="margin: 5px 0; font-size: 18px; color: #555;">BILL</h2>
      </div>
      
      <table style="width: 100%; margin-bottom: 20px; border-collapse: collapse;">
        <tr style="border-bottom: 2px solid #2c3e50;">
          <td style="padding: 8px; font-weight: bold;">Invoice #</td>
          <td style="padding: 8px; text-align: right;">${
            data.invoiceNumber
          }</td>
        </tr>
        <tr style="border-bottom: 1px solid #ddd;">
          <td style="padding: 8px; font-weight: bold;">Date</td>
          <td style="padding: 8px; text-align: right;">${data.date}</td>
        </tr>
        <tr style="border-bottom: 1px solid #ddd;">
          <td style="padding: 8px; font-weight: bold;">Status</td>
          <td style="padding: 8px; text-align: right;">
            <span style="padding: 4px 8px; background-color: ${
              data.paymentStatus === "Paid" ? "#27ae60" : "#e74c3c"
            }; color: white; border-radius: 3px; font-size: 12px;">
              ${data.paymentStatus}
            </span>
          </td>
        </tr>
      </table>
      
      <div style="margin-bottom: 20px; padding: 15px; background-color: #ecf0f1; border-radius: 4px;">
        <h3 style="margin: 0 0 10px 0; color: #2c3e50;">Patient Information</h3>
        <p style="margin: 5px 0;"><strong>Name:</strong> ${data.patientName}</p>
        ${
          data.patientEmail
            ? `<p style="margin: 5px 0;"><strong>Email:</strong> ${data.patientEmail}</p>`
            : ""
        }
        ${
          data.patientPhone
            ? `<p style="margin: 5px 0;"><strong>Phone:</strong> ${data.patientPhone}</p>`
            : ""
        }
      </div>
      
      <div style="margin-bottom: 20px;">
        <h3 style="margin: 0 0 10px 0; color: #2c3e50;">Services</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background-color: #2c3e50; color: white;">
              <th style="padding: 10px; text-align: left;">Description</th>
              <th style="padding: 10px; text-align: center; width: 60px;">Qty</th>
              <th style="padding: 10px; text-align: right; width: 100px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${data.items
              .map((item) => {
                const qty = item.quantity || 1;
                const price = item.unit_price || item.price || 0;
                const amount = item.amount || price * qty;
                return `
                <tr style="border-bottom: 1px solid #ddd;">
                  <td style="padding: 8px;">${
                    item.description || item.service_name || "Service"
                  }</td>
                  <td style="padding: 8px; text-align: center;">${qty}</td>
                  <td style="padding: 8px; text-align: right;">PKR ${amount.toFixed(
                    2
                  )}</td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
      
      <div style="margin-bottom: 20px; padding: 15px; background-color: #ecf0f1; border-radius: 4px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #ddd;">
            <td style="padding: 8px; font-weight: bold;">Subtotal</td>
            <td style="padding: 8px; text-align: right;">PKR ${data.subtotal.toFixed(
              2
            )}</td>
          </tr>
          ${
            data.discount > 0
              ? `
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 8px; font-weight: bold;">Discount</td>
              <td style="padding: 8px; text-align: right;">-PKR ${data.discount.toFixed(
                2
              )}</td>
            </tr>
          `
              : ""
          }
          ${
            data.tax > 0
              ? `
            <tr style="border-bottom: 1px solid #ddd;">
              <td style="padding: 8px; font-weight: bold;">Tax</td>
              <td style="padding: 8px; text-align: right;">PKR ${data.tax.toFixed(
                2
              )}</td>
            </tr>
          `
              : ""
          }
          <tr style="background-color: #2c3e50; color: white; font-weight: bold; font-size: 16px;">
            <td style="padding: 10px;">TOTAL</td>
            <td style="padding: 10px; text-align: right;">PKR ${data.total.toFixed(
              2
            )}</td>
          </tr>
          ${
            data.paidAmount > 0 || data.outstanding > 0
              ? `
          <tr style="border-bottom: 1px solid #ddd; background-color: #d1fae5;">
            <td style="padding: 8px; font-weight: bold; color: #065f46;">Paid Amount</td>
            <td style="padding: 8px; text-align: right; color: #065f46;">PKR ${data.paidAmount.toFixed(
              2
            )}</td>
          </tr>
          <tr style="background-color: #fee2e2;">
            <td style="padding: 8px; font-weight: bold; color: #991b1b;">Outstanding</td>
            <td style="padding: 8px; text-align: right; font-weight: bold; color: #991b1b;">PKR ${data.outstanding.toFixed(
              2
            )}</td>
          </tr>
              `
              : ""
          }
        </table>
      </div>

      ${
        data.notes
          ? `
        <div style="padding: 15px; background-color: #fff3cd; border-left: 4px solid #ffc107; margin-bottom: 20px;">
          <strong>Notes:</strong><br>
          ${data.notes}
        </div>
      `
          : ""
      }
      
      <div style="text-align: center; color: #777; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd;">
        <p>Thank you for your visit!</p>
        <p>For inquiries, please contact us.</p>
      </div>
    </div>
  `;
};
