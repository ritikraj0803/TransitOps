import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, ShieldAlert } from 'lucide-react';

const Vehicles = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  
  // Form fields
  const [regNum, setRegNum] = useState('');
  const [model, setModel] = useState('');
  const [type, setType] = useState('Semi Truck');
  const [maxLoad, setMaxLoad] = useState('');
  const [odometer, setOdometer] = useState('');
  const [acqCost, setAcqCost] = useState('');
  const [status, setStatus] = useState('Available');

  const isManager = user?.role === 'fleet_manager';

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await api.get('/vehicles');
      setVehicles(res.data);
    } catch (err) {
      console.error('Error fetching vehicles:', err);
      setError('Could not retrieve vehicle list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const openAddModal = () => {
    setEditingVehicle(null);
    setRegNum('');
    setModel('');
    setType('Semi Truck');
    setMaxLoad('');
    setOdometer('0');
    setAcqCost('');
    setStatus('Available');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (v) => {
    setEditingVehicle(v);
    setRegNum(v.registration_number);
    setModel(v.model);
    setType(v.type);
    setMaxLoad(v.max_load_capacity.toString());
    setOdometer(v.odometer.toString());
    setAcqCost(v.acquisition_cost.toString());
    setStatus(v.status);
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      registration_number: regNum.toUpperCase().trim(),
      model,
      type,
      max_load_capacity: parseFloat(maxLoad),
      odometer: parseFloat(odometer),
      acquisition_cost: parseFloat(acqCost),
      status
    };

    if (!payload.registration_number || !payload.model || isNaN(payload.max_load_capacity) || isNaN(payload.odometer) || isNaN(payload.acquisition_cost)) {
      setError('Please check all input fields.');
      return;
    }

    try {
      if (editingVehicle) {
        await api.put(`/vehicles/${editingVehicle.id}`, payload);
      } else {
        await api.post('/vehicles', payload);
      }
      setIsModalOpen(false);
      fetchVehicles();
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred while saving vehicle.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting vehicle.');
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'Available':
        return 'bg-brand-success/15 text-brand-success border-brand-success/20';
      case 'On Trip':
        return 'bg-brand-primary/15 text-brand-primary border-brand-primary/20';
      case 'In Shop':
        return 'bg-brand-warning/15 text-brand-warning border-brand-warning/20';
      case 'Retired':
        return 'bg-brand-danger/15 text-brand-danger border-brand-danger/20';
      default:
        return 'bg-dark-border text-dark-text border-dark-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Vehicle Registry</h1>
          <p className="text-sm text-dark-muted mt-1">Manage and track your operational fleet.</p>
        </div>
        {isManager && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
          >
            <Plus size={16} />
            <span>Register Vehicle</span>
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
                  <th className="px-6 py-4">Reg Number</th>
                  <th className="px-6 py-4">Model/Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4 text-right">Max Load</th>
                  <th className="px-6 py-4 text-right">Odometer</th>
                  <th className="px-6 py-4 text-right">Acq. Cost</th>
                  <th className="px-6 py-4">Status</th>
                  {isManager && <th className="px-6 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40 text-sm">
                {vehicles.length === 0 ? (
                  <tr>
                    <td colSpan={isManager ? 8 : 7} className="px-6 py-8 text-center text-dark-muted">
                      No vehicles registered yet.
                    </td>
                  </tr>
                ) : (
                  vehicles.map((v) => (
                    <tr key={v.id} className="hover:bg-dark-accent/15 transition-colors">
                      <td className="px-6 py-4 font-mono font-semibold text-brand-primary">{v.registration_number}</td>
                      <td className="px-6 py-4 font-medium text-dark-text">{v.model}</td>
                      <td className="px-6 py-4 text-dark-muted">{v.type}</td>
                      <td className="px-6 py-4 text-right font-medium text-dark-text">{v.max_load_capacity.toLocaleString()} kg</td>
                      <td className="px-6 py-4 text-right text-dark-muted">{v.odometer.toLocaleString()} km</td>
                      <td className="px-6 py-4 text-right text-dark-muted">${v.acquisition_cost.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 text-xs font-semibold border rounded-full ${getStatusBadge(v.status)}`}>
                          {v.status}
                        </span>
                      </td>
                      {isManager && (
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-3">
                            <button
                              onClick={() => openEditModal(v)}
                              className="text-dark-muted hover:text-brand-primary transition-colors"
                              title="Edit Vehicle"
                            >
                              <Edit2 size={15} />
                            </button>
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="text-dark-muted hover:text-brand-danger transition-colors"
                              title="Delete Vehicle"
                            >
                              <Trash2 size={15} />
                            </button>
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

      {/* Register/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-dark-text">
                {editingVehicle ? 'Edit Vehicle Details' : 'Register New Vehicle'}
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

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Registration Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. V-101"
                    value={regNum}
                    onChange={(e) => setRegNum(e.target.value)}
                    disabled={!!editingVehicle}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Vehicle Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Semi Truck">Semi Truck</option>
                    <option value="Van">Van</option>
                    <option value="Box Truck">Box Truck</option>
                    <option value="Flatbed">Flatbed</option>
                    <option value="Trailer">Trailer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Model / Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Volvo FH16"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Max Load (kg)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="15000"
                    value={maxLoad}
                    onChange={(e) => setMaxLoad(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Odometer (km)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    placeholder="120000"
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Acq. Cost ($)</label>
                  <input
                    type="number"
                    required
                    min="1"
                    placeholder="135000"
                    value={acqCost}
                    onChange={(e) => setAcqCost(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              {editingVehicle && (
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Vehicle Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="In Shop">In Shop</option>
                    <option value="Retired">Retired</option>
                  </select>
                </div>
              )}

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
                  {editingVehicle ? 'Update Vehicle' : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Vehicles;
export { Vehicles };
