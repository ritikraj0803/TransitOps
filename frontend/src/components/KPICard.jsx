import React from 'react';

/**
 * KPICard — Reusable metric card for the Dashboard and any summary section.
 *
 * Props:
 *  - title (string)          — Metric label shown above the number
 *  - value (string|number)   — Primary metric value
 *  - subtitle (string)       — Optional small text below the value
 *  - icon (React element)    — Lucide icon component
 *  - color (string)          — Tailwind color token key: 'blue'|'green'|'amber'|'red'|'purple'|'cyan'
 *  - trend (object|null)     — { value: number, label: string } for trend indicator
 *  - loading (boolean)       — Show skeleton loader
 *
 * Usage:
 *   <KPICard
 *     title="Active Vehicles"
 *     value={4}
 *     subtitle="of 5 total"
 *     icon={<Truck size={20} />}
 *     color="blue"
 *   />
 */

const COLOR_MAP = {
  blue:   { bg: 'bg-blue-500/10',   text: 'text-blue-400',   border: 'border-blue-500/20',   icon: 'text-blue-400'   },
  green:  { bg: 'bg-emerald-500/10',text: 'text-emerald-400',border: 'border-emerald-500/20',icon: 'text-emerald-400'},
  amber:  { bg: 'bg-amber-500/10',  text: 'text-amber-400',  border: 'border-amber-500/20',  icon: 'text-amber-400'  },
  red:    { bg: 'bg-rose-500/10',   text: 'text-rose-400',   border: 'border-rose-500/20',   icon: 'text-rose-400'   },
  purple: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20', icon: 'text-violet-400' },
  cyan:   { bg: 'bg-cyan-500/10',   text: 'text-cyan-400',   border: 'border-cyan-500/20',   icon: 'text-cyan-400'   },
};

const KPICard = ({
  title,
  value,
  subtitle,
  icon,
  color = 'blue',
  trend = null,
  loading = false,
}) => {
  const c = COLOR_MAP[color] || COLOR_MAP.blue;

  if (loading) {
    return (
      <div className="rounded-xl border border-dark-border bg-dark-card p-5 animate-pulse">
        <div className="flex items-center justify-between mb-3">
          <div className="h-3 w-24 rounded bg-dark-accent" />
          <div className="h-8 w-8 rounded-lg bg-dark-accent" />
        </div>
        <div className="h-8 w-16 rounded bg-dark-accent mt-2" />
        <div className="h-2.5 w-32 rounded bg-dark-accent mt-2" />
      </div>
    );
  }

  return (
    <div className={`rounded-xl border ${c.border} bg-dark-card p-5 transition-all hover:border-opacity-60`}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-dark-muted">
          {title}
        </span>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${c.bg} ${c.icon}`}>
          {icon}
        </div>
      </div>

      {/* Primary value */}
      <p className={`text-3xl font-bold tracking-tight ${c.text}`}>
        {value !== null && value !== undefined ? value : '—'}
      </p>

      {/* Subtitle */}
      {subtitle && (
        <p className="mt-1 text-xs text-dark-muted">{subtitle}</p>
      )}

      {/* Optional trend */}
      {trend && (
        <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${trend.value >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
          <span>{trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%</span>
          <span className="text-dark-muted font-normal">{trend.label}</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
