"use client";

import { useState } from "react";
import { X, Usb, Wifi } from "lucide-react";

/**
 * PrinterSelectionModal Component
 * Allows user to choose between USB or Network printer before printing
 */
export function PrinterSelectionModal({
  isOpen,
  onClose,
  onSelectPrinter,
  bill,
}) {
  const [selectedType, setSelectedType] = useState(null);
  const [printerIP, setPrinterIP] = useState("192.168.1.101");
  const [printerPort, setPrinterPort] = useState("9100");

  if (!isOpen) return null;

  const handleConfirm = () => {
    if (!selectedType) return;
    onSelectPrinter(selectedType, printerIP, printerPort);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-hidden animate-fade-in border border-primary/20 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-4 flex items-center justify-between border-b border-primary-dark shrink-0">
          <div>
            <h3 className="text-xl font-bold text-white">
              Select Printer Type
            </h3>
            <p className="text-white/80 text-sm mt-1">
              Choose how to print bill #{bill?.invoice_number || "N/A"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white transition-colors p-1 hover:bg-white/10 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-3 flex flex-col">
            {/* USB Printer Option */}
            <button
              onClick={() => setSelectedType("usb")}
              className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                selectedType === "usb"
                  ? "border-primary bg-primary/10 shadow-md"
                  : "border-slate-200 hover:border-primary/50 hover:bg-primary/5"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-lg ${
                    selectedType === "usb"
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Usb className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h4 className="font-semibold text-slate-900">USB Printer</h4>
                  <p className="text-sm text-slate-600">
                    Print via USB-connected thermal printer
                  </p>
                </div>
                {selectedType === "usb" && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  </div>
                )}
              </div>
            </button>

            {/* Network Printer Option */}
            <button
              onClick={() => setSelectedType("network")}
              className={`w-full p-4 rounded-xl border-2 transition-all duration-200 ${
                selectedType === "network"
                  ? "border-primary bg-primary/10 shadow-md"
                  : "border-slate-200 hover:border-primary/50 hover:bg-primary/5"
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`p-3 rounded-lg ${
                    selectedType === "network"
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <Wifi className="w-6 h-6" />
                </div>
                <div className="flex-1 text-left">
                  <h4 className="font-semibold text-slate-900">
                    Network Printer
                  </h4>
                  <p className="text-sm text-slate-600">
                    Print via network IP printer
                  </p>
                </div>
                {selectedType === "network" && (
                  <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  </div>
                )}
              </div>
            </button>
          </div>

          {/* Network Printer Configuration */}
          {selectedType === "network" && (
            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/20 space-y-3 animate-fade-in">
              <h4 className="font-semibold text-primary text-sm">
                Network Printer Configuration
              </h4>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Printer IP Address
                  </label>
                  <input
                    type="text"
                    value={printerIP}
                    onChange={(e) => setPrinterIP(e.target.value)}
                    placeholder="192.168.1.101"
                    className="w-full px-3 py-2 text-sm border border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Port
                  </label>
                  <input
                    type="text"
                    value={printerPort}
                    onChange={(e) => setPrinterPort(e.target.value)}
                    placeholder="9100"
                    className="w-full px-3 py-2 text-sm border border-primary/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>
              <p className="text-xs text-slate-600">
                Default port for ESC/POS printers is 9100
              </p>
            </div>
          )}

          {/* Info */}
          <div className="mt-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
            <p className="text-xs text-primary-dark">
              <span className="font-semibold">Tip:</span> Select USB for local
              printers or Network for IP-based printers
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-6 py-4 flex items-center justify-end gap-3 border-t border-slate-200 shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white text-slate-700 font-medium rounded-lg border border-slate-300 hover:bg-slate-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!selectedType}
            className="px-6 py-2 bg-gradient-to-r from-primary to-primary-dark text-white font-medium rounded-lg hover:from-primary-dark hover:to-primary-dark transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
