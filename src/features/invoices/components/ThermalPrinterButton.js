"use client";

import { useState } from "react";
import { Eye } from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { BillPreviewModal } from "./ReactToPrintButton";
import { PrinterSelectionModal } from "./PrinterSelectionModal";

/**
 * ThermalBillPrintButton Component
 * Thermal printer bill printing with preview modal
 * Workflow: Click button → Printer selection → Preview modal → Confirm print → Sends to printer via API
 */
export function ThermalPrinterButton({
  invoice,
  disabled = false,
  printerName = "default",
}) {
  const [isLoading, setIsLoading] = useState(false);
  const [showPrinterSelection, setShowPrinterSelection] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [selectedPrinterType, setSelectedPrinterType] = useState(null);
  const [networkPrinterIP, setNetworkPrinterIP] = useState("192.168.1.101");
  const [networkPrinterPort, setNetworkPrinterPort] = useState("9100");
  const toast = useToast();

  const handleOpenPrinterSelection = () => {
    if (!invoice) {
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
    if (!invoice) {
      toast.error("No bill selected");
      return;
    }
    setIsLoading(true);
    try {
      // Determine API endpoint based on printer type
      let apiEndpoint = "/api/print/thermal";
      let successMessage = "Bill sent to USB thermal printer";

      if (selectedPrinterType === "network") {
        apiEndpoint = "/api/print/network";
        successMessage = "Bill sent to network printer";
      }

      // Electron IPC path (direct local printer integration) - only for USB
      if (
        selectedPrinterType === "usb" &&
        typeof window !== "undefined" &&
        window.electronAPI?.printThermal
      ) {
        const result = await window.electronAPI.printThermal(invoice);
        if (result.success) {
          toast.success("Bill printed via USB (Electron)");
          setShowPreview(false);
        } else {
          toast.error(result.error || "USB thermal print failed");
        }
        return;
      }

      // HTTP API (web context)
      const requestBody = {
        bill: invoice,
        printerName,
        copies: 1,
      };

      // Add IP and port for network printer
      if (selectedPrinterType === "network") {
        requestBody.printerIP = networkPrinterIP;
        requestBody.printerPort = parseInt(networkPrinterPort);
      }

      const response = await fetch(apiEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });
      const data = await response.json();
      if (data.success) {
        toast.success(successMessage);
        setShowPreview(false);
      } else {
        toast.error(data.error || "Failed to print");
      }
    } catch (error) {
      toast.error(error?.message || "Failed to connect to printer service");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={handleOpenPrinterSelection}
        disabled={disabled || isLoading}
        className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="Preview & Print Bill (Thermal Printer)"
      >
        <Eye className="w-4 h-4" />
        {isLoading ? "Loading..." : "Print"}
      </button>

      {showPrinterSelection && (
        <PrinterSelectionModal
          isOpen={showPrinterSelection}
          onClose={() => setShowPrinterSelection(false)}
          onSelectPrinter={handleSelectPrinter}
          bill={invoice}
        />
      )}

      {showPreview && (
        <BillPreviewModal
          bill={invoice}
          onConfirm={handleConfirmPrint}
          onClose={() => {
            setShowPreview(false);
            setSelectedPrinterType(null);
          }}
          isLoading={isLoading}
          printerType={
            selectedPrinterType === "network" ? "network" : "thermal"
          }
        />
      )}
    </>
  );
}
