import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Check, Play, Ban, X, Route, ShieldAlert, AlertTriangle } from 'lucide-react';

const Trips = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  
  // Create Form States
  const [source, setSource] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [cargoWeight, setCargoWeight] = useState('');
  const [plannedDistance, setPlannedDistance] = useState('');
  const [revenue, setRevenue] = useState('');

  // Complete Form States
  const [activeTripForComplete, setActiveTripForComplete] = useState(null);
  const [finalOdometer, setFinalOdometer] = useState('');
  const [fuelConsumed, setFuelConsumed] = useState('');

  const canManage = user?.role === 'fleet_manager' || user?.role === 'driver';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [tRes, vRes, dRes] = await Promise.all([
        api.get('/trips'),
        api.get('/vehicles'),
        api.get('/drivers')
      ]);
      setTrips(tRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
    } catch (err) {
      console.error('Error fetching trips data:', err);
      setError('Could not retrieve trip ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setSource('');
    setDestination('');
    setSelectedVehicleId('');
    setSelectedDriverId('');
    setCargoWeight('');
    setPlannedDistance('');
    setRevenue('');
    setError('');
    setIsCreateOpen(true);
  };

  const handleCreateTrip = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      source,
      destination,
      vehicle_id: parseInt(selectedVehicleId),
      driver_id: parseInt(selectedDriverId),
      cargo_weight: parseFloat(cargoWeight),
      planned_distance: parseFloat(plannedDistance),
      revenue: parseFloat(revenue || 0)
    };

    if (isNaN(payload.vehicle_id) || isNaN(payload.driver_id) || isNaN(payload.cargo_weight) || isNaN(payload.planned_distance)) {
      setError('Please fill in all details correctly.');
      return;
    }

    // Dynamic checks
    const vehicle = vehicles.find(v => v.id === payload.vehicle_id);
    if (vehicle && payload.cargo_weight > vehicle.max_load_capacity) {
      setError(`Cargo Weight exceeds vehicle max capacity (${vehicle.max_load_capacity} kg)`);
      return;
    }

    try {
      await api.post('/trips', payload);
      setIsCreateOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating trip.');
    }
  };

  const handleDispatch = async (id) => {
    try {
      await api.post(`/trips/${id}/dispatch`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to dispatch trip.');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this trip?')) return;
    try {
      await api.post(`/trips/${id}/cancel`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel trip.');
    }
  };

  const openCompleteModal = (trip) => {
    setActiveTripForComplete(trip);
    // Suggest final odo based on starting odo + planned distance
    const startingOdo = trip.final_odometer || vehicles.find(v => v.id === trip.vehicle_id)?.odometer || 0;
    setFinalOdometer(Math.round(startingOdo + trip.planned_distance).toString());
    setFuelConsumed(Math.round(trip.planned_distance * 0.35).toString()); // guestimate
    setError('');
    setIsCompleteOpen(true);
  };

  const handleCompleteTrip = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      final_odometer: parseFloat(finalOdometer),
      fuel_consumed: parseFloat(fuelConsumed)
    };

    if (isNaN(payload.final_odometer) || isNaN(payload.fuel_consumed)) {
      setError(' Odometer and fuel consumed values must be numbers.');
      return;
    }

    const vehicle = vehicles.find(v => v.id === activeTripForComplete.vehicle_id);
    if (vehicle && payload.final_odometer < vehicle.odometer) {
      setError(`Odometer reading cannot be less than starting odometer (${vehicle.odometer} km).`);
      return;
    }

    try {
      await api.post(`/trips/${activeTripForComplete.id}/complete`, payload);
      setIsCompleteOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resolve and complete trip.');
    }
  };

  // Filters for Dropdowns (Create Trip)
  const availableVehiclesForDropdown = vehicles.filter(v => v.status === 'Available');
  
  const todayStr = new Date().toISOString().split('T')[0];
  const availableDriversForDropdown = drivers.filter(d => 
    d.status === 'Available' && 
    d.license_expiry_date >= todayStr
  );

  const getStatusColor = (s) => {
    switch (s) {
      case 'Draft': return 'bg-dark-accent text-dark-muted border-dark-border';
      case 'Dispatched': return 'bg-brand-primary/15 text-brand-primary border-brand-primary/20';
      case 'Completed': return 'bg-brand-success/15 text-brand-success border-brand-success/20';
      case 'Cancelled': return 'bg-brand-danger/15 text-brand-danger border-brand-danger/20';
      default: return 'bg-dark-border text-dark-text border-dark-border';
    }
  };

  const selectedVehicle = vehicles.find(v => v.id === parseInt(selectedVehicleId));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Trip Console</h1>
          <p className="text-sm text-dark-muted mt-1">Schedule routes, dispatch deliveries, and log final metrics.</p>
        </div>
        {canManage && (
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
          >
            <Plus size={16} />
            <span>Create Dispatch Route</span>
          </button>
        )}
      </div>

      {/* Main Table */}
      {loading ? (
        <div className="flex h-[30vh] items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-primary border-t-transparent"></div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-dark-border bg-dark-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-dark-border bg-dark-bg/40 text-xs font-semibold text-dark-muted uppercase tracking-wider">
                  <th className="px-6 py-4">Trip Route</th>
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Driver</th>
                  <th className="px-6 py-4 text-right">Cargo Weight</th>
                  <th className="px-6 py-4 text-right">Distance</th>
                  <th className="px-6 py-4 text-right">Revenue</th>
                  <th className="px-6 py-4">Status</th>
                  {canManage && <th className="px-6 py-4 text-center">Controls</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40 text-sm">
                {trips.length === 0 ? (
                  <tr>
                    <td colSpan={canManage ? 8 : 7} className="px-6 py-8 text-center text-dark-muted">
                      No dispatch logs found.
                    </td>
                  </tr>
                ) : (
                  trips.map((t) => (
                    <tr key={t.id} className="hover:bg-dark-accent/15 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-dark-text">{t.source}</span>
                          <span className="text-xs text-dark-muted mt-0.5">to {t.destination}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-brand-primary font-mono">{t.registration_number}</span>
                          <span className="text-xs text-dark-muted truncate max-w-[150px]">{t.vehicle_model}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-dark-text">{t.driver_name}</td>
                      <td className="px-6 py-4 text-right text-dark-muted font-medium">{t.cargo_weight.toLocaleString()} kg</td>
                      <td className="px-6 py-4 text-right text-dark-muted font-medium">{t.planned_distance} km</td>
                      <td className="px-6 py-4 text-right text-brand-success font-semibold">${t.revenue.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 text-xs font-semibold border rounded-full ${getStatusColor(t.status)}`}>
                          {t.status}
                        </span>
                      </td>
                      {canManage && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            {t.status === 'Draft' && (
                              <>
                                <button
                                  onClick={() => handleDispatch(t.id)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-primary/10 hover:bg-brand-primary/20 text-brand-primary text-xs font-semibold transition"
                                >
                                  <Play size={12} /> Dispatch
                                </button>
                                <button
                                  onClick={() => handleCancel(t.id)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-danger/10 hover:bg-brand-danger/20 text-brand-danger text-xs font-semibold transition"
                                >
                                  <Ban size={12} /> Cancel
                                </button>
                              </>
                            )}
                            {t.status === 'Dispatched' && (
                              <>
                                <button
                                  onClick={() => openCompleteModal(t)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-success/10 hover:bg-brand-success/20 text-brand-success text-xs font-semibold transition"
                                >
                                  <Check size={12} /> Complete
                                </button>
                                <button
                                  onClick={() => handleCancel(t.id)}
                                  className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-danger/10 hover:bg-brand-danger/20 text-brand-danger text-xs font-semibold transition"
                                >
                                  <Ban size={12} /> Cancel
                                </button>
                              </>
                            )}
                            {t.status !== 'Draft' && t.status !== 'Dispatched' && (
                              <span className="text-xs text-dark-muted font-medium">-</span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-dark-text flex items-center gap-2">
                <Route size={18} className="text-brand-primary" /> Create Dispatch Route
              </h2>
              <button onClick={() => setIsCreateOpen(false)} className="text-dark-muted hover:text-dark-text">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-2.5 text-xs text-brand-danger font-medium">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateTrip} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Source City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dallas, TX"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Destination City</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Houston, TX"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Assign Vehicle</label>
                  <select
                    required
                    value={selectedVehicleId}
                    onChange={(e) => setSelectedVehicleId(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="">-- Select Available --</option>
                    {availableVehiclesForDropdown.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.registration_number} ({v.model}) - Max {v.max_load_capacity} kg
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Assign Driver</label>
                  <select
                    required
                    value={selectedDriverId}
                    onChange={(e) => setSelectedDriverId(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="">-- Select Available --</option>
                    {availableDriversForDropdown.map(d => (
                      <option key={d.id} value={d.id}>
                        {d.name} (Score: {d.safety_score})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Cargo Weight (kg)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="8500"
                    value={cargoWeight}
                    onChange={(e) => setCargoWeight(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                  {selectedVehicle && (
                    <span className="text-[10px] text-dark-muted mt-1 block">
                      Limit: {selectedVehicle.max_load_capacity} kg
                    </span>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Distance (km)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="240"
                    value={plannedDistance}
                    onChange={(e) => setPlannedDistance(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Revenue ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="1500"
                    value={revenue}
                    onChange={(e) => setRevenue(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="rounded-lg border border-dark-border bg-dark-card/50 px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dark-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 shadow-md shadow-brand-primary/10"
                >
                  Save as Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Trip Modal */}
      {isCompleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-brand-success flex items-center gap-2">
                <Check size={18} /> Complete Trip Dispatch
              </h2>
              <button onClick={() => setIsCompleteOpen(false)} className="text-dark-muted hover:text-dark-text">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-2.5 text-xs text-brand-danger font-medium animate-bounce">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCompleteTrip} className="p-6 space-y-4">
              <div className="rounded-lg bg-dark-bg/60 border border-dark-border p-3 space-y-1.5 text-xs text-dark-muted">
                <div className="flex justify-between">
                  <span>Assigned Vehicle:</span>
                  <span className="font-semibold text-dark-text font-mono">
                    {vehicles.find(v => v.id === activeTripForComplete?.vehicle_id)?.registration_number}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Starting Odometer:</span>
                  <span className="font-semibold text-dark-text font-mono">
                    {vehicles.find(v => v.id === activeTripForComplete?.vehicle_id)?.odometer.toLocaleString()} km
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Distance:</span>
                  <span className="font-semibold text-dark-text font-mono">
                    +{activeTripForComplete?.planned_distance.toLocaleString()} km
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Final Odometer Reading (km)</label>
                <input
                  type="number"
                  required
                  value={finalOdometer}
                  onChange={(e) => setFinalOdometer(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Fuel Consumed (Liters)</label>
                <input
                  type="number"
                  required
                  min="0.1"
                  step="0.1"
                  placeholder="e.g. 85.5"
                  value={fuelConsumed}
                  onChange={(e) => setFuelConsumed(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setIsCompleteOpen(false)}
                  className="rounded-lg border border-dark-border bg-dark-card/50 px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dark-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-success px-4 py-2 text-xs font-semibold text-white hover:bg-green-600 shadow-md shadow-brand-success/10"
                >
                  Complete Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Trips;
export { Trips };
