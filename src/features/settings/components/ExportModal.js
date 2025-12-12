"use client";

import { useState } from "react";
import {
  X,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Check,
} from "lucide-react";

export default function ExportModal({ isOpen, onClose, onExport, loading }) {
  const [exportSelection, setExportSelection] = useState({
    patients: true,
    doctors: true,
    staff: true,
    appointments: true,
    services: true,
    invoices: true,
  });
  const [exportFormat, setExportFormat] = useState("json");

  if (!isOpen) return null;

  const dataTypes = [
    { key: "patients", label: "Patients", icon: "👤" },
    { key: "doctors", label: "Doctors", icon: "👨‍⚕️" },
    { key: "staff", label: "Staff", icon: "👥" },
    { key: "appointments", label: "Appointments", icon: "📅" },
    { key: "services", label: "Services", icon: "🔧" },
    { key: "invoices", label: "Invoices", icon: "💰" },
  ];

  const formats = [
    {
      key: "json",
      label: "JSON",
      icon: FileJson,
      description: "Structured data format",
    },
    {
      key: "excel",
      label: "Excel",
      icon: FileSpreadsheet,
      description: "Spreadsheet format",
    },
    {
      key: "pdf",
      label: "PDF",
      icon: FileText,
      description: "Printable document",
    },
  ];

  const handleExport = () => {
    onExport(exportSelection, exportFormat);
  };

  const toggleSelection = (key) => {
    setExportSelection((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectAll = () => {
    const allSelected = Object.values(exportSelection).every((v) => v);
    const newState = {};
    Object.keys(exportSelection).forEach((key) => {
      newState[key] = !allSelected;
    });
    setExportSelection(newState);
  };

  const selectedCount = Object.values(exportSelection).filter((v) => v).length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-primary to-secondary text-white px-6 py-4 rounded-t-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Download className="w-6 h-6" />
            <h2 className="text-xl font-bold">Export Data</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            disabled={loading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Select Data Types */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Select Data to Export
              </h3>
              <button
                onClick={selectAll}
                className="text-sm text-primary hover:text-primary-dark font-medium"
              >
                {Object.values(exportSelection).every((v) => v)
                  ? "Deselect All"
                  : "Select All"}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {dataTypes.map(({ key, label, icon }) => (
                <label
                  key={key}
                  className={`flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    exportSelection[key]
                      ? "border-primary bg-primary/5"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={exportSelection[key]}
                    onChange={() => toggleSelection(key)}
                    className="w-5 h-5 accent-primary rounded focus:ring-2 focus:ring-primary"
                  />
                  <span className="text-2xl">{icon}</span>
                  <span className="font-medium text-slate-900">{label}</span>
                  {exportSelection[key] && (
                    <Check className="w-5 h-5 text-primary ml-auto" />
                  )}
                </label>
              ))}
            </div>

            <p className="text-sm text-slate-600 mt-3">
              {selectedCount} {selectedCount === 1 ? "type" : "types"} selected
            </p>
          </div>

          {/* Select Format */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Export Format
            </h3>

            <div className="space-y-3">
              {formats.map(({ key, label, icon: Icon, description }) => (
                <label
                  key={key}
                  className={`flex items-center gap-4 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    exportFormat === key
                      ? "border-primary bg-primary/5"
                      : "border-slate-200 hover:border-slate-300 bg-white"
                  }`}
                >
                  <input
                    type="radio"
                    name="exportFormat"
                    value={key}
                    checked={exportFormat === key}
                    onChange={(e) => setExportFormat(e.target.value)}
                    className="w-5 h-5 text-primary focus:ring-2 focus:ring-primary"
                  />
                  <Icon className="w-6 h-6 text-slate-700" />
                  <div className="flex-1">
                    <div className="font-semibold text-slate-900">{label}</div>
                    <div className="text-sm text-slate-600">{description}</div>
                  </div>
                  {exportFormat === key && (
                    <Check className="w-5 h-5 text-primary" />
                  )}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-slate-50 px-6 py-4 rounded-b-xl flex items-center justify-between border-t border-slate-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-2.5 border-2 border-slate-300 text-slate-700 rounded-lg hover:bg-white transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={handleExport}
            disabled={loading || selectedCount === 0}
            className="px-6 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-lg hover:from-primary-dark hover:to-secondary-dark transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Export Data</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
