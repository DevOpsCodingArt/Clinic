"use client";

import { useState } from "react";
import { Printer, X, Eye } from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { generateInvoiceHTML, formatInvoiceForPrint } from "./PrinterUtilities";

/**
 * BillPrintButton Component (Web/Browser Print)
 * Browser-based bill printing with preview modal
 * Workflow: Click button → Preview modal → Confirm print → Print dialog
 */
export function BillPrintButton({ bill, disabled = false }) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const toast = useToast();

  const handlePreview = () => {
    if (!bill) {
      toast.error("No bill selected");
      return;
    }
    setShowPreview(true);
  };

  const handleConfirmPrint = () => {
    if (!bill) {
      toast.error("No bill selected");
      return;
    }

    setIsLoading(true);

    try {
      // Create a hidden iframe for printing
      const printWindow = window.open("", "_blank", "width=800,height=600");
      if (!printWindow) {
        toast.error("Print window blocked. Allow popups and try again.");
        return;
      }

      // Generate bill HTML and print
      const billHTML = generateInvoiceHTML(bill);
      printWindow.document.write(billHTML);
      printWindow.document.close();

      // Trigger print after content is loaded
      printWindow.onload = () => {
        printWindow.print();
        setShowPreview(false);
      };

      toast.success("Bill sent to printer");
    } catch (error) {
      console.error("Print error:", error);
      toast.error("Failed to print bill");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handlePreview}
        disabled={disabled || isLoading}
        className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Preview & Print Bill (Browser)"
      >
        <Eye className="w-4 h-4" />
        {isLoading ? "Loading..." : "Print"}
      </button>

      {showPreview && (
        <BillPreviewModal
          bill={bill}
          onConfirm={handleConfirmPrint}
          onClose={() => setShowPreview(false)}
          isLoading={isLoading}
          printerType="web"
        />
      )}
    </>
  );
}

/**
 * Bill Preview Modal Component
 * Displays bill preview before printing on any method
 */
export function BillPreviewModal({
  bill,
  onConfirm,
  onClose,
  isLoading = false,
  printerType = "web",
}) {
  const billHTML = generateInvoiceHTML(bill);
  const data = formatInvoiceForPrint(bill);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-bold">Bill Preview</h2>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
          <div
            className="bg-white p-8 mx-auto"
            style={{ maxWidth: "600px" }}
            dangerouslySetInnerHTML={{
              __html: billHTML
                .replace(/<html>.*?<body>/s, "")
                .replace(/<\/body>.*?<\/html>/s, ""),
            }}
          />
        </div>

        {/* Footer with Actions */}
        <div className="flex justify-end gap-3 p-4 border-t">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <Printer className="w-4 h-4" />
            {isLoading ? "Printing..." : "Confirm & Print"}
          </button>
        </div>
      </div>
    </div>
  );
}
