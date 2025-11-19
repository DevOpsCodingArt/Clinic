"use client";

import { useState } from "react";
import { Printer, X, Eye } from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { generateReceiptHTML, formatInvoiceForPrint } from "./PrinterUtilities";
import { PrinterSelectionModal } from "./PrinterSelectionModal";

/**
 * BillPrintButton Component (Web/Browser Print)
 * Browser-based receipt/bill printing with preview modal
 * Workflow: Click button → Printer selection → Preview modal → Confirm print → Print dialog
 * Prints as receipt-style bill (80mm thermal/POS format)
 */
export function BillPrintButton({ bill, disabled = false }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPrinterSelection, setShowPrinterSelection] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedPrinterType, setSelectedPrinterType] = useState(null);
  const [networkPrinterIP, setNetworkPrinterIP] = useState("192.168.1.101");
  const [networkPrinterPort, setNetworkPrinterPort] = useState("9100");
  const toast = useToast();

  const handleOpenPrinterSelection = () => {
    if (!bill) {
      toast.error("No bill selected");
      return;
    }
    setShowPrinterSelection(true);
  };

  const handleSelectPrinter = (printerType, ip, port) => {
    setSelectedPrinterType(printerType);
    if (printerType === "network") {
      setNetworkPrinterIP(ip);
      setNetworkPrinterPort(port);
    }
    setShowPrinterSelection(false);
    setShowPreview(true);
  };

  const handleConfirmPrint = async () => {
    if (!bill) {
      toast.error("No bill selected");
      return;
    }

    setIsLoading(true);

    try {
      // Network printer - use API
      if (selectedPrinterType === "network") {
        const response = await fetch("/api/print/network", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bill,
            copies: 1,
            printerIP: networkPrinterIP,
            printerPort: parseInt(networkPrinterPort),
          }),
        });
        const data = await response.json();
        if (data.success) {
          toast.success("Bill sent to network printer");
          setShowPreview(false);
        } else {
          toast.error(data.error || "Failed to print");
        }
        return;
      }

      // USB/Browser print - use browser print dialog
      const printWindow = window.open("", "_blank", "width=400,height=600");
      if (!printWindow) {
        toast.error("Print window blocked. Allow popups and try again.");
        return;
      }

      // Generate receipt HTML and print
      const receiptHTML = generateReceiptHTML(bill);
      printWindow.document.write(receiptHTML);
      printWindow.document.close();

      // Trigger print after content is loaded
      printWindow.onload = () => {
        printWindow.print();
        // Close window after print dialog
        setTimeout(() => {
          printWindow.close();
          setShowPreview(false);
        }, 100);
      };

      toast.success("In print dialog: 1) Disable 'Headers & footers' 2) Set paper to 80mm or Receipt 3) Set margins to None");
    } catch (error) {
      toast.error(error?.message || "Failed to print receipt");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpenPrinterSelection}
        disabled={disabled || isLoading}
        className="p-1.5 text-primary hover:bg-primary/10 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Print Bill"
      >
        <Printer className="w-4 h-4" />
      </button>

      {showPrinterSelection && (
        <PrinterSelectionModal
          isOpen={showPrinterSelection}
          onClose={() => setShowPrinterSelection(false)}
          onSelectPrinter={handleSelectPrinter}
          bill={bill}
        />
      )}

      {showPreview && (
        <BillPreviewModal
          bill={bill}
          onConfirm={handleConfirmPrint}
          onClose={() => {
            setShowPreview(false);
            setSelectedPrinterType(null);
          }}
          isLoading={isLoading}
          printerType={selectedPrinterType === "network" ? "network" : "web"}
        />
      )}
    </>
  );
}

/**
 * Bill Preview Modal Component
 * Displays receipt-style bill preview before printing on any method
 * Optimized for POS/thermal printer output (narrow 80mm format)
 * Styled like Electron window for consistent desktop appearance
 */
export function BillPreviewModal({
  bill,
  onConfirm,
  onClose,
  isLoading = false,
  printerType = "web",
}) {
  const receiptHTML = generateReceiptHTML(bill);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center p-4">
      {/* Electron-style window container */}
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full max-h-[95vh] flex flex-col overflow-hidden border border-primary/20">
        {/* Window Title Bar */}
        <div className="bg-primary text-white px-4 py-3 flex items-center justify-between cursor-default select-none border-b border-primary-dark">
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium">Receipt Preview</div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="text-white/80 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Close"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Receipt Preview Content - Render full HTML with styles */}
        <div className="flex-1 overflow-y-auto bg-gray-50">
          <iframe
            srcDoc={receiptHTML}
            className="w-full h-full border-0"
            style={{ minHeight: "500px" }}
            title="Receipt Preview"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 p-4 bg-gray-50 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2 bg-primary hover:bg-primary-dark text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4H9a2 2 0 00-2 2v2a2 2 0 002 2h4a2 2 0 002-2v-2a2 2 0 00-2-2"
              />
            </svg>
            {isLoading ? "Printing..." : "Print"}
          </button>
        </div>
      </div>
    </div>
  );
}
