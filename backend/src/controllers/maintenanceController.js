const { query, get, run } = require('../config/db');

exports.getAllMaintenanceLogs = async (req, res) => {
  try {
    const logs = await query(`
      SELECT m.*, v.registration_number, v.model as vehicle_model
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      ORDER BY m.date DESC, m.id DESC
    `);
    res.json(logs);
  } catch (error) {
    console.error('Error fetching maintenance logs:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.createMaintenanceLog = async (req, res) => {
  const { vehicle_id, type, date, cost, notes } = req.body;

  if (!vehicle_id || !type || !date || cost === undefined) {
    return res.status(400).json({ message: 'Vehicle, type, date, and cost are required' });
  }

  try {
    // Check vehicle existence
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    if (vehicle.status === 'Retired') {
      return res.status(400).json({ message: 'Cannot schedule maintenance for a Retired vehicle' });
    }

    // Business Rule: Creating an active record auto-sets vehicle status to "In Shop"
    await run("UPDATE vehicles SET status = 'In Shop' WHERE id = ?", [vehicle_id]);

    const result = await run(
      'INSERT INTO maintenance_logs (vehicle_id, type, date, cost, notes, status) VALUES (?, ?, ?, ?, ?, ?)',
      [vehicle_id, type, date, cost, notes || '', 'Active']
    );

    const newLog = await get('SELECT * FROM maintenance_logs WHERE id = ?', [result.id]);
    res.status(201).json(newLog);
  } catch (error) {
    console.error('Error creating maintenance log:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.closeMaintenanceLog = async (req, res) => {
  const { id } = req.params;

  try {
    const log = await get('SELECT * FROM maintenance_logs WHERE id = ?', [id]);
    if (!log) {
      return res.status(404).json({ message: 'Maintenance record not found' });
    }

    if (log.status === 'Closed') {
      return res.status(400).json({ message: 'Maintenance record is already closed' });
    }

    // Close log
    await run("UPDATE maintenance_logs SET status = 'Closed' WHERE id = ?", [id]);

    // Check current status of vehicle
    const vehicle = await get('SELECT status FROM vehicles WHERE id = ?', [log.vehicle_id]);

    // Business Rule: Closing the record restores vehicle to "Available" (unless Retired)
    if (vehicle && vehicle.status !== 'Retired') {
      await run("UPDATE vehicles SET status = 'Available' WHERE id = ?", [log.vehicle_id]);
    }

    res.json({ message: 'Maintenance record resolved and closed. Vehicle status updated.' });
  } catch (error) {
    console.error('Error closing maintenance log:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
