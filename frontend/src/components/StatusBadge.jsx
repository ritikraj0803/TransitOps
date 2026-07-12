import React from 'react';

/**
 * StatusBadge — Reusable pill badge for entity status fields.
 *
 * Supported entity types and their status values:
 *  - vehicle:  Available | On Trip | In Shop | Retired
 *  - driver:   Available | On Trip | Off Duty | Suspended
 *  - trip:     Draft | Dispatched | Completed | Cancelled
 *  - maintenance: Active | Closed
 *  - expense:  Fuel | Tolls | Permits | Insurance | Other
 *
 * Usage:
 *   <StatusBadge status="Available" entity="vehicle" />
 *   <StatusBadge status="Dispatched" entity="trip" />
 */

const PALETTE = {
  // Vehicle statuses
  Available:  'bg-emerald-500/15 text-emerald-400  border-emerald-500/20',
  'On Trip':  'bg-blue-500/15   text-blue-400     border-blue-500/20',
  'In Shop':  'bg-amber-500/15  text-amber-400    border-amber-500/20',
  Retired:    'bg-rose-500/15   text-rose-400     border-rose-500/20',

  // Driver-specific additions
  'Off Duty': 'bg-slate-500/15  text-slate-400    border-slate-500/20',
  Suspended:  'bg-rose-500/15   text-rose-400     border-rose-500/20',

  // Trip statuses
  Draft:      'bg-slate-500/15  text-slate-400    border-slate-500/20',
  Dispatched: 'bg-blue-500/15   text-blue-400     border-blue-500/20',
  Completed:  'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
  Cancelled:  'bg-rose-500/15   text-rose-400     border-rose-500/20',

  // Maintenance statuses
  Active:     'bg-amber-500/15  text-amber-400    border-amber-500/20',
  Closed:     'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',

  // Expense categories
  Fuel:       'bg-cyan-500/15   text-cyan-400     border-cyan-500/20',
  Tolls:      'bg-violet-500/15 text-violet-400   border-violet-500/20',
  Permits:    'bg-orange-500/15 text-orange-400   border-orange-500/20',
  Insurance:  'bg-indigo-500/15 text-indigo-400   border-indigo-500/20',
  Other:      'bg-slate-500/15  text-slate-400    border-slate-500/20',

  // Fallback
  default:    'bg-slate-500/15  text-slate-400    border-slate-500/20',
};

const StatusBadge = ({ status, className = '' }) => {
  const styles = PALETTE[status] || PALETTE.default;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles} ${className}`}
    >
      {status}
    </span>
  );
};

export default StatusBadge;
