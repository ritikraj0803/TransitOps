import React from 'react';
import { InboxIcon } from 'lucide-react';

/**
 * EmptyState — Shown inside tables/lists when there is no data to display.
 *
 * Props:
 *  - title (string)          — Primary heading
 *  - message (string)        — Supporting description
 *  - icon (React element)    — Optional icon override (defaults to InboxIcon)
 *  - action (React element)  — Optional CTA button/link element
 *
 * Usage:
 *   <EmptyState
 *     title="No vehicles registered"
 *     message="Click 'Register Vehicle' to add your first vehicle to the fleet."
 *     action={<button onClick={open}>Register Vehicle</button>}
 *   />
 */
const EmptyState = ({ title, message, icon, action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-dark-accent text-dark-muted mb-4">
        {icon || <InboxIcon size={28} />}
      </div>
      <h3 className="text-base font-semibold text-dark-text mb-1">{title || 'Nothing here yet'}</h3>
      {message && (
        <p className="text-sm text-dark-muted max-w-sm">{message}</p>
      )}
      {action && (
        <div className="mt-5">{action}</div>
      )}
    </div>
  );
};

export default EmptyState;
