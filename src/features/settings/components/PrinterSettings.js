"use client";

import { useState, useEffect } from "react";
import {
  Printer,
  Search,
  Plus,
  Trash2,
  Check,
  RefreshCw,
  Wifi,
  Usb,
  CheckCircle2,
  X,
  Zap,
  Activity,
  Star,
  Signal,
  Bluetooth,
} from "lucide-react";
import { useToast } from "@/shared/components/ui";
import { db } from "@/lib/supabase";

export default function PrinterSettings() {
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [detecting, setDetecting] = useState(false);
  const [printers, setPrinters] = useState([]); // saved printers (settings)
  const [selectedPrinter, setSelectedPrinter] = useState(null); // deviceName/id
  const [availablePrinters, setAvailablePrinters] = useState([]); // system printers from OS
  // Manual modal removed per new requirements
  const [totalPrints, setTotalPrints] = useState(0);
  // Modal loading removed (no manual popup now)
  // Ephemeral online status map: { printerId: boolean }
  const [onlineMap, setOnlineMap] = useState({});
  const isElectron =
    typeof window !== "undefined" && !!window.electronAPI?.isElectron;

  useEffect(() => {
    loadPrinterSettings();
  }, []);

  const loadPrinterSettings = async () => {
    try {
      setLoading(true);
      const printerSettings = await db.settings.getByCategory("printer");

      const savedPrinters = printerSettings.find(
        (s) => s.setting_key === "saved_printers"
      );
      const defaultPrinter = printerSettings.find(
        (s) => s.setting_key === "default_printer"
      );
      const printCount = printerSettings.find(
        (s) => s.setting_key === "total_prints"
      );

      if (savedPrinters?.setting_value) {
        try {
          setPrinters(JSON.parse(savedPrinters.setting_value));
        } catch (e) {
          setPrinters([]);
        }
      }

      if (defaultPrinter?.setting_value) {
        setSelectedPrinter(defaultPrinter.setting_value);
      }

      if (printCount?.setting_value) {
        setTotalPrints(parseInt(printCount.setting_value) || 0);
      }
    } catch (error) {
      console.error("Error loading printer settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const savePrinterSettings = async (
    newPrinters,
    newSelectedPrinter = selectedPrinter
  ) => {
    try {
      await db.settings.upsert(
        "printer",
        "saved_printers",
        JSON.stringify(newPrinters),
        "json"
      );

      if (newSelectedPrinter) {
        await db.settings.upsert(
          "printer",
          "default_printer",
          newSelectedPrinter,
          "string"
        );
      }
    } catch (error) {
      console.error("Error saving printer settings:", error);
      toast.error("Failed to save printer settings");
    }
  };

  const mapSystemPrinterToSaved = (p) => ({
    id: p?.name,
    name: p?.displayName || p?.name || "Printer",
    type: "system",
    status: p?.status || "ready",
    address: p?.name,
    isDefault: !!p?.isDefault,
  });

  const refreshSystemPrinters = async () => {
    if (!isElectron) {
      toast.warning("Printer management requires the desktop app (Electron)");
      return [];
    }
    try {
      const systemPrinters = (await window.electronAPI.getPrinters()) || [];
      setAvailablePrinters(systemPrinters);
      return systemPrinters;
    } catch (e) {
      console.error("Failed to load system printers", e);
      toast.error("Failed to load system printers");
      return [];
    }
  };

  const autoDetectPrinters = async () => {
    setDetecting(true);
    try {
      const systemPrinters = await refreshSystemPrinters();
      if (!systemPrinters || systemPrinters.length === 0) {
        toast.info("No system printers found in Windows");
        return;
      }
      const def = systemPrinters.find((p) => p.isDefault) || systemPrinters[0];
      const saved = mapSystemPrinterToSaved(def);

      // Ensure exists in saved list
      let newPrinters = printers;
      if (!printers.find((p) => p.id === saved.id)) {
        newPrinters = [...printers, saved];
        setPrinters(newPrinters);
      }
      setSelectedPrinter(saved.id);
      await savePrinterSettings(newPrinters, saved.id);
      toast.success(`Default printer set: ${saved.name}`);
    } catch (e) {
      console.error("Auto detect failed", e);
      toast.error("Auto detect failed");
    } finally {
      setDetecting(false);
    }
  };

  // Removed manual add popup logic

  const addPrinter = async (printer) => {
    const p = mapSystemPrinterToSaved(printer);
    const exists = printers.find((x) => x.id === p.id);
    if (exists) {
      toast.warning("Printer already added");
      return;
    }
    const newPrinters = [...printers, p];
    setPrinters(newPrinters);
    await savePrinterSettings(newPrinters);
    toast.success(`Added ${p.name}`);
    // After adding printer hide system printers list
    setAvailablePrinters([]);
  };

  // Manual add now shows system printers to pick from

  const removePrinter = async (printerId) => {
    const newPrinters = printers.filter((p) => p.id !== printerId);
    setPrinters(newPrinters);
    // Remove ephemeral online status
    setOnlineMap((m) => {
      const { [printerId]: _removed, ...rest } = m;
      return rest;
    });

    let newSelected = selectedPrinter;
    if (selectedPrinter === printerId) {
      newSelected = newPrinters.length > 0 ? newPrinters[0].id : null;
      setSelectedPrinter(newSelected);
    }

    await savePrinterSettings(newPrinters, newSelected);
    toast.success("Printer removed");
  };

  const setDefaultPrinter = async (printerId) => {
    setSelectedPrinter(printerId);
    await savePrinterSettings(printers, printerId);
  };

  const printTestReceipt = async () => {
    if (!isElectron) {
      toast.warning("Printing to a specific device requires the desktop app");
      return;
    }
    if (!selectedPrinter) {
      toast.error("Please select a default printer");
      return;
    }
    setLoading(true);
    try {
      const result = await window.electronAPI.printTest(selectedPrinter);
      if (result?.success) {
        const newTotal = totalPrints + 1;
        setTotalPrints(newTotal);
        await db.settings.upsert(
          "printer",
          "total_prints",
          newTotal.toString(),
          "number"
        );
        toast.success("Test print sent");
      } else if (result?.canceled) {
        toast.info("Print canceled");
      } else {
        toast.error(
          `Print failed${result?.reason ? ": " + result.reason : ""}`
        );
      }
    } catch (error) {
      console.error("Print error:", error);
      toast.error("Failed to print test receipt");
    } finally {
      setLoading(false);
    }
  };

  const testPrinterConnection = async (printerId) => {
    if (!isElectron) {
      toast.warning("Requires desktop app for connectivity test");
      return;
    }
    try {
      const systemPrinters = (await window.electronAPI.getPrinters()) || [];
      const match = systemPrinters.find((p) => p.name === printerId);
      let isOnline = false;

      if (match) {
        const st = (match.status || "").toLowerCase();
        if (
          st.includes("offline") ||
          st.includes("error") ||
          st.includes("invalid")
        ) {
          isOnline = false;
        } else {
          // Attempt a lightweight test print to verify actual spooler acceptance
          try {
            const result = await window.electronAPI.printTest(printerId);
            if (result?.success) {
              isOnline = true; // successful print indicates online
            } else {
              isOnline = false; // failed or canceled considered offline for connectivity purposes
            }
          } catch (e) {
            isOnline = false;
          }
        }
      }

      setOnlineMap((m) => ({ ...m, [printerId]: isOnline }));
      if (isOnline) {
        toast.success("Printer reachable & responded");
      } else {
        toast.error("Printer offline or not responding");
      }
    } catch (e) {
      console.error("Connectivity test failed", e);
      toast.error("Connectivity test failed");
    }
  };

  const printTestOn = async (printerId) => {
    if (!isElectron) {
      toast.warning("Requires desktop app to print test");
      return;
    }
    setLoading(true);
    try {
      const result = await window.electronAPI.printTest(printerId);
      if (result?.success) {
        const newTotal = totalPrints + 1;
        setTotalPrints(newTotal);
        await db.settings.upsert(
          "printer",
          "total_prints",
          newTotal.toString(),
          "number"
        );
        toast.success("Test print sent");
      } else if (result?.canceled) {
        toast.info("Print canceled");
      } else {
        toast.error(
          `Print failed${result?.reason ? ": " + result.reason : ""}`
        );
      }
    } catch (e) {
      console.error("Test print failed", e);
      toast.error("Test print failed");
    } finally {
      setLoading(false);
    }
  };

  const getTypeIcon = () => <Printer className="w-4 h-4" />;

  if (loading && printers.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  const currentPrinter = printers.find((p) => p.id === selectedPrinter);

  return (
    <div className="animate-fade-in">
      {/* Header with Stats */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-primary to-primary-dark rounded-xl text-white">
              <Printer className="w-6 h-6" />
            </div>
            Printer Configuration
          </h2>
          <p className="text-slate-500 mt-1">
            Manage your thermal receipt printers
          </p>
        </div>

        {/* Stats Cards */}
        <div className="flex gap-4">
          <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 border border-secondary/20 rounded-2xl p-4 min-w-[120px]">
            <div className="flex items-center gap-2 text-secondary mb-1">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-medium">Total Prints</span>
            </div>
            <p className="text-2xl font-bold text-secondary">{totalPrints}</p>
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-4 min-w-[120px]">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Printer className="w-4 h-4" />
              <span className="text-xs font-medium">Devices</span>
            </div>
            <p className="text-2xl font-bold text-primary">{printers.length}</p>
          </div>
        </div>
      </div>

      {/* Hero card removed per new requirements */}

      {/* Action Bar */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={autoDetectPrinters}
          disabled={detecting}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50"
        >
          {detecting ? (
            <RefreshCw className="w-5 h-5 animate-spin" />
          ) : (
            <Search className="w-5 h-5" />
          )}
          {detecting ? "Detecting..." : "Auto Detect"}
        </button>

        <button
          onClick={() => refreshSystemPrinters()}
          className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:border-primary/40 hover:text-primary hover:shadow-sm transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Manual
        </button>
      </div>

      {/* System Printers (from Windows) */}
      {availablePrinters.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Signal className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-slate-700">
              Windows Printers
            </h3>
            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
              {availablePrinters.length} found
            </span>
          </div>
          <div className="grid gap-3">
            {availablePrinters.map((printer) => (
              <div
                key={printer.name}
                className="group flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl hover:border-primary/50 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-secondary/10 text-secondary">
                    {getTypeIcon()}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">
                      {printer.displayName || printer.name}
                    </p>
                    <p className="text-sm text-slate-500">
                      {printer.isDefault ? "Default" : printer.name}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => addPrinter(printer)}
                  disabled={printers.some((p) => p.id === printer.name)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    printers.some((p) => p.id === printer.name)
                      ? "bg-secondary/10 text-secondary cursor-default"
                      : "bg-primary/10 text-primary hover:bg-primary/20"
                  }`}
                >
                  {printers.some((p) => p.id === printer.name) ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Added
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Saved Printers */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-700">
              Saved Printers
            </h3>
          </div>
          {printers.length > 0 && (
            <span className="text-xs text-slate-500">
              {printers.length} device(s)
            </span>
          )}
        </div>

        {printers.length === 0 ? (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-8 text-center">
            <div className="w-12 h-12 bg-slate-200 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Printer className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-600 font-medium mb-1">No printers saved</p>
            <p className="text-sm text-slate-400">
              Click Auto Detect or add one manually
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {printers.map((printer) => {
              const online = onlineMap[printer.id];
              return (
                <div
                  key={printer.id}
                  className={`group flex items-center justify-between p-4 rounded-2xl border-2 transition-all ${
                    selectedPrinter === printer.id
                      ? "bg-primary/5 border-primary/30"
                      : "bg-white border-slate-100 hover:border-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`relative w-12 h-12 rounded-xl flex items-center justify-center ${
                        selectedPrinter === printer.id
                          ? "bg-primary/10 text-primary"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {getTypeIcon(printer.type)}
                      {selectedPrinter === printer.id && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-slate-900">
                          {printer.name}
                        </p>
                        {selectedPrinter === printer.id && (
                          <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full font-medium">
                            Default
                          </span>
                        )}
                        {online !== undefined && (
                          <span
                            className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                              online
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-200 text-slate-600"
                            }`}
                          >
                            {online ? "Online" : "Offline"}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-500 uppercase font-medium">
                          {printer.type}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-400">
                          {printer.address}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-wrap justify-end">
                    <button
                      onClick={() => testPrinterConnection(printer.id)}
                      className="px-3 py-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors"
                    >
                      Test
                    </button>
                    <button
                      onClick={() => printTestOn(printer.id)}
                      className="px-3 py-1.5 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors"
                      disabled={loading}
                    >
                      Print
                    </button>
                    {selectedPrinter !== printer.id && (
                      <button
                        onClick={() => setDefaultPrinter(printer.id)}
                        className="px-3 py-1.5 text-xs bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg transition-colors"
                      >
                        Default
                      </button>
                    )}
                    <button
                      onClick={() => removePrinter(printer.id)}
                      className="px-2 py-1.5 text-xs text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Manual popup removed */}
    </div>
  );
}
