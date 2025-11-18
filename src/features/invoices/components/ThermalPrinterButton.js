"use client";

import { useState } from "react";
import { Printer, Eye, Loader2 } from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { generateInvoiceText } from "./PrinterUtilities";
import { BillPreviewModal } from "./ReactToPrintButton";

/**
 * ThermalBillPrintButton Component
 * Thermal printer bill printing with preview modal
 * Workflow: Click button → Preview modal → Confirm print → Sends to thermal printer via API
 */
export function ThermalPrinterButton({
  invoice,
  disabled = false,
  printerName = "default",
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
      const response = await fetch("/api/print/thermal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bill: invoice,
          printerName,
          copies: 1,
        }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Bill sent to thermal printer");
        setShowPreview(false);
      } else {
        toast.error(data.error || "Failed to print");
      }
    } catch (error) {
      console.error("Thermal print error:", error);
      toast.error("Failed to connect to printer service");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handlePreview}
        disabled={disabled || isLoading}
        className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Preview & Print Bill (Thermal Printer)"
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
          printerType="thermal"
        />
      )}
    </>
  );
}
