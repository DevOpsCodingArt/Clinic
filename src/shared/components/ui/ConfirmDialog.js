'use client';

import Modal from './Modal';
import { AlertTriangle, Info, CheckCircle, XCircle } from 'lucide-react';

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // warning, danger, info, success
  loading = false
}) {
  const handleConfirm = () => {
    onConfirm();
  };

  const getTypeStyles = () => {
    switch (type) {
      case 'danger':
        return {
          icon: <XCircle className="w-6 h-6" />,
          iconBg: 'bg-gradient-to-br from-red-500 to-red-600',
          buttonBg: 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800',
          borderColor: 'border-red-200',
          bgColor: 'bg-red-50'
        };
      case 'warning':
        return {
          icon: <AlertTriangle className="w-6 h-6" />,
          iconBg: 'bg-gradient-to-br from-yellow-500 to-orange-600',
          buttonBg: 'bg-gradient-to-r from-yellow-600 to-orange-700 hover:from-yellow-700 hover:to-orange-800',
          borderColor: 'border-yellow-200',
          bgColor: 'bg-yellow-50'
        };
      case 'success':
        return {
          icon: <CheckCircle className="w-6 h-6" />,
          iconBg: 'bg-gradient-to-br from-green-500 to-emerald-600',
          buttonBg: 'bg-gradient-to-r from-green-600 to-emerald-700 hover:from-green-700 hover:to-emerald-800',
          borderColor: 'border-green-200',
          bgColor: 'bg-green-50'
        };
      case 'info':
      default:
        return {
          icon: <Info className="w-6 h-6" />,
          iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-600',
          buttonBg: 'bg-gradient-to-r from-blue-600 to-cyan-700 hover:from-blue-700 hover:to-cyan-800',
          borderColor: 'border-blue-200',
          bgColor: 'bg-blue-50'
        };
    }
  };

  const styles = getTypeStyles();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title=""
      size="sm"
      closeOnBackdropClick={!loading}
    >
      <div className="text-center">
        {/* Icon */}
        <div className="mx-auto w-16 h-16 mb-4">
          <div className={`w-full h-full ${styles.iconBg} rounded-full flex items-center justify-center text-white shadow-lg`}>
            {styles.icon}
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-slate-900 mb-3">
          {title}
        </h3>

        {/* Message */}
        <div className={`${styles.bgColor} border ${styles.borderColor} rounded-lg p-4 mb-6`}>
          {typeof message === 'string' ? (
            <p className="text-slate-700 text-sm leading-relaxed">
              {message}
            </p>
          ) : (
            <div className="text-slate-700 text-sm leading-relaxed">
              {message}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2.5 border-2 border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 ${styles.buttonBg} text-white rounded-lg transition-all shadow-md hover:shadow-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Processing...</span>
              </div>
            ) : (
              confirmText
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
