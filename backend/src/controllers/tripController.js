const { query, get, run } = require('../config/db');

exports.getAllTrips = async (req, res) => {
  const { role, id: userId } = req.user;
  let sql = `
    SELECT t.*, v.registration_number, v.model as vehicle_model, d.name as driver_name
    FROM trips t
    JOIN vehicles v ON t.vehicle_id = v.id
    JOIN drivers d ON t.driver_id = d.id
  `;
  const params = [];

  // Business Rule: Drivers can only view their active/assigned deliveries
  if (role === 'driver') {
    const driver = await get('SELECT id FROM drivers WHERE user_id = ?', [userId]);
    if (!driver) {
      // No driver profile linked to this user, return empty list
      return res.json([]);
    }
    sql += ' WHERE t.driver_id = ?';
    params.push(driver.id);
  }

  sql += ' ORDER BY t.created_at DESC';

  try {
    const trips = await query(sql, params);
    res.json(trips);
  } catch (error) {
    console.error('Error fetching trips:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.createTrip = async (req, res) => {
  const { source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue } = req.body;

  if (!source || !destination || !vehicle_id || !driver_id || cargo_weight === undefined || planned_distance === undefined) {
    return res.status(400).json({ message: 'Source, destination, vehicle, driver, cargo weight, and planned distance are required' });
  }

  try {
    // 1. Fetch Vehicle and check availability and capacity
    const vehicle = await get('SELECT * FROM vehicles WHERE id = ?', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    // Business Rule: Retired or In Shop vehicles are excluded from dispatch selection
    if (vehicle.status === 'Retired' || vehicle.status === 'In Shop') {
      return res.status(400).json({ message: `Vehicle is currently ${vehicle.status} and cannot be assigned` });
    }

    // Business Rule: A vehicle already "On Trip" cannot be assigned to another trip
    if (vehicle.status === 'On Trip') {
      return res.status(400).json({ message: 'Vehicle is already on an active trip' });
    }

    // Business Rule: Cargo Weight cannot exceed the vehicle's Max Load Capacity
    if (cargo_weight > vehicle.max_load_capacity) {
      return res.status(400).json({ message: `Cargo weight (${cargo_weight} kg) exceeds vehicle maximum capacity (${vehicle.max_load_capacity} kg)` });
    }

    // 2. Fetch Driver and check availability and license validity
    const driver = await get('SELECT * FROM drivers WHERE id = ?', [driver_id]);
    if (!driver) {
      return res.status(404).json({ message: 'Driver not found' });
    }

    // Business Rule: Drivers with Suspended status cannot be assigned to trips
    if (driver.status === 'Suspended') {
      return res.status(400).json({ message: 'Driver is currently Suspended' });
    }

    // Business Rule: Drivers already "On Trip" cannot be assigned
    if (driver.status === 'On Trip') {
      return res.status(400).json({ message: 'Driver is already on an active trip' });
    }

    if (driver.status === 'Off Duty') {
      return res.status(400).json({ message: 'Driver is Off Duty' });
    }

    // Business Rule: Drivers with expired license cannot be assigned to trips
    const today = new Date().toISOString().split('T')[0];
    if (driver.license_expiry_date < today) {
      return res.status(400).json({ message: `Driver's license is expired (Expiry date: ${driver.license_expiry_date})` });
    }

    const tripRevenue = revenue !== undefined ? revenue : 0;

    const result = await run(
      `INSERT INTO trips (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'Draft')`,
      [source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, tripRevenue]
    );

    const newTrip = await get('SELECT * FROM trips WHERE id = ?', [result.id]);
    res.status(201).json(newTrip);
  } catch (error) {
    console.error('Error creating trip:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.dispatchTrip = async (req, res) => {
  const { id } = req.params;

  try {
    const trip = await get('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.status !== 'Draft') {
      return res.status(400).json({ message: `Cannot dispatch a trip that is currently in '${trip.status}' status` });
    }

    const vehicle = await get('SELECT status FROM vehicles WHERE id = ?', [trip.vehicle_id]);
    const driver = await get('SELECT status FROM drivers WHERE id = ?', [trip.driver_id]);

    if (vehicle.status === 'On Trip') {
      return res.status(400).json({ message: 'Vehicle is already on an active trip' });
    }
    if (driver.status === 'On Trip') {
      return res.status(400).json({ message: 'Driver is already on an active trip' });
    }

    // Business Rule: Dispatch action -> vehicle & driver status become "On Trip"
    await run("UPDATE vehicles SET status = 'On Trip' WHERE id = ?", [trip.vehicle_id]);
    await run("UPDATE drivers SET status = 'On Trip' WHERE id = ?", [trip.driver_id]);

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await run("UPDATE trips SET status = 'Dispatched', start_date = ? WHERE id = ?", [now, id]);

    res.json({ message: 'Trip dispatched successfully' });
  } catch (error) {
    console.error('Error dispatching trip:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.completeTrip = async (req, res) => {
  const { id } = req.params;
  const { final_odometer, fuel_consumed, fuel_cost } = req.body;

  if (final_odometer === undefined || fuel_consumed === undefined) {
    return res.status(400).json({ message: 'Final odometer reading and fuel consumed are required to complete the trip' });
  }

  try {
    const trip = await get('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.status !== 'Dispatched') {
      return res.status(400).json({ message: `Cannot complete a trip that is currently in '${trip.status}' status` });
    }

    const vehicle = await get('SELECT odometer FROM vehicles WHERE id = ?', [trip.vehicle_id]);

    // Odometer verification
    if (final_odometer < vehicle.odometer) {
      return res.status(400).json({
        message: `Final odometer (${final_odometer}) cannot be less than the vehicle's starting odometer (${vehicle.odometer})`
      });
    }

    // Business Rule: Complete action -> vehicle & driver status revert to "Available"
    await run("UPDATE vehicles SET status = 'Available', odometer = ? WHERE id = ?", [final_odometer, trip.vehicle_id]);
    await run("UPDATE drivers SET status = 'Available' WHERE id = ?", [trip.driver_id]);

    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    await run(
      "UPDATE trips SET status = 'Completed', end_date = ?, final_odometer = ?, fuel_consumed = ? WHERE id = ?",
      [now, final_odometer, fuel_consumed, id]
    );

    // Auto-log fuel consumption expense
    const cost = fuel_cost !== undefined ? fuel_cost : (fuel_consumed * 1.50); // fallback pricing
    const today = new Date().toISOString().split('T')[0];
    await run(
      'INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, date) VALUES (?, ?, ?, ?, ?)',
      [trip.vehicle_id, id, fuel_consumed, cost, today]
    );

    res.json({ message: 'Trip completed successfully, fuel log generated.' });
  } catch (error) {
    console.error('Error completing trip:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.cancelTrip = async (req, res) => {
  const { id } = req.params;

  try {
    const trip = await get('SELECT * FROM trips WHERE id = ?', [id]);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.status === 'Completed' || trip.status === 'Cancelled') {
      return res.status(400).json({ message: `Cannot cancel a trip that is already ${trip.status}` });
    }

    // Business Rule: Cancel (from Dispatched) -> vehicle & driver revert to "Available"
    if (trip.status === 'Dispatched') {
      await run("UPDATE vehicles SET status = 'Available' WHERE id = ?", [trip.vehicle_id]);
      await run("UPDATE drivers SET status = 'Available' WHERE id = ?", [trip.driver_id]);
    }

    await run("UPDATE trips SET status = 'Cancelled' WHERE id = ?", [id]);
    res.json({ message: 'Trip cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling trip:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
