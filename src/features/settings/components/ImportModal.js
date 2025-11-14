'use client';

import { X, Upload, FileJson, FileSpreadsheet, CheckCircle, AlertTriangle } from 'lucide-react';

export default function ImportModal({ isOpen, onClose, previewData, onConfirm, loading }) {
  if (!isOpen || !previewData) return null;

  const dataTypes = Object.keys(previewData.data || {}).filter(
    key => Array.isArray(previewData.data[key]) && previewData.data[key].length > 0
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-4 rounded-t-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Upload className="w-6 h-6" />
            <h2 className="text-xl font-bold">Import Data Preview</h2>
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
          {/* File Info */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <FileJson className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-slate-900">File Information</h3>
                <div className="mt-2 space-y-1 text-sm">
                  <p className="text-slate-700">
                    <span className="font-medium">Created:</span>{' '}
                    {new Date(previewData.created_at || previewData.exported_at).toLocaleString()}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-medium">Version:</span> {previewData.version || 'N/A'}
                  </p>
                  {previewData.clinic_name && (
                    <p className="text-slate-700">
                      <span className="font-medium">Clinic:</span> {previewData.clinic_name}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Data Summary */}
          <div>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Data to be Imported
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {dataTypes.map((type) => {
                const count = previewData.data[type]?.length || 0;
                const icons = {
                  patients: '👤',
                  doctors: '👨‍⚕️',
                  staff: '👥',
                  appointments: '📅',
                  services: '🔧',
                  invoices: '💰',
                };

                return (
                  <div
                    key={type}
                    className="bg-gradient-to-br from-slate-50 to-slate-100 border border-slate-200 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{icons[type] || '📄'}</span>
                      <span className="font-medium text-slate-900 capitalize">
                        {type}
                      </span>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">{count}</div>
                    <div className="text-xs text-slate-600 mt-1">
                      {count === 1 ? 'record' : 'records'}
                    </div>
                  </div>
                );
              })}
            </div>

            {dataTypes.length === 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-900">No Data Found</p>
                  <p className="text-sm text-yellow-700 mt-1">
                    The selected file doesn't contain any data to import.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Warning */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-orange-900">Important Note</h4>
                <p className="text-sm text-orange-700 mt-1">
                  Importing data will add new records to your database. Existing records will not be affected.
                  Make sure to create a backup before importing if needed.
                </p>
              </div>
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
            onClick={onConfirm}
            disabled={loading || dataTypes.length === 0}
            className="px-6 py-2.5 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Importing...</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span>Confirm Import</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
