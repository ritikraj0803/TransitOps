import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

/**
 * ConfirmModal — A modal dialog that asks the user to confirm a destructive action.
 *
 * Props:
 *  - isOpen (boolean)        — Controls modal visibility
 *  - title (string)          — Modal heading
 *  - message (string)        — Body text explaining what will happen
 *  - confirmLabel (string)   — Label for the confirm button (default: "Confirm")
 *  - cancelLabel (string)    — Label for the cancel button (default: "Cancel")
 *  - onConfirm (function)    — Called when user clicks confirm
 *  - onCancel (function)     — Called when user clicks cancel or the backdrop
 *  - danger (boolean)        — If true, the confirm button is red (default: true)
 *  - loading (boolean)       — If true, the confirm button shows a spinner
 *
 * Usage:
 *   <ConfirmModal
 *     isOpen={showDeleteModal}
 *     title="Delete Vehicle"
 *     message="Are you sure you want to delete V-10? This action cannot be undone."
 *     onConfirm={handleDelete}
 *     onCancel={() => setShowDeleteModal(false)}
 *   />
 */
const ConfirmModal = ({
  isOpen,
  title = 'Are you sure?',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  danger = true,
  loading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${danger ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'}`}>
              <AlertTriangle size={16} />
            </div>
            <h2 className="font-bold text-base text-dark-text">{title}</h2>
          </div>
          <button
            onClick={onCancel}
            className="text-dark-muted hover:text-dark-text transition-colors"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        {message && (
          <div className="px-6 py-5">
            <p className="text-sm text-dark-muted leading-relaxed">{message}</p>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-dark-border bg-dark-bg/20">
          <button
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-semibold text-dark-muted bg-dark-accent hover:text-dark-text hover:bg-dark-border transition-colors disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors disabled:opacity-50 flex items-center gap-2 ${
              danger
                ? 'bg-rose-600 hover:bg-rose-500'
                : 'bg-brand-primary hover:bg-blue-600'
            }`}
          >
            {loading && (
              <span className="h-3.5 w-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
