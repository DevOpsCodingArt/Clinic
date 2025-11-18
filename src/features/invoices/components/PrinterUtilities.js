/**
 * Shared utilities for formatting invoice data for thermal printing.
 * Used by all three printing methods to maintain consistent output.
 */

export const formatInvoiceForPrint = (invoice) => {
  if (!invoice) return {};

  return {
    invoiceNumber: invoice.invoice_number || "N/A",
    date: invoice.created_at
      ? new Date(invoice.created_at).toLocaleDateString("en-PK")
      : "N/A",
    patientName: invoice.patient_name || "N/A",
    patientEmail: invoice.patient_email || "",
    patientPhone: invoice.patient_phone || "",
    items: Array.isArray(invoice.items) ? invoice.items : [],
    subtotal: invoice.subtotal || 0,
    discount: invoice.discount || 0,
    tax: invoice.tax || 0,
    total: invoice.total || 0,
    notes: invoice.notes || "",
    paymentStatus: invoice.payment_status || "Pending",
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
    const amount = (item.price || 0) * qty;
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
  text += line(48) + "\n";
  text += `TOTAL: ${" ".repeat(35)}${String(data.total.toFixed(0)).padStart(
    10
  )}\n`;
  text += line(48) + "\n\n";

  if (data.notes) {
    text += "NOTES:\n";
    text += data.notes + "\n\n";
  }

  text += pad("Thank you for your visit!", 48, "center") + "\n\n";

  return text;
};

/**
 * Generate HTML for React print component
 */
export const generateInvoiceHTML = (invoice, clinicName = "Clinical MS") => {
  const data = formatInvoiceForPrint(invoice);

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #333;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="margin: 0; font-size: 28px; color: #2c3e50;">${clinicName}</h1>
        <h2 style="margin: 5px 0; font-size: 18px; color: #555;">INVOICE</h2>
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
                const amount = (item.price || 0) * qty;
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
