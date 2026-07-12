import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, CheckCircle2, X, Wrench, ShieldAlert } from 'lucide-react';

const Maintenance = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [type, setType] = useState('Routine');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [cost, setCost] = useState('');
  const [notes, setNotes] = useState('');

  const isManager = user?.role === 'fleet_manager';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [lRes, vRes] = await Promise.all([
        api.get('/maintenance'),
        api.get('/vehicles')
      ]);
      setLogs(lRes.data);
      setVehicles(vRes.data);
    } catch (err) {
      console.error('Error fetching maintenance data:', err);
      setError('Could not retrieve maintenance history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setSelectedVehicleId('');
    setType('Routine');
    setDate(new Date().toISOString().split('T')[0]);
    setCost('');
    setNotes('');
    setError('');
    setIsModalOpen(true);
  };

  const handleCreateLog = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      vehicle_id: parseInt(selectedVehicleId),
      type,
      date,
      cost: parseFloat(cost),
      notes
    };

    if (isNaN(payload.vehicle_id) || !payload.type || !payload.date || isNaN(payload.cost)) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      await api.post('/maintenance', payload);
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log maintenance record.');
    }
  };

  const handleResolve = async (id) => {
    if (!window.confirm('Mark this maintenance case as resolved and release the vehicle?')) return;
    try {
      await api.put(`/maintenance/${id}/close`);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to close maintenance log.');
    }
  };

  // Filter out retired vehicles for dispatch selection
  const eligibleVehicles = vehicles.filter(v => v.status !== 'Retired');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Maintenance Board</h1>
          <p className="text-sm text-dark-muted mt-1">Log fleet servicing, repair histories, and workshop states.</p>
        </div>
        {isManager && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
          >
            <Plus size={16} />
            <span>Log Maintenance</span>
          </button>
        )}
      </div>

      {/* Main Grid */}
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
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Service Date</th>
                  <th className="px-6 py-4 text-right">Cost</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Notes</th>
                  {isManager && <th className="px-6 py-4 text-center">Controls</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40 text-sm">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={isManager ? 7 : 6} className="px-6 py-8 text-center text-dark-muted">
                      No maintenance cases logged.
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr key={l.id} className="hover:bg-dark-accent/15 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-brand-primary font-mono">{l.registration_number}</span>
                          <span className="text-xs text-dark-muted truncate max-w-[150px]">{l.vehicle_model}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-dark-text">{l.type}</td>
                      <td className="px-6 py-4 text-dark-muted">{l.date}</td>
                      <td className="px-6 py-4 text-right text-brand-danger font-semibold">${l.cost.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 text-xs font-semibold border rounded-full ${
                          l.status === 'Active' 
                            ? 'bg-brand-warning/15 text-brand-warning border-brand-warning/20' 
                            : 'bg-brand-success/15 text-brand-success border-brand-success/20'
                        }`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-dark-muted max-w-xs truncate" title={l.notes}>
                        {l.notes || <span className="italic text-dark-muted/50">No notes</span>}
                      </td>
                      {isManager && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center">
                            {l.status === 'Active' ? (
                              <button
                                onClick={() => handleResolve(l.id)}
                                className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-success/10 hover:bg-brand-success/20 text-brand-success text-xs font-semibold transition"
                              >
                                <CheckCircle2 size={12} /> Resolve & Release
                              </button>
                            ) : (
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

      {/* Log Maintenance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-dark-text flex items-center gap-2">
                <Wrench size={18} className="text-brand-primary" /> Log Vehicle Maintenance
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-dark-muted hover:text-dark-text">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-2.5 text-xs text-brand-danger font-medium">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleCreateLog} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Select Vehicle</label>
                <select
                  required
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                >
                  <option value="">-- Select Vehicle --</option>
                  {eligibleVehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} ({v.model}) - Status: {v.status}
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-brand-warning mt-1 block">
                  * Scheduling maintenance will automatically transition vehicle status to "In Shop"
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Service Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Routine">Routine Service</option>
                    <option value="Repair">Emergency Repair</option>
                    <option value="Inspection">Safety Inspection</option>
                    <option value="Tires">Tire Replacement</option>
                    <option value="Other">Other Maintenance</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Cost ($)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="350"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Service Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Work Description / Notes</label>
                <textarea
                  placeholder="Engine oil change, filter replacement, spark plugs check..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-dark-border bg-dark-card/50 px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dark-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 shadow-md shadow-brand-primary/10"
                >
                  Send to Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Maintenance;
export { Maintenance };
