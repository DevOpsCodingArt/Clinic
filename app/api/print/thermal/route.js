import { generateInvoiceText } from "@/features/invoices/components/PrinterUtilities";

/**
 * API Route: POST /api/print/thermal
 * Handles thermal / fallback text printing for bills (or legacy invoices)
 * Accepts body keys: { bill } OR { invoice }
 * Optional: { printerName, copies }
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const bill = body.bill || body.invoice; // backward compatibility
    const printerName = body.printerName || "default";
    const copies = body.copies || 1;

    if (!bill) {
      return Response.json(
        { success: false, error: "No bill/invoice provided" },
        { status: 400 }
      );
    }

    // Generate thermal-formatted text using shared utility (works for bill shapes)
    const invoiceText = generateInvoiceText(bill);

    // Placeholder integration point for real thermal printer library.
    // const result = await sendToThermalPrinter(invoiceText, { printerName, copies, paperWidth: 80 });

    return Response.json({
      success: true,
      message: `Bill #${
        bill.invoice_number || bill.bill_number || "N/A"
      } sent to thermal printer "${printerName}"`,
      printerName,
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
 * Helper: Send text to thermal printer
 * This is where you'd integrate with thermal-printer or node-thermal-printer
 */
async function sendToThermalPrinter(invoiceText, options = {}) {
  // Placeholder for actual printer integration
  // Example with thermal-printer:
  // const printer = new ThermalPrinter({
  //   type: PrinterTypes.STAR,
  //   interface: options.printerName,
  //   width: options.paperWidth || 80,
  // });
  //
  // printer.print(invoiceText);
  // return printer.execute();

  return { success: true };
}
