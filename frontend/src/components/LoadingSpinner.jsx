import React from 'react';
import { Loader2 } from 'lucide-react';

/**
 * LoadingSpinner — Full-page or inline spinner component.
 *
 * Props:
 *  - fullPage (boolean) — Centers the spinner in the full viewport height (default: false)
 *  - message  (string)  — Optional loading message below the spinner
 *  - size     (number)  — Spinner size in px (default: 32)
 *
 * Usage:
 *   // Full page:
 *   <LoadingSpinner fullPage message="Loading fleet data..." />
 *
 *   // Inline (inside a table cell, card, etc.):
 *   <LoadingSpinner size={20} />
 */
const LoadingSpinner = ({ fullPage = false, message = '', size = 32 }) => {
  const spinner = (
    <div className="flex flex-col items-center gap-3">
      <Loader2
        size={size}
        className="animate-spin text-brand-primary"
        strokeWidth={2}
      />
      {message && (
        <p className="text-sm font-medium text-dark-muted animate-pulse">{message}</p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-dark-bg">
        {spinner}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      {spinner}
    </div>
  );
};

export default LoadingSpinner;
