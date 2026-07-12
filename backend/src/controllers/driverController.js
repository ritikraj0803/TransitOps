const { query, get, run } = require('../config/db');

exports.getAllDrivers = async (req, res) => {
  try {
    const drivers = await query('SELECT * FROM drivers ORDER BY name ASC');
    res.json(drivers);
  } catch (error) {
    console.error('Error fetching drivers:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.createDriver = async (req, res) => {
  const { user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status } = req.body;

  if (!name || !license_number || !license_category || !license_expiry_date || !contact_number) {
    return res.status(400).json({ message: 'Name, license number, license category, license expiry date, and contact number are required' });
  }

  try {
    // Unique check
    const existing = await get('SELECT id FROM drivers WHERE license_number = ?', [license_number]);
    if (existing) {
      return res.status(400).json({ message: `License number '${license_number}' is already registered` });
    }

    if (user_id) {
      const existingUserLink = await get('SELECT id FROM drivers WHERE user_id = ?', [user_id]);
      if (existingUserLink) {
        return res.status(400).json({ message: 'This user account is already linked to another driver' });
      }
    }

    const driverStatus = status || 'Available';
    const score = safety_score !== undefined ? safety_score : 100.0;

    const result = await run(
      `INSERT INTO drivers (user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [user_id || null, name, license_number.toUpperCase().trim(), license_category, license_expiry_date, contact_number, score, driverStatus]
    );

    const newDriver = await get('SELECT * FROM drivers WHERE id = ?', [result.id]);
    res.status(201).json(newDriver);
  } catch (error) {
    console.error('Error creating driver:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.updateDriver = async (req, res) => {
  const { id } = req.params;
  const { user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status } = req.body;

  if (!name || !license_number || !license_category || !license_expiry_date || !contact_number || !status) {
    return res.status(400).json({ message: 'Name, license number, license category, license expiry date, contact number, and status are required' });
  }

  try {
    const driver = await get('SELECT * FROM drivers WHERE id = ?', [id]);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Unique check
    const existing = await get('SELECT id FROM drivers WHERE license_number = ? AND id != ?', [license_number, id]);
    if (existing) {
      return res.status(400).json({ message: `License number '${license_number}' is taken by another driver` });
    }

    if (user_id) {
      const existingUserLink = await get('SELECT id FROM drivers WHERE user_id = ? AND id != ?', [user_id, id]);
      if (existingUserLink) {
        return res.status(400).json({ message: 'This user account is already linked to another driver' });
      }
    }

    const score = safety_score !== undefined ? safety_score : driver.safety_score;

    await run(
      `UPDATE drivers SET user_id = ?, name = ?, license_number = ?, license_category = ?, license_expiry_date = ?, contact_number = ?, safety_score = ?, status = ?
       WHERE id = ?`,
      [user_id || null, name, license_number.toUpperCase().trim(), license_category, license_expiry_date, contact_number, score, status, id]
    );

    const updated = await get('SELECT * FROM drivers WHERE id = ?', [id]);
    res.json(updated);
  } catch (error) {
    console.error('Error updating driver:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.deleteDriver = async (req, res) => {
  const { id } = req.params;

  try {
    const driver = await get('SELECT * FROM drivers WHERE id = ?', [id]);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Check if driver has active/pending trips
    const activeTrip = await get("SELECT id FROM trips WHERE driver_id = ? AND status IN ('Dispatched', 'Draft')", [id]);
    if (activeTrip) {
      return res.status(400).json({ message: 'Cannot delete driver because they are assigned to active/pending trips' });
    }

    await run('DELETE FROM drivers WHERE id = ?', [id]);
    res.json({ message: 'Driver deleted successfully' });
  } catch (error) {
    console.error('Error deleting driver:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
