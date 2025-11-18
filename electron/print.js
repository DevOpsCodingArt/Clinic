// Electron printing logic (thermal & ESC/POS)
const path = require("path");
const fs = require("fs");
const os = require("os");

function loadEscpos() {
  try {
    const escpos = require("escpos");
    try {
      require("escpos-usb");
    } catch (_) {}
    return escpos;
  } catch (e) {
    console.error("[Electron Print] ESC/POS modules missing:", e.message);
    return null;
  }
}

function generateESCPOSText(invoice) {
  const lines = [];
  const sep = "-".repeat(42);
  lines.push("Clinical MS");
  lines.push("BILL");
  lines.push(sep);
  lines.push(`Bill #: ${invoice.invoice_number || "N/A"}`);
  lines.push(
    `Date : ${
      invoice.created_at
        ? new Date(invoice.created_at).toLocaleString("en-PK")
        : "N/A"
    }`
  );
  if (invoice.outstanding > 0 && invoice.due_date) {
    lines.push(
      `Due Date: ${new Date(invoice.due_date).toLocaleDateString("en-PK")}`
    );
  }
  lines.push(sep);
  const items = Array.isArray(invoice.invoice_items)
    ? invoice.invoice_items
    : Array.isArray(invoice.items)
    ? invoice.items
    : [];
  items.forEach((item) => {
    const name = (item.description || item.service_name || "Item")
      .substring(0, 20)
      .padEnd(20);
    const qty = String(item.quantity || 1).padStart(3);
    const unitPrice = item.unit_price || item.price || 0;
    const amount = item.amount || unitPrice * (item.quantity || 1);
    const price = amount.toFixed(2).padStart(8);
    lines.push(`${name} ${qty} ${price}`);
  });
  lines.push(sep);
  if (invoice.subtotal)
    lines.push(`Subtotal: PKR ${(invoice.subtotal || 0).toFixed(2)}`);
  if (invoice.discount)
    lines.push(`Discount: -PKR ${(invoice.discount || 0).toFixed(2)}`);
  if (invoice.tax) lines.push(`Tax: PKR ${(invoice.tax || 0).toFixed(2)}`);
  if (invoice.paid_amount > 0)
    lines.push(`Paid: -PKR ${(invoice.paid_amount || 0).toFixed(2)}`);
  lines.push(sep);
  const total = invoice.total || 0;
  const paidAmount = invoice.paid_amount || 0;
  const outstanding = invoice.outstanding !== undefined
    ? invoice.outstanding
    : (total - paidAmount);
  const finalLabel = outstanding > 0 ? "OUTSTANDING:" : "TOTAL:";
  lines.push(`${finalLabel} PKR ${outstanding.toFixed(2)}`);
  lines.push(sep);
  lines.push("Thank you");
  return lines.join("\n");
}

async function printEscpos(invoice) {
  const escpos = loadEscpos();
  if (!escpos) throw new Error("ESC/POS library not available");
  let device;
  try {
    device = new escpos.USB();
  } catch (e) {
    throw new Error("USB ESC/POS printer not detected");
  }
  const printer = new escpos.Printer(device, { width: 42 });
  return new Promise((resolve, reject) => {
    device.open((err) => {
      if (err) return reject(err);
      try {
        printer
          .align("ct")
          .style("b")
          .text("Clinical MS")
          .text("BILL")
          .style("normal");
        printer.text(generateESCPOSText(invoice));
        printer.feed(2).cut().close();
        resolve(true);
      } catch (e) {
        reject(e);
      }
    });
  });
}

async function printThermal(invoice) {
  // Fallback: write text file to temp dir (simulate spool)
  const tmp = os.tmpdir();
  const filePath = path.join(tmp, `bill_${Date.now()}.txt`);
  const lines = [
    "Clinical MS",
    "BILL",
    "------------------------------",
    `Bill #: ${invoice.invoice_number || "N/A"}`,
    `Date : ${
      invoice.created_at
        ? new Date(invoice.created_at).toLocaleString("en-PK")
        : "N/A"
    }`,
  ];
  if (invoice.outstanding > 0 && invoice.due_date) {
    lines.push(
      `Due Date: ${new Date(invoice.due_date).toLocaleDateString("en-PK")}`
    );
  }
  lines.push("------------------------------");
  const items = Array.isArray(invoice.invoice_items)
    ? invoice.invoice_items
    : Array.isArray(invoice.items)
    ? invoice.items
    : [];
  items.forEach((item) => {
    const name = (item.description || item.service_name || "Item").substring(
      0,
      20
    );
    const qty = item.quantity || 1;
    const unitPrice = item.unit_price || item.price || 0;
    const amount = item.amount || unitPrice * qty;
    lines.push(`${name} x${qty} PKR ${amount.toFixed(2)}`);
  });
  lines.push("------------------------------");
  if (invoice.paid_amount > 0) {
    lines.push(`Paid: -PKR ${(invoice.paid_amount || 0).toFixed(2)}`);
  }
  const totalThermal = invoice.total || 0;
  const paidAmountThermal = invoice.paid_amount || 0;
  const outstandingThermal = invoice.outstanding !== undefined
    ? invoice.outstanding
    : (totalThermal - paidAmountThermal);
  const finalLabelThermal = outstandingThermal > 0 ? "OUTSTANDING:" : "TOTAL:";
  lines.push(`${finalLabelThermal} PKR ${outstandingThermal.toFixed(2)}`);
  lines.push("==============================");
  fs.writeFileSync(filePath, lines.join("\n"), "utf8");
  return filePath;
}

module.exports = { printEscpos, printThermal };
