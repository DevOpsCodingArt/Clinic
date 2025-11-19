'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};

// Counter to ensure unique IDs
let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration) => {
    // Set default duration based on type if not provided
    if (duration === undefined) {
      if (type === 'error') {
        duration = 6000; // Errors stay longer (6 seconds)
      } else if (type === 'warning') {
        duration = 5000; // Warnings stay a bit longer (5 seconds)
      } else {
        duration = 4000; // Success and info (4 seconds)
      }
    }

    // Use a combination of timestamp and counter for guaranteed uniqueness
    const id = `${Date.now()}-${++toastIdCounter}`;
    setToasts((prev) => [...prev, { id, message, type, duration }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const success = useCallback((message, duration) => addToast(message, 'success', duration), [addToast]);
  const error = useCallback((message, duration) => addToast(message, 'error', duration), [addToast]);
  const warning = useCallback((message, duration) => addToast(message, 'warning', duration), [addToast]);
  const info = useCallback((message, duration) => addToast(message, 'info', duration), [addToast]);

  return (
    <ToastContext.Provider value={{ success, error, warning, info }}>
      {children}
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </ToastContext.Provider>
  );
}

function ToastContainer({ toasts, removeToast }) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] space-y-2 max-w-md">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onClose={() => removeToast(toast.id)} />
      ))}
    </div>
  );
}

function Toast({ toast, onClose }) {
  const { type, message } = toast;

  const getStyles = () => {
    switch (type) {
      case 'success':
        return {
          bg: 'bg-gradient-to-r from-secondary to-secondary',
          icon: <CheckCircle className="w-5 h-5" />,
        };
      case 'error':
        return {
          bg: 'bg-gradient-to-r from-red-500 to-red-600',
          icon: <XCircle className="w-5 h-5" />,
        };
      case 'warning':
        return {
          bg: 'bg-gradient-to-r from-accent to-accent',
          icon: <AlertCircle className="w-5 h-5" />,
        };
      case 'info':
        return {
          bg: 'bg-gradient-to-r from-primary to-secondary',
          icon: <Info className="w-5 h-5" />,
        };
      default:
        return {
          bg: 'bg-gradient-to-r from-slate-500 to-slate-600',
          icon: <Info className="w-5 h-5" />,
        };
    }
  };

  // Truncate message if too long
  const truncateMessage = (msg, maxLength = 200) => {
    if (!msg) return '';
    if (typeof msg !== 'string') msg = String(msg);
    if (msg.length <= maxLength) return msg;
    return msg.substring(0, maxLength) + '...';
  };

  const styles = getStyles();
  const displayMessage = truncateMessage(message);

  return (
    <div
      className={`${styles.bg} text-white rounded-lg shadow-2xl p-4 flex items-start gap-3 min-w-[320px] max-w-md animate-slide-in-right`}
      role="alert"
    >
      <div className="flex-shrink-0 mt-0.5">{styles.icon}</div>
      <div className="flex-1 text-sm font-medium leading-relaxed break-words">{displayMessage}</div>
      <button
        onClick={onClose}
        className="flex-shrink-0 ml-2 hover:bg-white/20 rounded-lg p-1 transition-colors"
        aria-label="Close"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

// Add animation styles to global CSS or tailwind config
// For now, using inline style tag
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes slide-in-right {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    .animate-slide-in-right {
      animation: slide-in-right 0.3s ease-out;
    }
  `;
  if (!document.querySelector('style[data-toast-styles]')) {
    style.setAttribute('data-toast-styles', 'true');
    document.head.appendChild(style);
  }
}
