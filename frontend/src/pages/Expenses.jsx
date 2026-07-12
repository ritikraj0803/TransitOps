import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, X, DollarSign, Fuel, ShieldAlert } from 'lucide-react';

const Expenses = () => {
  const { user } = useAuth();
  const [ledger, setLedger] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isFuelOpen, setIsFuelOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);

  // Fuel Form states
  const [fuelVehicleId, setFuelVehicleId] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelDate, setFuelDate] = useState(new Date().toISOString().split('T')[0]);

  // Expense Form states
  const [expVehicleId, setExpVehicleId] = useState('');
  const [expType, setExpType] = useState('Tolls');
  const [expCost, setExpCost] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);
  const [expNotes, setExpNotes] = useState('');

  const canManage = user?.role === 'fleet_manager' || user?.role === 'driver';

  const fetchData = async () => {
    setLoading(true);
    try {
      const [lRes, vRes] = await Promise.all([
        api.get('/expenses'),
        api.get('/vehicles')
      ]);
      setLedger(lRes.data);
      setVehicles(vRes.data);
    } catch (err) {
      console.error('Error fetching expenses:', err);
      setError('Could not retrieve operational ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openFuelModal = () => {
    setFuelVehicleId('');
    setFuelLiters('');
    setFuelCost('');
    setFuelDate(new Date().toISOString().split('T')[0]);
    setError('');
    setIsFuelOpen(true);
  };

  const openExpenseModal = () => {
    setExpVehicleId('');
    setExpType('Tolls');
    setExpCost('');
    setExpDate(new Date().toISOString().split('T')[0]);
    setExpNotes('');
    setError('');
    setIsExpenseOpen(true);
  };

  const handleSaveFuel = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      vehicle_id: parseInt(fuelVehicleId),
      liters: parseFloat(fuelLiters),
      cost: parseFloat(fuelCost),
      date: fuelDate
    };

    if (isNaN(payload.vehicle_id) || isNaN(payload.liters) || isNaN(payload.cost) || !payload.date) {
      setError('Please fill in all fuel fields.');
      return;
    }

    try {
      await api.post('/expenses/fuel', payload);
      setIsFuelOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log fuel entry.');
    }
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      vehicle_id: parseInt(expVehicleId),
      type: expType,
      cost: parseFloat(expCost),
      date: expDate,
      notes: expNotes
    };

    if (isNaN(payload.vehicle_id) || !payload.type || isNaN(payload.cost) || !payload.date) {
      setError('Please fill in all expense fields.');
      return;
    }

    try {
      await api.post('/expenses/other', payload);
      setIsExpenseOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to log expense entry.');
    }
  };

  const eligibleVehicles = vehicles.filter(v => v.status !== 'Retired');

  const getCategoryBadge = (cat) => {
    switch (cat) {
      case 'Fuel':
        return 'bg-brand-success/15 text-brand-success border-brand-success/20';
      case 'Tolls':
        return 'bg-brand-primary/15 text-brand-primary border-brand-primary/20';
      case 'Insurance':
        return 'bg-brand-secondary/15 text-brand-secondary border-brand-secondary/20';
      case 'Permits':
        return 'bg-brand-warning/15 text-brand-warning border-brand-warning/20';
      default:
        return 'bg-dark-accent text-dark-muted border-dark-border';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Expense Ledger</h1>
          <p className="text-sm text-dark-muted mt-1">Unified registry of fleet fuel logs and operational costs.</p>
        </div>
        {canManage && (
          <div className="flex items-center gap-3">
            <button
              onClick={openFuelModal}
              className="flex items-center gap-2 rounded-lg bg-brand-success/10 hover:bg-brand-success/25 border border-brand-success/20 px-4 py-2.5 text-sm font-semibold text-brand-success transition"
            >
              <Fuel size={16} />
              <span>Log Fuel Refill</span>
            </button>
            <button
              onClick={openExpenseModal}
              className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
            >
              <Plus size={16} />
              <span>Log Toll / Expense</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Ledger Table */}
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
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Logging Date</th>
                  <th className="px-6 py-4 text-right">Liters</th>
                  <th className="px-6 py-4 text-right">Cost</th>
                  <th className="px-6 py-4">Details/Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40 text-sm">
                {ledger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-dark-muted">
                      No expense logs found.
                    </td>
                  </tr>
                ) : (
                  ledger.map((item, idx) => (
                    <tr key={`${item.category}-${item.id}-${idx}`} className="hover:bg-dark-accent/15 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <span className="font-semibold text-brand-primary font-mono">{item.registration_number}</span>
                          <span className="text-xs text-dark-muted truncate max-w-[150px]">{item.vehicle_model}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-block px-2.5 py-1 text-xs font-semibold border rounded-full ${getCategoryBadge(item.category)}`}>
                          {item.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-dark-muted">{item.date}</td>
                      <td className="px-6 py-4 text-right text-dark-text font-semibold font-mono">
                        {item.liters !== null ? `${item.liters.toLocaleString()} L` : '-'}
                      </td>
                      <td className="px-6 py-4 text-right text-brand-danger font-semibold font-mono">
                        ${item.cost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                      <td className="px-6 py-4 text-dark-muted max-w-xs truncate" title={item.notes}>
                        {item.notes || <span className="italic text-dark-muted/50">No notes</span>}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Fuel Refill Modal */}
      {isFuelOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-brand-success flex items-center gap-2">
                <Fuel size={18} /> Log Fuel Refill
              </h2>
              <button onClick={() => setIsFuelOpen(false)} className="text-dark-muted hover:text-dark-text">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-2.5 text-xs text-brand-danger font-medium">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveFuel} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Select Vehicle</label>
                <select
                  required
                  value={fuelVehicleId}
                  onChange={(e) => setFuelVehicleId(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                >
                  <option value="">-- Select Vehicle --</option>
                  {eligibleVehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} ({v.model})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Fuel Liters</label>
                  <input
                    type="number"
                    required
                    min="0.1"
                    step="0.1"
                    placeholder="e.g. 120"
                    value={fuelLiters}
                    onChange={(e) => setFuelLiters(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Total Cost ($)</label>
                  <input
                    type="number"
                    required
                    min="0.1"
                    step="0.01"
                    placeholder="e.g. 180"
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Refueling Date</label>
                <input
                  type="date"
                  required
                  value={fuelDate}
                  onChange={(e) => setFuelDate(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setIsFuelOpen(false)}
                  className="rounded-lg border border-dark-border bg-dark-card/50 px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dark-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-success px-4 py-2 text-xs font-semibold text-white hover:bg-green-600 shadow-md shadow-brand-success/10"
                >
                  Save Fuel Log
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toll/General Expense Modal */}
      {isExpenseOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-dark-border bg-dark-card shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
              <h2 className="font-bold text-lg text-dark-text flex items-center gap-2">
                <DollarSign size={18} className="text-brand-primary" /> Log General Expense
              </h2>
              <button onClick={() => setIsExpenseOpen(false)} className="text-dark-muted hover:text-dark-text">
                <X size={20} />
              </button>
            </div>

            {error && (
              <div className="mx-6 mt-4 flex items-center gap-3 rounded-lg border border-brand-danger/25 bg-brand-danger/10 px-4 py-2.5 text-xs text-brand-danger font-medium">
                <ShieldAlert size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSaveExpense} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Select Vehicle</label>
                <select
                  required
                  value={expVehicleId}
                  onChange={(e) => setExpVehicleId(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                >
                  <option value="">-- Select Vehicle --</option>
                  {eligibleVehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.registration_number} ({v.model})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Expense Category</label>
                  <select
                    value={expType}
                    onChange={(e) => setExpType(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2.5 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Tolls">Tolls</option>
                    <option value="Permits">Permits / Licenses</option>
                    <option value="Insurance">Insurance Policy</option>
                    <option value="Other">Other Expenses</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Cost ($)</label>
                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 45"
                    value={expCost}
                    onChange={(e) => setExpCost(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Expense Date</label>
                <input
                  type="date"
                  required
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Description / Notes</label>
                <textarea
                  placeholder="Receipt details, crossing points, highway names..."
                  value={expNotes}
                  onChange={(e) => setExpNotes(e.target.value)}
                  rows={2}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setIsExpenseOpen(false)}
                  className="rounded-lg border border-dark-border bg-dark-card/50 px-4 py-2 text-xs font-semibold text-dark-text hover:bg-dark-accent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-brand-primary px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 shadow-md shadow-brand-primary/10"
                >
                  Log Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Expenses;
export { Expenses };
