import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Download, BarChart2, TrendingUp, AlertTriangle } from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

const Reports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/analytics');
      setData(res.data);
    } catch (err) {
      console.error('Error fetching reports:', err);
      setError('Could not retrieve analytics reporting data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    if (!data || !data.vehicles || data.vehicles.length === 0) {
      alert('No data available to export.');
      return;
    }

    const headers = [
      'Registration Number',
      'Vehicle Model',
      'Vehicle Type',
      'Acquisition Cost ($)',
      'Total Fuel Liters (L)',
      'Total Fuel Cost ($)',
      'Maintenance Cost ($)',
      'Other Expenses ($)',
      'Total Operational Cost ($)',
      'Total Dispatched Distance (km)',
      'Total Revenue ($)',
      'Fuel Efficiency (km/L)',
      'ROI (%)'
    ];

    const rows = data.vehicles.map(v => [
      v.registration_number,
      v.model,
      v.type,
      v.acquisition_cost,
      v.fuel_liters,
      v.fuel_cost,
      v.maintenance_cost,
      v.other_expenses_cost,
      v.total_operational_cost,
      v.total_distance,
      v.total_revenue,
      v.fuel_efficiency_km_l,
      v.roi_percentage
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(val => `"${val}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TransitOps_Fleet_Report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
      </div>
    );
  }

  const { overall, vehicles } = data || {};

  // Recharts chart data: Operational Cost vs Revenue per Vehicle
  const chartData = vehicles?.map(v => ({
    name: v.registration_number,
    cost: v.total_operational_cost,
    revenue: v.total_revenue
  })) || [];

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Reports & ROI Analytics</h1>
          <p className="text-sm text-dark-muted mt-1">Review fuel efficiency, fleet operational cost margins, and vehicle ROI rates.</p>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
        >
          <Download size={16} />
          <span>Export CSV Summary</span>
        </button>
      </div>

      {/* Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">Total Fleet Revenue</span>
          <h2 className="text-2xl font-bold text-brand-success mt-2">${overall?.total_revenue.toLocaleString()}</h2>
          <span className="text-[10px] text-dark-muted mt-1 block">From all completed deliveries</span>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">Fleet Fuel Expenses</span>
          <h2 className="text-2xl font-bold text-dark-text mt-2">${overall?.total_fuel_cost.toLocaleString()}</h2>
          <span className="text-[10px] text-dark-muted mt-1 block">Total gasoline/diesel purchases</span>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">Total Maintenance Cost</span>
          <h2 className="text-2xl font-bold text-brand-danger mt-2">${overall?.total_maintenance_cost.toLocaleString()}</h2>
          <span className="text-[10px] text-dark-muted mt-1 block">Repairs + routine servicing</span>
        </div>
        <div className="rounded-xl border border-dark-border bg-dark-card p-5">
          <span className="text-xs font-semibold text-dark-muted uppercase tracking-wider block">Active Fleet Utilization</span>
          <h2 className="text-2xl font-bold text-brand-primary mt-2">{overall?.utilization_rate}%</h2>
          <span className="text-[10px] text-dark-muted mt-1 block">{overall?.on_trip_count} of {overall?.active_total_count} vehicles on road</span>
        </div>
      </div>

      {/* Recharts chart */}
      <div className="rounded-xl border border-dark-border bg-dark-card p-6">
        <h2 className="text-sm font-semibold text-dark-text tracking-wide uppercase mb-6 flex items-center gap-2">
          <BarChart2 size={16} className="text-brand-primary" /> Cost vs. Revenue per Vehicle
        </h2>
        <div className="h-[280px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#242B3D" />
                <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#161B26', borderColor: '#242B3D', borderRadius: '8px', color: '#F3F4F6' }} />
                <Legend iconSize={8} formatter={(value) => <span className="text-xs text-dark-muted capitalize">{value}</span>} />
                <Bar dataKey="revenue" name="Revenue ($)" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="cost" name="Operational Cost ($)" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center">
              <span className="text-xs text-dark-muted">No vehicle logs found.</span>
            </div>
          )}
        </div>
      </div>

      {/* Vehicles ROI Table */}
      <div className="rounded-xl border border-dark-border bg-dark-card shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-dark-border bg-dark-bg/20 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-dark-text tracking-wide uppercase">Vehicle ROI & Efficiency Metrics</h2>
          <span className="text-[10px] text-dark-muted font-medium">ROI = (Revenue - (Maint. + Fuel + Exp.)) / Acquisition Cost</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-dark-border bg-dark-bg/40 text-xs font-semibold text-dark-muted uppercase tracking-wider">
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4 text-right">Fuel Efficiency</th>
                <th className="px-6 py-4 text-right">Fuel Cost</th>
                <th className="px-6 py-4 text-right">Maintenance Cost</th>
                <th className="px-6 py-4 text-right">Other Expenses</th>
                <th className="px-6 py-4 text-right">Total Op. Cost</th>
                <th className="px-6 py-4 text-right">Acquisition</th>
                <th className="px-6 py-4 text-right">Revenue Generated</th>
                <th className="px-6 py-4 text-right">ROI (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40 text-sm">
              {vehicles?.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-8 text-center text-dark-muted">
                    No operational metrics computed yet.
                  </td>
                </tr>
              ) : (
                vehicles?.map((v) => {
                  const positiveRoi = v.roi_percentage >= 0;
                  
                  return (
                    <tr key={v.id} className="hover:bg-dark-accent/15 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-brand-primary font-mono">{v.registration_number}</span>
                          <span className="text-xs text-dark-muted truncate max-w-[120px]">{v.model}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-medium text-dark-text">
                        {v.fuel_efficiency_km_l > 0 ? `${v.fuel_efficiency_km_l} km/L` : '-'}
                      </td>
                      <td className="px-6 py-4 text-right text-dark-muted font-mono">${v.fuel_cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-dark-muted font-mono">${v.maintenance_cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-dark-muted font-mono">${v.other_expenses_cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-brand-danger font-semibold font-mono">${v.total_operational_cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-dark-muted font-mono">${v.acquisition_cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-brand-success font-semibold font-mono">${v.total_revenue.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5 font-bold">
                          {positiveRoi ? (
                            <TrendingUp size={14} className="text-brand-success" />
                          ) : (
                            <AlertTriangle size={14} className="text-brand-warning" />
                          )}
                          <span className={positiveRoi ? 'text-brand-success' : 'text-brand-warning'}>
                            {v.roi_percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
export { Reports };
