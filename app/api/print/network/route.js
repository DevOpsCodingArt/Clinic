import { generateInvoiceText } from "@/features/invoices/components/PrinterUtilities";
import net from "net";

/**
 * API Route: POST /api/print/network
 * Handles network thermal printer printing via TCP/IP
 * Sends ESC/POS commands to network printer at IP 192.168.1.101:9100
 */
export async function POST(request) {
  try {
    const body = await request.json();
    const bill = body.bill || body.invoice;
    const printerIP = body.printerIP || "192.168.1.101";
    const printerPort = body.printerPort || 9100; // Standard ESC/POS port

    if (!bill) {
      return Response.json(
        { success: false, error: "No bill/invoice provided" },
        { status: 400 }
      );
    }

    // Generate thermal-formatted text
    const invoiceText = generateInvoiceText(bill);

    // Send to network printer
    const result = await sendToNetworkPrinter(
      invoiceText,
      printerIP,
      printerPort
    );

    if (result.success) {
      return Response.json({
        success: true,
        message: `Bill #${
          bill.invoice_number || bill.bill_number || "N/A"
        } sent to network printer at ${printerIP}:${printerPort}`,
        printerIP,
        printerPort,
      });
    } else {
      return Response.json(
        { success: false, error: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    return Response.json(
      { success: false, error: error.message || "Network print failed" },
      { status: 500 }
    );
  }
}

/**
 * Send text to network thermal printer via TCP socket
 */
async function sendToNetworkPrinter(text, ip, port) {
  return new Promise((resolve) => {
    const client = new net.Socket();
    let hasError = false;

    // Set timeout
    client.setTimeout(5000);

    client.on("timeout", () => {
      client.destroy();
      if (!hasError) {
        hasError = true;
        resolve({
          success: false,
          error: `Connection timeout to printer at ${ip}:${port}`,
        });
      }
    });

    client.on("error", (err) => {
      if (!hasError) {
        hasError = true;
        resolve({
          success: false,
          error: `Failed to connect to printer at ${ip}:${port}: ${err.message}`,
        });
      }
    });

    client.connect(port, ip, () => {
      try {
        // ESC/POS Commands
        const ESC = "\x1B";
        const GS = "\x1D";

        // Initialize printer
        let commands = ESC + "@"; // Initialize

        // Set character spacing and line spacing
        commands += ESC + "2"; // Default line spacing
        commands += ESC + "a" + "\x01"; // Center alignment

        // Add text content
        commands += text;

        // Cut paper
        commands += "\n\n\n";
        commands += GS + "V" + "\x41" + "\x03"; // Partial cut

        // Send to printer
        client.write(Buffer.from(commands, "binary"));

        // Give printer time to process
        setTimeout(() => {
          client.end();
          if (!hasError) {
            resolve({ success: true });
          }
        }, 1000);
      } catch (err) {
        client.destroy();
        if (!hasError) {
          hasError = true;
          resolve({ success: false, error: err.message });
        }
      }
    });

    client.on("close", () => {
      if (!hasError) {
        resolve({ success: true });
      }
    });
  });
}
