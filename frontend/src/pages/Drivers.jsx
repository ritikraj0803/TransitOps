import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, X, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';

const Drivers = () => {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState([]);
  const [usersList, setUsersList] = useState([]); // to link users to drivers if needed
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState(null);

  // Form states
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [licNum, setLicNum] = useState('');
  const [licCat, setLicCat] = useState('Class A CDL');
  const [licExp, setLicExp] = useState('');
  const [contact, setContact] = useState('');
  const [safetyScore, setSafetyScore] = useState('');
  const [status, setStatus] = useState('Available');

  const isManager = user?.role === 'fleet_manager';
  const isSafety = user?.role === 'safety_officer';
  const canEdit = isManager || isSafety;

  const fetchDrivers = async () => {
    setLoading(true);
    try {
      const dRes = await api.get('/drivers');
      setDrivers(dRes.data);
      
      // Fetch users to link driver profiles (we could filter on role === 'driver')
      if (canEdit) {
        // Let's get list of users (we could define an endpoint or just bypass. Let's make it work without users list first, or fallback)
        try {
          const uRes = await api.get('/auth/me'); // fallback, or skip linking if endpoint not generic
        } catch (e) {}
      }
    } catch (err) {
      console.error('Error fetching drivers:', err);
      setError('Could not retrieve driver list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const openAddModal = () => {
    setEditingDriver(null);
    setUserId('');
    setName('');
    setLicNum('');
    setLicCat('Class A CDL');
    setLicExp('');
    setContact('');
    setSafetyScore('100');
    setStatus('Available');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (d) => {
    setEditingDriver(d);
    setUserId(d.user_id ? d.user_id.toString() : '');
    setName(d.name);
    setLicNum(d.license_number);
    setLicCat(d.license_category);
    setLicExp(d.license_expiry_date);
    setContact(d.contact_number);
    setSafetyScore(d.safety_score.toString());
    setStatus(d.status);
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      user_id: userId ? parseInt(userId) : null,
      name,
      license_number: licNum.toUpperCase().trim(),
      license_category: licCat,
      license_expiry_date: licExp,
      contact_number: contact,
      safety_score: parseFloat(safetyScore),
      status
    };

    if (!payload.name || !payload.license_number || !payload.license_expiry_date || !payload.contact_number || isNaN(payload.safety_score)) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      if (editingDriver) {
        await api.put(`/drivers/${editingDriver.id}`, payload);
      } else {
        await api.post('/drivers', payload);
      }
      setIsModalOpen(false);
      fetchDrivers();
    } catch (err) {
      setError(err.response?.data?.message || 'Error occurred while saving driver.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this driver?')) return;
    try {
      await api.delete(`/drivers/${id}`);
      fetchDrivers();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting driver.');
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'Available':
        return 'bg-brand-success/15 text-brand-success border-brand-success/20';
      case 'On Trip':
        return 'bg-brand-primary/15 text-brand-primary border-brand-primary/20';
      case 'Off Duty':
        return 'bg-dark-accent text-dark-muted border-dark-border';
      case 'Suspended':
        return 'bg-brand-danger/15 text-brand-danger border-brand-danger/20';
      default:
        return 'bg-dark-border text-dark-text border-dark-border';
    }
  };

  const isLicenseExpired = (expiryDate) => {
    const today = new Date().toISOString().split('T')[0];
    return expiryDate < today;
  };

  const getSafetyScoreColor = (score) => {
    if (score >= 90) return 'text-brand-success';
    if (score >= 70) return 'text-brand-warning';
    return 'text-brand-danger';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-dark-text">Driver Directory</h1>
          <p className="text-sm text-dark-muted mt-1">Monitor driver compliance, licensing, and safety metrics.</p>
        </div>
        {canEdit && (
          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-brand-primary px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-brand-primary/10 hover:bg-blue-600 transition"
          >
            <Plus size={16} />
            <span>Register Driver</span>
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
                  <th className="px-6 py-4">Driver Name</th>
                  <th className="px-6 py-4">License Number</th>
                  <th className="px-6 py-4">License Type</th>
                  <th className="px-6 py-4">License Expiry</th>
                  <th className="px-6 py-4">Contact Phone</th>
                  <th className="px-6 py-4 text-center">Safety Score</th>
                  <th className="px-6 py-4">Status</th>
                  {canEdit && <th className="px-6 py-4 text-center">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40 text-sm">
                {drivers.length === 0 ? (
                  <tr>
                    <td colSpan={canEdit ? 8 : 7} className="px-6 py-8 text-center text-dark-muted">
                      No drivers registered yet.
                    </td>
                  </tr>
                ) : (
                  drivers.map((d) => {
                    const expired = isLicenseExpired(d.license_expiry_date);
                    
                    return (
                      <tr key={d.id} className="hover:bg-dark-accent/15 transition-colors">
                        <td className="px-6 py-4 font-semibold text-dark-text">{d.name}</td>
                        <td className="px-6 py-4 font-mono font-medium text-dark-text">{d.license_number}</td>
                        <td className="px-6 py-4 text-dark-muted">{d.license_category}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={expired ? 'text-brand-danger font-medium' : 'text-dark-muted'}>
                              {d.license_expiry_date}
                            </span>
                            {expired && (
                              <span className="flex items-center gap-1 rounded bg-brand-danger/10 px-1.5 py-0.5 text-[10px] font-bold text-brand-danger">
                                <AlertTriangle size={10} /> EXPIRED
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-dark-muted">{d.contact_number}</td>
                        <td className={`px-6 py-4 text-center font-bold text-base ${getSafetyScoreColor(d.safety_score)}`}>
                          {d.safety_score}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-block px-2.5 py-1 text-xs font-semibold border rounded-full ${getStatusBadge(d.status)}`}>
                            {d.status}
                          </span>
                        </td>
                        {canEdit && (
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-3">
                              <button
                                onClick={() => openEditModal(d)}
                                className="text-dark-muted hover:text-brand-primary transition-colors"
                                title="Edit Driver Details"
                              >
                                <Edit2 size={15} />
                              </button>
                              {isManager && (
                                <button
                                  onClick={() => handleDelete(d.id)}
                                  className="text-dark-muted hover:text-brand-danger transition-colors"
                                  title="Remove Driver"
                                >
                                  <Trash2 size={15} />
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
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
                {editingDriver ? 'Edit Driver Compliance' : 'Register New Driver'}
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
              <div>
                <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Driver Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">License Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-98231"
                    value={licNum}
                    onChange={(e) => setLicNum(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">License Category</label>
                  <select
                    value={licCat}
                    onChange={(e) => setLicCat(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Class A CDL">Class A CDL (Semi Truck)</option>
                    <option value="Class B CDL">Class B CDL (Box Truck)</option>
                    <option value="Class C CDL">Class C (Van/Light Duty)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">License Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={licExp}
                    onChange={(e) => setLicExp(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Contact Phone</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 555-0192"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Safety Score (0-100)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    max="100"
                    placeholder="100"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text placeholder-dark-muted/50 outline-none transition focus:border-brand-primary"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-dark-muted mb-1.5 uppercase">Driver Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border border-dark-border bg-dark-bg/60 px-3.5 py-2 text-sm text-dark-text outline-none transition focus:border-brand-primary"
                  >
                    <option value="Available">Available</option>
                    <option value="On Trip">On Trip</option>
                    <option value="Off Duty">Off Duty</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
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
                  {editingDriver ? 'Update Profile' : 'Register Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Drivers;
export { Drivers };
