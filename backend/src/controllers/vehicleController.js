const { query, get, run } = require('../config/db');

exports.getAllVehicles = async (req, res) => {
  const { status, type } = req.query;
  let sql = 'SELECT * FROM vehicles WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  }
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }

  sql += ' ORDER BY registration_number ASC';

  try {
    const vehicles = await query(sql, params);
    res.json(vehicles);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.createVehicle = async (req, res) => {
  const { registration_number, model, type, max_load_capacity, odometer, acquisition_cost, status } = req.body;

  if (!registration_number || !model || !type || max_load_capacity === undefined || odometer === undefined || acquisition_cost === undefined) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    // Unique check
    const existing = await get('SELECT id FROM vehicles WHERE registration_number = ?', [registration_number]);
    if (existing) {
      return res.status(400).json({ message: `Registration number '${registration_number}' is already registered` });
    }

    const initialStatus = status || 'Available';
    const result = await run(
      `INSERT INTO vehicles (registration_number, model, type, max_load_capacity, odometer, acquisition_cost, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [registration_number.toUpperCase().trim(), model, type, max_load_capacity, odometer, acquisition_cost, initialStatus]
    );

    const newVehicle = await get('SELECT * FROM vehicles WHERE id = ?', [result.id]);
    res.status(201).json(newVehicle);
  } catch (error) {
    console.error('Error creating vehicle:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.updateVehicle = async (req, res) => {
  const { id } = req.params;
  const { registration_number, model, type, max_load_capacity, odometer, acquisition_cost, status } = req.body;

  if (!registration_number || !model || !type || max_load_capacity === undefined || odometer === undefined || acquisition_cost === undefined || !status) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Unique check
    const existing = await get('SELECT id FROM vehicles WHERE registration_number = ? AND id != ?', [registration_number, id]);
    if (existing) {
      return res.status(400).json({ message: `Registration number '${registration_number}' is taken by another vehicle` });
    }

    await run(
      `UPDATE vehicles SET registration_number = ?, model = ?, type = ?, max_load_capacity = ?, odometer = ?, acquisition_cost = ?, status = ?
       WHERE id = ?`,
      [registration_number.toUpperCase().trim(), model, type, max_load_capacity, odometer, acquisition_cost, status, id]
    );

    const updated = await get('SELECT * FROM vehicles WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    console.error('Error updating vehicle:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteVehicle = async (req, res) => {
  const { id } = req.params;

  try {
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Check if vehicle is assigned to active trips
    const activeTrip = await get("SELECT id FROM trips WHERE vehicle_id = ? AND status IN ('Dispatched', 'Draft')", [id]);
    if (activeTrip) {
      return res.status(400).json({ message: 'Cannot delete vehicle because it is assigned to active/pending trips' });
    }

    await run('DELETE FROM vehicles WHERE id = ?', [id]);
    res.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
