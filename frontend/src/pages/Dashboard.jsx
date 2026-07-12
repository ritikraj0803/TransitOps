import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Truck, 
  Users, 
  Route, 
  Wrench, 
  CheckCircle, 
  Clock, 
  Percent,
  RefreshCw
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const Dashboard = () => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [trips, setTrips] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('All');
  
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [vRes, dRes, tRes, aRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/drivers'),
        api.get('/trips'),
        api.get('/reports/analytics').catch(() => null) // bypass if reports fails or restricted
      ]);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
      setTrips(tRes.data);
      if (aRes) setAnalytics(aRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Filter logic
  const filteredVehicles = vehicleTypeFilter === 'All' 
    ? vehicles 
    : vehicles.filter(v => v.type.toLowerCase() === vehicleTypeFilter.toLowerCase());

  // Recompute KPIs based on filtered vehicles if needed, or overall
  const activeVehicles = filteredVehicles.filter(v => v.status !== 'Retired').length;
  const availableVehicles = filteredVehicles.filter(v => v.status === 'Available').length;
  const inShopVehicles = filteredVehicles.filter(v => v.status === 'In Shop').length;
  const onTripVehicles = filteredVehicles.filter(v => v.status === 'On Trip').length;

  const totalFiltered = filteredVehicles.length;
  const utilizationRate = activeVehicles > 0 
    ? Math.round((onTripVehicles / activeVehicles) * 100) 
    : 0;

  // Trips metrics
  const activeTrips = trips.filter(t => t.status === 'Dispatched').length;
  const pendingTrips = trips.filter(t => t.status === 'Draft').length;
  const completedTripsCount = trips.filter(t => t.status === 'Completed').length;

  // Drivers metrics
  const driversOnDuty = drivers.filter(d => d.status === 'Available' || d.status === 'On Trip').length;

  // Charts data
  const pieData = [
    { name: 'Available', value: availableVehicles, color: '#10B981' },
    { name: 'On Trip', value: onTripVehicles, color: '#3B82F6' },
    { name: 'In Shop', value: inShopVehicles, color: '#F59E0B' },
    { name: 'Retired', value: filteredVehicles.filter(v => v.status === 'Retired').length, color: '#EF4444' }
  ].filter(item => item.value > 0);

  // Bar chart: Completed trips revenue vs distance
  const barData = trips
    .filter(t => t.status === 'Completed')
    .slice(0, 5)
    .map(t => ({
      route: `${t.source.split(',')[0]} → ${t.destination.split(',')[0]}`,
      revenue: t.revenue,
      distance: t.planned_distance
    }));

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
          <p className="text-sm font-medium text-dark-muted">Loading Operations Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Dashboard Top bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Operations Dashboard</h1>
          <p className="text-sm text-dark-muted mt-1">Real-time status of your transport fleet and drivers.</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="rounded-lg border border-dark-border bg-dark-card px-4 py-2 text-sm text-dark-text outline-none focus:border-brand-primary"
          >
            <option value="All">All Vehicle Types</option>
            <option value="Semi Truck">Semi Truck</option>
            <option value="Van">Van</option>
            <option value="Box Truck">Box Truck</option>
            <option value="Flatbed">Flatbed</option>
            <option value="Trailer">Trailer</option>
          </select>
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-lg border border-dark-border bg-dark-card hover:bg-dark-accent text-dark-text transition-colors"
            title="Refresh Operations Grid"
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {/* KPI: Active */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Active Fleet</span>
            <Truck size={16} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-dark-text">{activeVehicles}</h3>
            <p className="text-[10px] text-dark-muted mt-1">Excl. retired ({totalFiltered - activeVehicles})</p>
          </div>
        </div>

        {/* KPI: Available */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Available</span>
            <CheckCircle size={16} className="text-brand-success" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-brand-success">{availableVehicles}</h3>
            <p className="text-[10px] text-dark-muted mt-1">Ready for dispatch</p>
          </div>
        </div>

        {/* KPI: In Shop */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">In Shop</span>
            <Wrench size={16} className="text-brand-warning" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-brand-warning">{inShopVehicles}</h3>
            <p className="text-[10px] text-dark-muted mt-1">Under maintenance</p>
          </div>
        </div>

        {/* KPI: Active Trips */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Active Trips</span>
            <Route size={16} className="text-brand-primary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-dark-text">{activeTrips}</h3>
            <p className="text-[10px] text-dark-muted mt-1">On trip route</p>
          </div>
        </div>

        {/* KPI: Pending Trips */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Pending Trips</span>
            <Clock size={16} className="text-brand-secondary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-dark-text">{pendingTrips}</h3>
            <p className="text-[10px] text-dark-muted mt-1">Draft or scheduled</p>
          </div>
        </div>

        {/* KPI: Drivers On Duty */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Drivers Duty</span>
            <Users size={16} className="text-brand-success" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-dark-text">{driversOnDuty}</h3>
            <p className="text-[10px] text-dark-muted mt-1">Ready or driving</p>
          </div>
        </div>

        {/* KPI: Utilization */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-4 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between text-dark-muted">
            <span className="text-xs font-semibold tracking-wide uppercase">Utilization</span>
            <Percent size={16} className="text-brand-secondary" />
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-bold text-brand-secondary">{utilizationRate}%</h3>
            <p className="text-[10px] text-dark-muted mt-1">Active / total active</p>
          </div>
        </div>
      </div>

      {/* Grid Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pie chart */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-6 lg:col-span-1">
          <h2 className="text-sm font-semibold text-dark-text tracking-wide uppercase mb-4">Fleet Status Allocation</h2>
          <div className="h-[250px] flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161B26', borderColor: '#242B3D', borderRadius: '8px', color: '#F3F4F6' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    iconSize={8}
                    formatter={(value) => <span className="text-xs text-dark-muted">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-xs text-dark-muted">No vehicle data matches your filter.</p>
            )}
          </div>
        </div>

        {/* Bar chart */}
        <div className="rounded-xl border border-dark-border bg-dark-card p-6 lg:col-span-2">
          <h2 className="text-sm font-semibold text-dark-text tracking-wide uppercase mb-4">Completed Deliveries Metrics (Top 5)</h2>
          <div className="h-[250px]">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#242B3D" />
                  <XAxis dataKey="route" stroke="#9CA3AF" fontSize={10} tickLine={false} />
                  <YAxis yAxisId="left" stroke="#3B82F6" fontSize={10} tickLine={false} label={{ value: 'Revenue ($)', angle: -90, position: 'insideLeft', style: { fill: '#3B82F6', fontSize: 10 } }} />
                  <YAxis yAxisId="right" orientation="right" stroke="#8B5CF6" fontSize={10} tickLine={false} label={{ value: 'Distance (km)', angle: 90, position: 'insideRight', style: { fill: '#8B5CF6', fontSize: 10 } }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#161B26', borderColor: '#242B3D', borderRadius: '8px', color: '#F3F4F6' }}
                  />
                  <Bar yAxisId="left" dataKey="revenue" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={25} />
                  <Bar yAxisId="right" dataKey="distance" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={25} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-xs text-dark-muted">No completed trips found. Dispatched trips must be completed first.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
export { Dashboard };
