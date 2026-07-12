import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/**
 * Toast notification system for TransitOps.
 *
 * Exports:
 *  - ToastContainer  — Mount once at app root (inside Layout or App)
 *  - useToast        — Hook returning { showToast }
 *
 * Usage:
 *   // In App.jsx or Layout.jsx:
 *   <ToastContainer />
 *
 *   // In any page/component:
 *   const { showToast } = useToast();
 *   showToast('Vehicle registered successfully', 'success');
 *   showToast('Registration number already in use', 'error');
 *   showToast('Trip dispatched — vehicle is now On Trip', 'info');
 *   showToast('Maintenance cost exceeds budget', 'warning');
 */

// ── Global state (simple pub/sub, no Redux needed) ───────────────────────────
let _addToast = null;

export const useToast = () => {
  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    if (_addToast) {
      _addToast({ message, type, duration, id: Date.now() });
    }
  }, []);

  return { showToast };
};

// ── Individual Toast ─────────────────────────────────────────────────────────
const ICONS = {
  success: <CheckCircle size={16} className="text-emerald-400" />,
  error:   <XCircle    size={16} className="text-rose-400"    />,
  warning: <AlertTriangle size={16} className="text-amber-400" />,
  info:    <Info       size={16} className="text-blue-400"    />,
};

const BORDERS = {
  success: 'border-emerald-500/30',
  error:   'border-rose-500/30',
  warning: 'border-amber-500/30',
  info:    'border-blue-500/30',
};

const Toast = ({ toast, onRemove }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Animate in
    requestAnimationFrame(() => setVisible(true));

    // Auto-dismiss
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onRemove(toast.id), 300);
    }, toast.duration);

    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  return (
    <div
      className={`flex items-start gap-3 max-w-sm w-full rounded-xl border ${BORDERS[toast.type] || BORDERS.info} bg-dark-card/95 backdrop-blur-md shadow-xl px-4 py-3 transition-all duration-300 ${
        visible ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'
      }`}
    >
      <div className="mt-0.5 shrink-0">{ICONS[toast.type] || ICONS.info}</div>
      <p className="flex-1 text-sm text-dark-text leading-snug">{toast.message}</p>
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(() => onRemove(toast.id), 300);
        }}
        className="shrink-0 text-dark-muted hover:text-dark-text transition-colors mt-0.5"
        aria-label="Dismiss"
      >
        <X size={14} />
      </button>
    </div>
  );
};

// ── Container ────────────────────────────────────────────────────────────────
export const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    _addToast = (toast) => setToasts((prev) => [...prev, toast]);
    return () => { _addToast = null; };
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast toast={toast} onRemove={removeToast} />
        </div>
      ))}
    </div>
  );
};
