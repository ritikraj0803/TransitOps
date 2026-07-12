import React from 'react';
import { ChevronUp, ChevronDown } from 'lucide-react';

/**
 * DataTable — A reusable, sortable data table component.
 *
 * Props:
 *  - columns (array)         — Column definitions: [{ key, label, align?, render?, sortable? }]
 *  - data (array)            — Row data array
 *  - keyField (string)       — Field to use as React key (default: 'id')
 *  - loading (boolean)       — Show skeleton rows
 *  - emptyState (ReactNode)  — Content shown when data is empty
 *  - onRowClick (function)   — Optional click handler per row
 *  - sortKey (string)        — Currently sorted column key
 *  - sortDir ('asc'|'desc')  — Sort direction
 *  - onSort (function)       — Called with (key) when header is clicked
 *
 * Column definition:
 *  {
 *    key: 'registration_number',    // field name in data object
 *    label: 'Reg Number',           // header label
 *    align: 'left' | 'right',       // default: 'left'
 *    sortable: true,                // default: false
 *    render: (value, row) => JSX,   // optional custom cell renderer
 *  }
 *
 * Usage:
 *   <DataTable
 *     columns={[
 *       { key: 'registration_number', label: 'Reg Number', sortable: true },
 *       { key: 'model', label: 'Model' },
 *       { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v} /> },
 *     ]}
 *     data={vehicles}
 *     loading={loadingVehicles}
 *     emptyState={<EmptyState title="No vehicles" />}
 *   />
 */
const DataTable = ({
  columns = [],
  data = [],
  keyField = 'id',
  loading = false,
  emptyState = null,
  onRowClick,
  sortKey,
  sortDir = 'asc',
  onSort,
}) => {
  const alignClass = (align) =>
    align === 'right' ? 'text-right' : 'text-left';

  const renderSortIcon = (col) => {
    if (!col.sortable) return null;
    if (sortKey !== col.key) {
      return <span className="opacity-30 ml-1">↕</span>;
    }
    return sortDir === 'asc'
      ? <ChevronUp size={13} className="inline ml-1" />
      : <ChevronDown size={13} className="inline ml-1" />;
  };

  const skeletonRows = Array.from({ length: 5 }, (_, i) => i);

  return (
    <div className="overflow-hidden rounded-xl border border-dark-border bg-dark-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          {/* ── Header ──────────────────────────────────────────────── */}
          <thead>
            <tr className="border-b border-dark-border bg-dark-bg/40 text-xs font-semibold text-dark-muted uppercase tracking-wider">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-6 py-4 ${alignClass(col.align)} ${
                    col.sortable
                      ? 'cursor-pointer select-none hover:text-dark-text transition-colors'
                      : ''
                  }`}
                  onClick={col.sortable && onSort ? () => onSort(col.key) : undefined}
                >
                  {col.label}
                  {renderSortIcon(col)}
                </th>
              ))}
            </tr>
          </thead>

          {/* ── Body ────────────────────────────────────────────────── */}
          <tbody className="divide-y divide-dark-border/40 text-sm">
            {loading ? (
              skeletonRows.map((i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-6 py-4">
                      <div className="h-3.5 rounded bg-dark-accent animate-pulse w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  {emptyState || (
                    <div className="px-6 py-8 text-center text-sm text-dark-muted">
                      No data available.
                    </div>
                  )}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={row[keyField]}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`transition-colors ${
                    onRowClick ? 'cursor-pointer' : ''
                  } hover:bg-dark-accent/15`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-6 py-4 ${alignClass(col.align)}`}
                    >
                      {col.render
                        ? col.render(row[col.key], row)
                        : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
