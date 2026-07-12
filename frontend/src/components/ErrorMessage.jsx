import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * ErrorMessage — Displays a formatted error alert with an optional retry button.
 *
 * Props:
 *  - message (string)       — Error text to show
 *  - onRetry (function)     — If provided, a "Retry" button is rendered
 *  - compact (boolean)      — Smaller version for inline use (default: false)
 *
 * Usage:
 *   <ErrorMessage
 *     message="Could not load vehicle data."
 *     onRetry={fetchVehicles}
 *   />
 */
const ErrorMessage = ({ message, onRetry, compact = false }) => {
  if (!message) return null;

  if (compact) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-400 font-medium">
        <AlertCircle size={14} className="shrink-0" />
        <span>{message}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            className="ml-auto flex items-center gap-1 text-rose-400 hover:text-rose-300 transition-colors font-semibold"
          >
            <RefreshCw size={12} />
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center gap-3">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
        <AlertCircle size={24} />
      </div>
      <div>
        <p className="text-sm font-semibold text-dark-text">Something went wrong</p>
        <p className="text-xs text-dark-muted mt-1 max-w-xs">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-dark-accent hover:bg-dark-border text-dark-text transition-colors"
        >
          <RefreshCw size={13} />
          Try Again
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
