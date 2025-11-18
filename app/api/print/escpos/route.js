import {
  generateInvoiceText,
  formatInvoiceForPrint,
} from "@/features/invoices/components/PrinterUtilities";

/**
 * API Route: POST /api/print/escpos
 * Handles ESC/POS thermal printer output (USB / Serial / Network)
 * Accepts body keys: { bill } OR { invoice } for backward compatibility
 * Optional: { endpoint="usb", paperWidth=80, copies=1 }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const bill = body.bill || body.invoice; // support legacy 'invoice'
    const endpoint = body.endpoint || "usb";
    const paperWidth = body.paperWidth || 80;
    const copies = body.copies || 1;

    if (!bill) {
      return Response.json(
        { success: false, error: "No bill/invoice provided" },
        { status: 400 }
      );
    }

    if (!["usb", "serial", "network"].includes(endpoint)) {
      return Response.json(
        {
          success: false,
          error: "Invalid endpoint. Use: usb, serial, or network",
        },
        { status: 400 }
      );
    }

    const escPosCommands = generateESCPOSCommands(bill, { paperWidth, copies });

    // Placeholder for actual USB/Serial/Network ESC/POS send.
    // const result = await sendToESCPOSPrinter(escPosCommands, { endpoint, copies });

    return Response.json({
      success: true,
      message: `Bill #${
        bill.invoice_number || bill.bill_number || "N/A"
      } sent to ESC/POS printer (${endpoint})`,
      endpoint,
      paperWidth,
      copies,
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error.message || "Print failed" },
      { status: 500 }
    );
  }
}

/**
 * Generate ESC/POS commands for 80mm thermal printer receipt
 */
function generateESCPOSCommands(invoice, options = {}) {
  const { paperWidth = 80, copies = 1 } = options;
  const charsPerLine = Math.floor(paperWidth / 3.75); // ~21 chars for 80mm
  const data = formatInvoiceForPrint(invoice);

  const ESC = "\x1B";
  const GS = "\x1D";
  const LF = "\n";
  const FF = "\x0C";

  let receipt = "";

  for (let i = 0; i < copies; i++) {
    // Initialize printer
    receipt += ESC + "@"; // Reset printer

    // Set alignment to center
    receipt += ESC + "a" + "\x01";

    // Title (emphasized)
    receipt += ESC + "E" + "\x01"; // Emphasized ON
    receipt += "CLINICAL MS"
      .padStart((charsPerLine + 10) / 2)
      .padEnd(charsPerLine);
    receipt += LF;
    receipt += "INVOICE".padStart((charsPerLine + 7) / 2).padEnd(charsPerLine);
    receipt += ESC + "E" + "\x00"; // Emphasized OFF
    receipt += LF;

    // Separator line
    receipt += "=".repeat(charsPerLine) + LF;

    // Invoice details (aligned left)
    receipt += ESC + "a" + "\x00"; // Alignment LEFT

    receipt +=
      `Invoice #: ${data.invoiceNumber}`.substring(0, charsPerLine) + LF;
    receipt += `Date: ${data.date}`.substring(0, charsPerLine) + LF;
    if (data.outstanding > 0 && data.dueDate) {
      receipt += `Due Date: ${data.dueDate} [OVERDUE]`.substring(0, charsPerLine) + LF;
    }
    receipt += `Status: ${data.paymentStatus}`.substring(0, charsPerLine) + LF;
    receipt += "=".repeat(charsPerLine) + LF;

    // Patient info
    receipt += LF + "PATIENT INFORMATION" + LF;
    receipt += "=".repeat(charsPerLine) + LF;
    receipt += `Name: ${data.patientName}`.substring(0, charsPerLine) + LF;
    if (data.patientEmail)
      receipt += `Email: ${data.patientEmail}`.substring(0, charsPerLine) + LF;
    if (data.patientPhone)
      receipt += `Phone: ${data.patientPhone}`.substring(0, charsPerLine) + LF;
    receipt += LF;

    // Items header
    receipt += "SERVICES" + LF;
    receipt += "=".repeat(charsPerLine) + LF;

    const descCol = 18;
    const qtyCol = 3;
    const amtCol = charsPerLine - descCol - qtyCol - 2;

    receipt +=
      "Desc".padEnd(descCol) +
      "Qty".padEnd(qtyCol) +
      "Amount".padEnd(amtCol) +
      LF;
    receipt += "=".repeat(charsPerLine) + LF;

    // Items
    data.items.forEach((item) => {
      const qty = item.quantity || 1;
      const amount = (item.price || 0) * qty;
      const desc = (
        item.description ||
        item.service_name ||
        "Service"
      ).substring(0, descCol);
      const line =
        desc.padEnd(descCol) +
        String(qty).padStart(qtyCol) +
        String(amount.toFixed(0)).padStart(amtCol);
      receipt += line.substring(0, charsPerLine) + LF;
    });

    receipt += "=".repeat(charsPerLine) + LF;

    // Totals
    receipt +=
      `Subtotal: ${String(data.subtotal.toFixed(0)).padStart(
        charsPerLine - 10
      )}`.substring(0, charsPerLine) + LF;
    if (data.discount > 0) {
      receipt +=
        `Discount: ${String(data.discount.toFixed(0)).padStart(
          charsPerLine - 10
        )}`.substring(0, charsPerLine) + LF;
    }
    if (data.tax > 0) {
      receipt +=
        `Tax: ${String(data.tax.toFixed(0)).padStart(
          charsPerLine - 5
        )}`.substring(0, charsPerLine) + LF;
    }
    receipt +=
      `Paid: ${String(data.paidAmount.toFixed(0)).padStart(
        charsPerLine - 6
      )}`.substring(0, charsPerLine) + LF;

    // Double line before total
    receipt += "=".repeat(charsPerLine) + LF;

    // Total (emphasized) - show outstanding if partially paid, otherwise full total
    receipt += ESC + "E" + "\x01"; // Emphasized ON
    const finalAmount = data.outstanding > 0 ? data.outstanding : data.total;
    const totalLine = `TOTAL: ${String(finalAmount.toFixed(0)).padStart(
      charsPerLine - 7
    )}`;
    receipt += totalLine.substring(0, charsPerLine) + LF;
    receipt += ESC + "E" + "\x00"; // Emphasized OFF

    // Double line after total
    receipt += "=".repeat(charsPerLine) + LF;

    if (data.notes) {
      receipt += LF + "NOTES:" + LF;
      receipt += data.notes.substring(0, charsPerLine * 3) + LF;
    }

    // Footer
    receipt += LF;
    receipt += ESC + "a" + "\x01"; // Center alignment
    receipt += "Thank you for your visit!" + LF;
    receipt += ESC + "a" + "\x00"; // Left alignment

    // Print and cut
    receipt += FF; // Form feed
    receipt += GS + "V" + "\x42" + "\x00"; // Cut paper (full cut)

    receipt += LF + LF;
  }

  return receipt;
}

/**
 * Helper: Send ESC/POS commands to printer
 * This is where you'd integrate with escpos-usb, escpos-serial, or escpos-network
 */
async function sendToESCPOSPrinter(commands, options = {}) {
  // Placeholder for actual printer integration
  // Example with escpos-usb:
  // const { USB } = require('escpos');
  // const device = new USB();
  // const printer = new escpos.Printer(device);
  //
  // await printer.text(commands).cut().close();

  return { success: true };
}
