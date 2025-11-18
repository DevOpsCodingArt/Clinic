"use client";

import { useState } from "react";
import { Printer, Eye, Loader2 } from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { BillPreviewModal } from "./ReactToPrintButton";

/**
 * ESCPOSBillPrintButton Component
 * ESC/POS thermal printer bill printing with preview modal
 * Workflow: Click button → Preview modal → Confirm print → Sends ESC/POS commands via API
 */
export function ESCPOSPrinterButton({
  invoice,
  disabled = false,
  printerEndpoint = "usb",
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const toast = useToast();

  const handlePreview = () => {
    if (!invoice) {
      toast.error("No bill selected");
      return;
    }
    setShowPreview(true);
  };

  const handleConfirmPrint = async () => {
    if (!invoice) {
      toast.error("No bill selected");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/print/escpos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bill: invoice,
          endpoint: printerEndpoint, // 'usb', 'serial', 'network'
          paperWidth: 80, // mm
          copies: 1,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Bill sent to ESC/POS printer");
        setShowPreview(false);
      } else {
        toast.error(data.error || "Failed to print");
      }
    } catch (error) {
      console.error("ESC/POS print error:", error);
      toast.error("Failed to connect to ESC/POS printer");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handlePreview}
        disabled={disabled || isLoading}
        className="flex items-center gap-2 px-3 py-2 bg-purple-500 hover:bg-purple-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Preview & Print Bill (ESC/POS Thermal)"
      >
        <Eye className="w-4 h-4" />
        {isLoading ? "Loading..." : "Print"}
      </button>

      {showPreview && (
        <BillPreviewModal
          bill={invoice}
          onConfirm={handleConfirmPrint}
          onClose={() => setShowPreview(false)}
          isLoading={isLoading}
          printerType="escpos"
        />
      )}
    </>
  );
}
