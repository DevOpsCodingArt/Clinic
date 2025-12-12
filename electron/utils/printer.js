/**
 * Production-ready ESC/POS Thermal Printer Module
 * Silent printing with RAW ESC/POS commands via PowerShell
 */

const { ThermalPrinter, PrinterTypes } = require("node-thermal-printer");
const { getPrinterDetector } = require("./printerDetector");
const fs = require("fs");
const path = require("path");
const { exec } = require("child_process");
const os = require("os");
const https = require("https");
const http = require("http");

class ThermalPrinterService {
  constructor() {
    this.printer = null;
    this.printerDetector = getPrinterDetector();
    this.currentPrinterName = null;
  }

  /**
   * Send raw data to Windows printer using PowerShell RAW printing
   * @param {Buffer} data - Raw ESC/POS data
   * @returns {Promise<void>}
   */
  async sendToWindowsPrinter(data) {
    return new Promise((resolve, reject) => {
      if (!this.currentPrinterName) {
        return reject(new Error("No printer selected"));
      }

      // Write raw ESC/POS data to temp file
      const tempFile = path.join(os.tmpdir(), `receipt_${Date.now()}.prn`);

      try {
        fs.writeFileSync(tempFile, data);
        console.log(`Created temp file: ${tempFile} (${data.length} bytes)`);
      } catch (writeError) {
        return reject(
          new Error(`Failed to create temp file: ${writeError.message}`)
        );
      }

      // Path to PowerShell script
      const psScriptPath = path.join(__dirname, "rawPrinter.ps1");

      // Execute PowerShell script with RAW printing
      const command = `powershell -ExecutionPolicy Bypass -File "${psScriptPath}" "${this.currentPrinterName}" "${tempFile}"`;

      console.log(`Executing RAW print via PowerShell...`);
      console.log(`Printer: ${this.currentPrinterName}`);
      console.log(`Data size: ${data.length} bytes`);

      exec(command, { timeout: 15000 }, (error, stdout, stderr) => {
        // Clean up temp file after a delay
        setTimeout(() => {
          try {
            if (fs.existsSync(tempFile)) {
              fs.unlinkSync(tempFile);
              console.log("Temp file deleted");
            }
          } catch (e) {
            console.warn("Could not delete temp file:", e.message);
          }
        }, 2000);

        console.log("PowerShell stdout:", stdout);

        if (error || stderr) {
          console.error("PowerShell error:", error?.message);
          console.error("PowerShell stderr:", stderr);
          return reject(new Error(`Print failed: ${stderr || error?.message}`));
        }

        if (stdout.includes("SUCCESS")) {
          console.log("✓ Print successful!");
          resolve();
        } else {
          reject(new Error("Print command did not report success"));
        }
      });
    });
  }

  /**
   * Helper method to draw dashed line
   * @returns {string} Dashed line string
   */
  drawDashedLine() {
    return "-".repeat(48); // 48 characters for 80mm thermal paper
  }

  /**
   * Initialize printer with auto-detection or manual name
   * @param {string} printerName - Optional printer name override
   * @returns {Promise<Object>} Initialization result
   */
  async initialize(printerName = null) {
    try {
      let selectedPrinter;

      if (printerName) {
        // Manual printer selection
        const validation = this.printerDetector.validatePrinter(printerName);
        if (!validation.exists) {
          throw new Error(validation.error);
        }
        selectedPrinter = validation.printer;
      } else {
        // Auto-detect thermal printer
        selectedPrinter = this.printerDetector.detectThermalPrinter();
        if (!selectedPrinter) {
          throw new Error("No printers found on system");
        }
      }

      this.currentPrinterName = selectedPrinter.name;

      // For node-thermal-printer, we use the console interface which doesn't require drivers
      // This generates raw ESC/POS commands that we'll send via PowerShell
      this.printer = new ThermalPrinter({
        type: PrinterTypes.EPSON, // ESC/POS compatible
        interface: "console", // Use console interface (no driver needed)
        width: 48, // 48 characters for 80mm thermal paper (standard)
        characterSet: "PC437_USA",
        removeSpecialCharacters: false,
        lineCharacter: "-",
      });

      console.log(
        `Printer initialized (console mode): ${selectedPrinter.name}`
      );

      return {
        success: true,
        printerName: selectedPrinter.name,
        printerDetails: selectedPrinter,
      };
    } catch (error) {
      console.error("Printer initialization error:", error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Print test receipt - compact clinic test print
   * @param {Object} clinicInfo - Optional clinic information
   * @returns {Promise<Object>} Print result
   */
  async printTestReceipt(clinicInfo = {}) {
    try {
      if (!this.printer) {
        await this.initialize();
      }

      const {
        clinicName = "CLINIC NAME",
        address = "",
        phone = "",
      } = clinicInfo;

      // Helper function for left-right alignment (48 chars total for 80mm paper)
      const leftRight = (left, right, width = 48) => {
        const rightStr = String(right);
        const leftStr = String(left);
        const spaces = width - leftStr.length - rightStr.length;
        return leftStr + " ".repeat(Math.max(1, spaces)) + rightStr;
      };

      // Clinic header (centered)
      this.printer.alignCenter();
      this.printer.bold(true);
      this.printer.println(clinicName);
      this.printer.bold(false);

      if (address) {
        this.printer.println(address);
      }
      if (phone) {
        this.printer.println(`Ph: ${phone}`);
      }

      this.printer.drawLine();

      // Test print header
      this.printer.bold(true);
      this.printer.println("*** TEST PRINT ***");
      this.printer.bold(false);

      this.printer.drawLine();

      // Date and time - left aligned for full width
      this.printer.alignLeft();
      const now = new Date();
      this.printer.println(leftRight("Date:", now.toLocaleDateString()));
      this.printer.println(leftRight("Time:", now.toLocaleTimeString()));

      // Printer name
      const printerName = this.currentPrinterName || "Unknown";
      if (printerName.length > 30) {
        this.printer.println("Printer:");
        this.printer.println(printerName.substring(0, 48));
      } else {
        this.printer.println(leftRight("Printer:", printerName));
      }

      this.printer.drawLine();

      // Status message (centered)
      this.printer.alignCenter();
      this.printer.println("Printer is working correctly");
      this.printer.println("");

      // Footer
      this.printer.println("Clinical MS");

      // Cut paper
      this.printer.newLine();
      this.printer.cut();

      // Get raw ESC/POS data
      const buffer = await this.printer.getBuffer();
      console.log(`Generated ESC/POS buffer: ${buffer.length} bytes`);

      // Send to Windows printer using PowerShell
      await this.sendToWindowsPrinter(buffer);

      return {
        success: true,
        message: "Test receipt printed successfully",
        printerName: this.currentPrinterName,
      };
    } catch (error) {
      console.error("Print error:", error);
      return {
        success: false,
        error: error.message,
        printerName: this.currentPrinterName,
      };
    } finally {
      // Clear printer buffer
      if (this.printer) {
        this.printer.clear();
      }
    }
  }

  /**
   * Download or process image for thermal printing
   * @param {string} imageUrl - Image URL (http/https) or base64 data URL
   * @returns {Promise<string|null>} Path to downloaded image file or null
   */
  async downloadImage(imageUrl) {
    if (!imageUrl) return null;

    try {
      // Handle base64 data URLs
      if (imageUrl.startsWith('data:image')) {
        const matches = imageUrl.match(/^data:image\/(\w+);base64,(.+)$/);
        if (!matches) {
          console.warn('[Logo] Invalid base64 image format');
          return null;
        }

        const ext = matches[1] === 'svg+xml' ? 'svg' : matches[1];
        const base64Data = matches[2];
        const buffer = Buffer.from(base64Data, 'base64');

        const tempFile = path.join(os.tmpdir(), `logo_${Date.now()}.${ext}`);
        fs.writeFileSync(tempFile, buffer);
        console.log(`[Logo] Saved base64 image to: ${tempFile}`);
        return tempFile;
      }

      // Handle HTTP/HTTPS URLs
      if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        const tempFile = path.join(os.tmpdir(), `logo_${Date.now()}.png`);
        const protocol = imageUrl.startsWith('https:') ? https : http;

        return new Promise((resolve, reject) => {
          const file = fs.createWriteStream(tempFile);

          protocol.get(imageUrl, (response) => {
            if (response.statusCode !== 200) {
              console.warn(`[Logo] Failed to download: HTTP ${response.statusCode}`);
              resolve(null);
              return;
            }

            response.pipe(file);
            file.on('finish', () => {
              file.close();
              console.log(`[Logo] Downloaded image to: ${tempFile}`);
              resolve(tempFile);
            });
          }).on('error', (err) => {
            console.error('[Logo] Download error:', err.message);
            fs.unlink(tempFile, () => {});
            resolve(null);
          });
        });
      }

      // Handle local file paths
      if (fs.existsSync(imageUrl)) {
        console.log(`[Logo] Using local file: ${imageUrl}`);
        return imageUrl;
      }

      console.warn('[Logo] Unsupported image URL format');
      return null;
    } catch (error) {
      console.error('[Logo] Error processing image:', error);
      return null;
    }
  }

  /**
   * Print invoice receipt - compact thermal receipt for invoices
   * @param {Object} invoiceData - Invoice data object
   * @returns {Promise<Object>} Print result
   */
  async printInvoiceReceipt(invoiceData = {}) {
    let logoFile = null; // Declare outside try block for cleanup in finally

    try {
      if (!this.printer) {
        await this.initialize();
      }

      const {
        clinicName = "CLINIC NAME",
        logoUrl = "",
        invoiceNumber = "",
        dueDate = "",
        patientName = "",
        items = [],
        subtotal = 0,
        paid = 0,
        balanceDue = 0,
        footerMessage = "Thank you for your visit!",
      } = invoiceData;

      // Helper function for left-right alignment (48 chars total for 80mm paper)
      const leftRight = (left, right, width = 48) => {
        const rightStr = String(right);
        const leftStr = String(left);
        const spaces = width - leftStr.length - rightStr.length;
        return leftStr + " ".repeat(Math.max(1, spaces)) + rightStr;
      };

      // Print logo if available (above clinic name)
      // Logo is resized to fit thermal receipt (max 200px width for 80mm paper)
      // Use default logo if no custom logo is provided
      const defaultLogoPath = path.join(__dirname, '../../public/logo.svg');
      const logoToUse = logoUrl || (fs.existsSync(defaultLogoPath) ? defaultLogoPath : null);

      if (logoToUse) {
        try {
          logoFile = await this.downloadImage(logoToUse);
          if (logoFile) {
            this.printer.alignCenter();
            // Print image with controlled size - 200px width is appropriate for 80mm thermal paper
            // This prevents the logo from being too large
            await this.printer.printImage(logoFile, {
              width: 150,  // Max width in pixels (suitable for thermal receipt logo)
              height: 80,  // Max height in pixels
              algorithm: 'threshold',  // Better for logos/text
              threshold: 128
            });
            this.printer.println(""); // Add spacing after logo
            console.log(`[Logo] Successfully printed ${logoUrl ? 'custom' : 'default'} logo (resized to 150x80 max)`);
          }
        } catch (err) {
          console.error('[Logo] Error printing logo:', err.message);
          // Continue without logo if it fails
        }
      }

      // Clinic header (centered)
      this.printer.alignCenter();
      this.printer.bold(true);
      this.printer.println(clinicName);
      this.printer.bold(false);
      this.printer.println("RECEIPT");

      this.printer.drawLine();

      // Invoice details - left aligned for full width
      this.printer.alignLeft();
      this.printer.println(leftRight("Bill #:", invoiceNumber.substring(0, 30)));

      // Only show due date if there's a balance due
      if (balanceDue > 0 && dueDate) {
        this.printer.println(leftRight("Due Date:", dueDate));
      }

      this.printer.println(leftRight("Patient:", patientName.substring(0, 30)));

      this.printer.drawLine();

      // Items header - full width for 48 char paper
      this.printer.bold(true);
      this.printer.println("Description                      Qty     Amount");
      this.printer.bold(false);

      // Items - full 48 char width: Name(32) + Qty(6) + Amount(10) = 48
      items.forEach((item) => {
        // Clean item name - remove doctor names
        let itemName = item.name || "Item";
        itemName = itemName.replace(/\s*-\s*Dr\.?\s*\w*/gi, "").trim();
        itemName = itemName.substring(0, 32).padEnd(32); // 32 chars for name

        const itemQty = String(item.quantity || 1).padStart(3).padEnd(6); // 6 chars for qty
        const itemPrice =
          typeof item.price === "number"
            ? item.price.toFixed(2).padStart(10)
            : "0.00".padStart(10); // 10 chars for amount

        this.printer.println(itemName + itemQty + itemPrice);
      });

      this.printer.drawLine();

      // Totals - left aligned for full width
      this.printer.alignLeft();
      this.printer.println(leftRight("Subtotal:", subtotal.toFixed(2)));
      this.printer.println(leftRight("Paid:", paid.toFixed(2)));

      this.printer.println("");

      // Balance Due (bold)
      this.printer.bold(true);
      this.printer.println(leftRight("Balance Due:", balanceDue.toFixed(2)));
      this.printer.bold(false);

      this.printer.drawLine();

      // Footer - centered
      this.printer.alignCenter();
      this.printer.println("");
      this.printer.println(footerMessage);

      // Print timestamp
      const printTime = new Date();
      const printTimestamp = `Printed: ${printTime.toLocaleDateString()} ${printTime.toLocaleTimeString()}`;
      this.printer.println(printTimestamp);

      // Cut paper
      this.printer.newLine();
      this.printer.cut();

      // Get raw ESC/POS data
      const buffer = await this.printer.getBuffer();
      console.log(`Generated invoice ESC/POS buffer: ${buffer.length} bytes`);

      // Send to Windows printer using PowerShell
      await this.sendToWindowsPrinter(buffer);

      return {
        success: true,
        message: "Invoice receipt printed successfully",
        printerName: this.currentPrinterName,
      };
    } catch (error) {
      console.error("Print invoice error:", error);
      return {
        success: false,
        error: error.message,
        printerName: this.currentPrinterName,
      };
    } finally {
      // Clear printer buffer
      if (this.printer) {
        this.printer.clear();
      }

      // Clean up temporary logo file
      if (logoFile && logoFile.includes(os.tmpdir())) {
        try {
          fs.unlinkSync(logoFile);
          console.log('[Logo] Cleaned up temp file:', logoFile);
        } catch (err) {
          console.warn('[Logo] Could not delete temp file:', err.message);
        }
      }
    }
  }

  /**
   * Print custom receipt with data
   * @param {Object} data - Receipt data object
   * @returns {Promise<Object>} Print result
   */
  async printReceipt(data) {
    try {
      if (!this.printer) {
        await this.initialize(data.printerName);
      }

      const {
        storeName = "STORE NAME",
        storeAddress = "",
        storePhone = "",
        items = [],
        subtotal = 0,
        tax = 0,
        total = 0,
        header = "",
        footer = "Thank you for your purchase!",
        barcode = null,
        qrCode = null,
        paymentMethod = "CASH",
        socialHashtag = "#YourStore",
        poweredBy = "",
      } = data;

      // Store branding (centered)
      this.printer.alignCenter();
      this.printer.setTextSize(1, 1);
      this.printer.bold(true);
      this.printer.println(storeName);
      this.printer.bold(false);
      this.printer.setTextNormal();

      if (storeAddress) {
        this.printer.println(storeAddress);
      }
      if (storePhone) {
        this.printer.println(`Ph: ${storePhone}`);
      }

      // Dashed separator
      this.printer.println(this.drawDashedLine());

      // Receipt header
      if (header) {
        this.printer.bold(true);
        this.printer.println(header);
        this.printer.bold(false);
      } else {
        this.printer.bold(true);
        this.printer.println("ORDER RECEIPT");
        this.printer.bold(false);
      }

      this.printer.println(this.drawDashedLine());

      // Invoice details (left aligned)
      this.printer.alignLeft();
      const now = new Date();
      const invoiceNo = `#ORD${Date.now().toString().slice(-8)}`;
      this.printer.println(`Invoice:                      ${invoiceNo}`);
      this.printer.println(
        `Date:        ${now.toLocaleDateString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
        })}`
      );
      this.printer.println(
        `Time:                         ${now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        })}`
      );
      this.printer.println(`Type:                         WALK-IN`);

      this.printer.println(this.drawDashedLine());

      // Items header
      if (items.length > 0) {
        this.printer.println("");
        this.printer.bold(true);
        this.printer.println("ITEM");
        this.printer.println(this.drawDashedLine());
        this.printer.tableCustom([
          { text: "", align: "LEFT", width: 0.6 },
          { text: "AMOUNT", align: "RIGHT", width: 0.4 },
        ]);
        this.printer.bold(false);
        this.printer.println(this.drawDashedLine());

        // Items with quantity
        items.forEach((item) => {
          const itemName = item.name || "Item";
          const itemPrice =
            typeof item.price === "number"
              ? `Rs ${item.price.toFixed(2)}`
              : item.price || "Rs 0.00";
          const itemQty = item.quantity || 1;

          this.printer.println(`${itemQty}x ${itemName}`);
          this.printer.tableCustom([
            { text: "", align: "LEFT", width: 0.6 },
            { text: itemPrice, align: "RIGHT", width: 0.4 },
          ]);
        });

        this.printer.println(this.drawDashedLine());
      }

      // Subtotal
      if (subtotal > 0) {
        this.printer.tableCustom([
          { text: "Subtotal:", align: "LEFT", width: 0.6 },
          { text: `Rs ${subtotal.toFixed(2)}`, align: "RIGHT", width: 0.4 },
        ]);
      }

      if (tax > 0) {
        this.printer.tableCustom([
          { text: "Tax:", align: "LEFT", width: 0.6 },
          { text: `Rs ${tax.toFixed(2)}`, align: "RIGHT", width: 0.4 },
        ]);
      }

      this.printer.println(this.drawDashedLine());

      // Grand total (bold and larger)
      this.printer.bold(true);
      this.printer.setTextSize(1, 1);
      this.printer.println("GRAND TOTAL");
      this.printer.println("");
      this.printer.tableCustom([
        { text: "", align: "LEFT", width: 0.5 },
        { text: `Rs ${total.toFixed(2)}`, align: "RIGHT", width: 0.5 },
      ]);
      this.printer.bold(false);
      this.printer.setTextNormal();

      this.printer.println(this.drawDashedLine());
      this.printer.println("");

      // Payment method
      this.printer.alignCenter();
      this.printer.println(`PAID via ${paymentMethod.toUpperCase()}`);
      this.printer.println("");

      this.printer.println(this.drawDashedLine());
      this.printer.println("");

      // Barcode (if provided)
      if (barcode) {
        this.printer.alignCenter();
        this.printer.printBarcode(barcode, "CODE128", { width: 2, height: 60 });
        this.printer.println("");
        this.printer.println(this.drawDashedLine());
        this.printer.println("");
      }

      // QR Code with styling
      if (qrCode) {
        this.printer.alignCenter();
        this.printer.printQR(qrCode, { cellSize: 6, model: 2 });
        this.printer.println("");

        // QR Code label with box styling
        this.printer.setTextSize(0, 0);
        this.printer.bold(true);
        this.printer.println("[ Scan Me ]");
        this.printer.bold(false);
        this.printer.setTextNormal();
        this.printer.println("");
      } else {
        // Default QR with invoice number
        const defaultQR = `https://yourstore.com/receipt/${invoiceNo}`;
        this.printer.alignCenter();
        this.printer.printQR(defaultQR, { cellSize: 6, model: 2 });
        this.printer.println("");

        this.printer.setTextSize(0, 0);
        this.printer.bold(true);
        this.printer.println("[ Scan Me ]");
        this.printer.bold(false);
        this.printer.setTextNormal();
        this.printer.println("");
      }

      // Footer message
      this.printer.setTextSize(0, 0);
      if (footer) {
        this.printer.println(footer);
      } else {
        this.printer.println("Drop a review & flex on us!");
        this.printer.println("Your feedback = our glow up");
      }
      this.printer.println("");
      this.printer.setTextNormal();

      // Social hashtags
      this.printer.bold(true);
      this.printer.println(socialHashtag);
      this.printer.bold(false);
      this.printer.println("");

      // Powered by footer
      if (poweredBy) {
        this.printer.setTextSize(0, 0);
        this.printer.println(`Powered by ${poweredBy}`);
        this.printer.setTextNormal();
      }

      // Extra spacing before cut
      this.printer.newLine();
      this.printer.newLine();
      this.printer.cut();

      // Get raw ESC/POS data
      const buffer = await this.printer.getBuffer();
      console.log(`Generated ESC/POS buffer: ${buffer.length} bytes`);
      console.log(`First 50 bytes:`, buffer.slice(0, 50));

      // Send to Windows printer using PowerShell
      await this.sendToWindowsPrinter(buffer);

      return {
        success: true,
        message: "Receipt printed successfully",
        printerName: this.currentPrinterName,
      };
    } catch (error) {
      console.error("Print error:", error);
      return {
        success: false,
        error: error.message,
        printerName: this.currentPrinterName,
      };
    } finally {
      // Clear printer buffer
      if (this.printer) {
        this.printer.clear();
      }
    }
  }

  /**
   * Get all available printers
   * @returns {Array} List of printers
   */
  getAllPrinters() {
    return this.printerDetector.getAllPrinters();
  }

  /**
   * Get current printer name
   * @returns {string|null} Current printer name
   */
  getCurrentPrinterName() {
    return this.currentPrinterName;
  }

  /**
   * Set printer by name
   * @param {string} printerName - Printer name
   * @returns {Promise<Object>} Result
   */
  async setPrinter(printerName) {
    const result = await this.initialize(printerName);
    return result;
  }
}

// Singleton instance
let printerServiceInstance = null;

function getPrinterService() {
  if (!printerServiceInstance) {
    printerServiceInstance = new ThermalPrinterService();
  }
  return printerServiceInstance;
}

module.exports = { ThermalPrinterService, getPrinterService };
