const { query, get, run } = require('../config/db');

exports.getExpensesLedger = async (req, res) => {
  try {
    // We want a unified ledger of fuel logs + other expenses
    const fuelLogs = await query(`
      SELECT f.id, f.vehicle_id, v.registration_number, v.model as vehicle_model,
             'Fuel' as category, f.liters, f.cost, f.date, 
             ('Refueled ' || f.liters || ' liters') as notes
      FROM fuel_logs f
      JOIN vehicles v ON f.vehicle_id = v.id
    `);

    const otherExpenses = await query(`
      SELECT e.id, e.vehicle_id, v.registration_number, v.model as vehicle_model,
             e.type as category, NULL as liters, e.cost, e.date, e.notes
      FROM expenses e
      JOIN vehicles v ON e.vehicle_id = v.id
    `);

    const ledger = [...fuelLogs, ...otherExpenses];
    // Sort by date descending
    ledger.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(ledger);
  } catch (error) {
    console.error('Error fetching expenses ledger:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.logFuel = async (req, res) => {
  const { vehicle_id, trip_id, liters, cost, date } = req.body;

  if (!vehicle_id || liters === undefined || cost === undefined || !date) {
    return res.status(400).json({ message: 'Vehicle, liters, cost, and date are required' });
  }

  try {
    const vehicle = await get('SELECT id FROM vehicles WHERE id = ?', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const result = await run(
      'INSERT INTO fuel_logs (vehicle_id, trip_id, liters, cost, date) VALUES (?, ?, ?, ?, ?)',
      [vehicle_id, trip_id || null, liters, cost, date]
    );

    res.status(201).json({ message: 'Fuel log created successfully', logId: result.id });
  } catch (error) {
    console.error('Error logging fuel:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.logOtherExpense = async (req, res) => {
  const { vehicle_id, trip_id, type, cost, date, notes } = req.body;

  if (!vehicle_id || !type || cost === undefined || !date) {
    return res.status(400).json({ message: 'Vehicle, type, cost, and date are required' });
  }

  const validTypes = ['Tolls', 'Permits', 'Insurance', 'Other'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ message: `Invalid expense type. Must be one of: ${validTypes.join(', ')}` });
  }

  try {
    const vehicle = await get('SELECT id FROM vehicles WHERE id = ?', [vehicle_id]);
    if (!vehicle) {
      return res.status(404).json({ message: 'Vehicle not found' });
    }

    const result = await run(
      'INSERT INTO expenses (vehicle_id, trip_id, type, cost, date, notes) VALUES (?, ?, ?, ?, ?, ?)',
      [vehicle_id, trip_id || null, type, cost, date, notes || '']
    );

    res.status(201).json({ message: 'Expense logged successfully', expenseId: result.id });
  } catch (error) {
    console.error('Error logging expense:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
