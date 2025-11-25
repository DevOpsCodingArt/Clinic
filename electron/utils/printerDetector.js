/**
 * Production-ready Thermal Printer Auto-Detection Module
 * Handles automatic detection of thermal printers across hundreds of client installations
 */

const { ThermalPrinter, PrinterTypes } = require('node-thermal-printer');
const { execSync } = require('child_process');
const os = require('os');

class PrinterDetector {
  constructor() {
    this.detectedPrinter = null;
    this.allPrinters = [];

    // Thermal printer keywords for auto-detection
    this.thermalKeywords = [
      'pos', 'receipt', 'thermal', 'xprinter', 'xp-', 'sam4s',
      'ellix', 'epson', 'tm-', 'rp-', 'rongta', 'bixolon',
      'citizen', 'star', 'tsp', 'custom', 'posiflex',
      'sewoo', 'snbc', 'partner', 'print', '80mm', '58mm'
    ];
  }

  /**
   * Get all installed printers on Windows
   * @returns {Array} List of printer objects with name and details
   */
  getAllPrinters() {
    try {
      if (os.platform() !== 'win32') {
        throw new Error('This module currently supports Windows only');
      }

      // Use PowerShell to get detailed printer information
      const cmd = 'powershell -Command "Get-Printer | Select-Object Name, PortName, DriverName, PrinterStatus | ConvertTo-Json"';
      const output = execSync(cmd, { encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 });

      let printers = JSON.parse(output);

      // Ensure it's an array (single printer returns object)
      if (!Array.isArray(printers)) {
        printers = [printers];
      }

      this.allPrinters = printers.map(p => ({
        name: p.Name,
        port: p.PortName,
        driver: p.DriverName,
        status: p.PrinterStatus,
        isPrinterOnline: p.PrinterStatus === 'Normal' || p.PrinterStatus === 'Idle',
      }));

      return this.allPrinters;
    } catch (error) {
      console.error('Error getting printers:', error.message);
      return [];
    }
  }

  /**
   * Auto-detect thermal printer based on keywords
   * @param {Array} printers - Optional printer list, otherwise fetches automatically
   * @returns {Object|null} Detected thermal printer object
   */
  detectThermalPrinter(printers = null) {
    const printerList = printers || this.getAllPrinters();

    if (printerList.length === 0) {
      console.warn('No printers found on system');
      return null;
    }

    // Score each printer based on keyword matches
    const scoredPrinters = printerList.map(printer => {
      const nameAndDriver = `${printer.name} ${printer.driver}`.toLowerCase();
      let score = 0;

      // Check keywords
      this.thermalKeywords.forEach(keyword => {
        if (nameAndDriver.includes(keyword)) {
          score += 10;

          // Boost score for highly specific keywords
          if (['xprinter', 'sam4s', 'ellix', 'rongta', 'tm-', 'rp-'].includes(keyword)) {
            score += 20;
          }
        }
      });

      // Check for USB port (thermal printers usually use USB)
      if (printer.port && printer.port.toLowerCase().includes('usb')) {
        score += 15;
      }

      // Prefer online printers
      if (printer.isPrinterOnline) {
        score += 5;
      }

      return { ...printer, score };
    });

    // Sort by score descending
    scoredPrinters.sort((a, b) => b.score - a.score);

    // Get the highest scoring printer
    const bestMatch = scoredPrinters[0];

    if (bestMatch && bestMatch.score > 0) {
      this.detectedPrinter = bestMatch;
      console.log(`Auto-detected thermal printer: ${bestMatch.name} (score: ${bestMatch.score})`);
      return bestMatch;
    }

    console.warn('No thermal printer detected, returning first available printer');
    // Fallback to first printer if no thermal printer detected
    this.detectedPrinter = printerList[0];
    return printerList[0];
  }

  /**
   * Validate if a printer exists by name
   * @param {string} printerName - Name of the printer to validate
   * @returns {Object} Validation result with exists flag and printer details
   */
  validatePrinter(printerName) {
    const printers = this.getAllPrinters();
    const printer = printers.find(p => p.name === printerName);

    if (!printer) {
      return {
        exists: false,
        error: `Printer "${printerName}" not found`,
        availablePrinters: printers.map(p => p.name)
      };
    }

    if (!printer.isPrinterOnline) {
      return {
        exists: true,
        online: false,
        warning: `Printer "${printerName}" is offline or not ready`,
        printer
      };
    }

    return {
      exists: true,
      online: true,
      printer
    };
  }

  /**
   * Get the currently selected/detected printer
   * @returns {Object|null} Current printer object
   */
  getCurrentPrinter() {
    return this.detectedPrinter;
  }

  /**
   * Set a specific printer by name (user override)
   * @param {string} printerName - Name of the printer to use
   * @returns {boolean} Success status
   */
  setPrinter(printerName) {
    const validation = this.validatePrinter(printerName);

    if (!validation.exists) {
      console.error(validation.error);
      return false;
    }

    this.detectedPrinter = validation.printer;
    console.log(`Printer set to: ${printerName}`);
    return true;
  }
}

// Singleton instance
let printerDetectorInstance = null;

function getPrinterDetector() {
  if (!printerDetectorInstance) {
    printerDetectorInstance = new PrinterDetector();
  }
  return printerDetectorInstance;
}

module.exports = { PrinterDetector, getPrinterDetector };
