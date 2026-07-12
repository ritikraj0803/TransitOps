const bcrypt = require('bcryptjs');
const { run, query, get, initSchema } = require('../config/db');

async function seed() {
  try {
    console.log('Starting database seeding...');
    
    // Initialize schema
    await initSchema();

    // 1. Seed Users
    const usersCount = await query('SELECT count(*) as count FROM users');
    if (usersCount[0].count === 0) {
      console.log('Seeding users...');
      const hashedPassword = bcrypt.hashSync('password123', 10);
      
      const seedUsers = [
        { email: 'manager@transitops.com', password: hashedPassword, name: 'Fred Fleet Manager', role: 'fleet_manager' },
        { email: 'driver@transitops.com', password: hashedPassword, name: 'Dan Driver', role: 'driver' },
        { email: 'safety@transitops.com', password: hashedPassword, name: 'Sam Safety Officer', role: 'safety_officer' },
        { email: 'analyst@transitops.com', password: hashedPassword, name: 'Fiona Financial Analyst', role: 'financial_analyst' }
      ];

      for (const u of seedUsers) {
        await run(
          'INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)',
          [u.email, u.password, u.name, u.role]
        );
      }
      console.log('Users seeded.');
    } else {
      console.log('Users already exist, skipping user seeding.');
    }

    // 2. Seed Vehicles
    const vehiclesCount = await query('SELECT count(*) as count FROM vehicles');
    let vIds = [];
    if (vehiclesCount[0].count === 0) {
      console.log('Seeding vehicles...');
      const seedVehicles = [
        { reg: 'V-01', model: 'Volvo FH16 Semi', type: 'Semi Truck', maxLoad: 15000, odometer: 120000, cost: 135000, status: 'Available' },
        { reg: 'V-02', model: 'Ford Transit Cargo Van', type: 'Van', maxLoad: 2000, odometer: 45000, cost: 42000, status: 'Available' },
        { reg: 'V-03', model: 'Isuzu NPR Box Truck', type: 'Box Truck', maxLoad: 6000, odometer: 85000, cost: 68000, status: 'In Shop' },
        { reg: 'V-04', model: 'Peterbilt 389 Flatbed', type: 'Flatbed', maxLoad: 10000, odometer: 150000, cost: 145000, status: 'On Trip' },
        { reg: 'V-05', model: 'Kenworth T680 Trailer', type: 'Trailer', maxLoad: 12000, odometer: 220000, cost: 125000, status: 'Retired' }
      ];

      for (const v of seedVehicles) {
        const res = await run(
          'INSERT INTO vehicles (registration_number, model, type, max_load_capacity, odometer, acquisition_cost, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          [v.reg, v.model, v.type, v.maxLoad, v.odometer, v.cost, v.status]
        );
        vIds.push(res.id);
      }
      console.log('Vehicles seeded.');
    } else {
      const existing = await query('SELECT id FROM vehicles');
      vIds = existing.map(e => e.id);
      console.log('Vehicles already exist, skipping vehicle seeding.');
    }

    // 3. Seed Drivers
    const driversCount = await query('SELECT count(*) as count FROM drivers');
    let dIds = [];
    if (driversCount[0].count === 0) {
      console.log('Seeding drivers...');
      
      // Let's find the user ID of driver@transitops.com to link it
      const driverUser = await get("SELECT id FROM users WHERE email = 'driver@transitops.com'");
      const driverUserId = driverUser ? driverUser.id : null;

      const seedDrivers = [
        { userId: driverUserId, name: 'John Doe', licNo: 'DL-98231', category: 'Class A CDL', expiry: '2028-10-10', contact: '555-0192', score: 95, status: 'Available' },
        { userId: null, name: 'Jane Smith', licNo: 'DL-88219', category: 'Class A CDL', expiry: '2027-04-12', contact: '555-0177', score: 98, status: 'On Trip' },
        { userId: null, name: 'Bob Expired', licNo: 'DL-11029', category: 'Class B CDL', expiry: '2025-01-01', contact: '555-0144', score: 88, status: 'Available' },
        { userId: null, name: 'Alice Suspended', licNo: 'DL-33421', category: 'Class A CDL', expiry: '2029-05-15', contact: '555-0111', score: 45, status: 'Suspended' },
        { userId: null, name: 'Charlie Driver', licNo: 'DL-55219', category: 'Class C CDL', expiry: '2028-12-31', contact: '555-0255', score: 92, status: 'Available' }
      ];

      for (const d of seedDrivers) {
        const res = await run(
          'INSERT INTO drivers (user_id, name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [d.userId, d.name, d.licNo, d.category, d.expiry, d.contact, d.score, d.status]
        );
        dIds.push(res.id);
      }
      console.log('Drivers seeded.');
    } else {
      const existing = await query('SELECT id FROM drivers');
      dIds = existing.map(e => e.id);
      console.log('Drivers already exist, skipping driver seeding.');
    }

    // 4. Seed Trips
    const tripsCount = await query('SELECT count(*) as count FROM trips');
    if (tripsCount[0].count === 0 && vIds.length >= 4 && dIds.length >= 2) {
      console.log('Seeding trips...');
      
      // Let's seed:
      // - 1 Dispatched trip (linking V-04 (index 3) and Jane Smith (index 1))
      // - 1 Completed trip (linking V-01 (index 0) and John Doe (index 0))
      // - 1 Draft trip (linking V-02 (index 1) and Charlie Driver (index 4))
      
      const seedTrips = [
        {
          source: 'Dallas, TX',
          destination: 'Houston, TX',
          vehicleId: vIds[3], // V-04 (On Trip)
          driverId: dIds[1],  // Jane Smith (On Trip)
          cargoWeight: 8500,
          plannedDistance: 240,
          revenue: 1500,
          status: 'Dispatched',
          startDate: '2026-07-10 08:00:00',
          endDate: null,
          finalOdo: null,
          fuelCons: null
        },
        {
          source: 'Chicago, IL',
          destination: 'Indianapolis, IN',
          vehicleId: vIds[0], // V-01 (Available)
          driverId: dIds[0],  // John Doe (Available)
          cargoWeight: 12000,
          plannedDistance: 185,
          revenue: 2200,
          status: 'Completed',
          startDate: '2026-07-08 09:00:00',
          endDate: '2026-07-08 13:30:00',
          finalOdo: 120185,
          fuelCons: 75.5
        },
        {
          source: 'New York, NY',
          destination: 'Philadelphia, PA',
          vehicleId: vIds[1], // V-02 (Available)
          driverId: dIds[4],  // Charlie Driver (Available)
          cargoWeight: 1500,
          plannedDistance: 95,
          revenue: 800,
          status: 'Draft',
          startDate: null,
          endDate: null,
          finalOdo: null,
          fuelCons: null
        }
      ];

      for (const t of seedTrips) {
        await run(
          `INSERT INTO trips (source, destination, vehicle_id, driver_id, cargo_weight, planned_distance, revenue, status, start_date, end_date, final_odometer, fuel_consumed)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [t.source, t.destination, t.vehicleId, t.driverId, t.cargoWeight, t.plannedDistance, t.revenue, t.status, t.startDate, t.endDate, t.finalOdo, t.fuelCons]
        );
      }
      console.log('Trips seeded.');
    } else {
      console.log('Trips already exist, skipping trip seeding.');
    }

    // 5. Seed Maintenance Logs
    const maintenanceCount = await query('SELECT count(*) as count FROM maintenance_logs');
    if (maintenanceCount[0].count === 0 && vIds.length >= 3) {
      console.log('Seeding maintenance logs...');
      const seedMaintenance = [
        { vehicleId: vIds[2], type: 'Engine Overhaul', date: '2026-07-11', cost: 3500, notes: 'Engine check light on. Replacing spark plugs and fuel injection nozzles.', status: 'Active' },
        { vehicleId: vIds[0], type: 'Tire Replacement', date: '2026-06-15', cost: 1200, notes: 'Replaced 4 rear tires.', status: 'Closed' }
      ];

      for (const m of seedMaintenance) {
        await run(
          'INSERT INTO maintenance_logs (vehicle_id, type, date, cost, notes, status) VALUES (?, ?, ?, ?, ?, ?)',
          [m.vehicleId, m.type, m.date, m.cost, m.notes, m.status]
        );
      }
      console.log('Maintenance logs seeded.');
    } else {
      console.log('Maintenance logs already exist, skipping maintenance seeding.');
    }

    // 6. Seed Fuel Logs & Expenses
    const fuelLogsCount = await query('SELECT count(*) as count FROM fuel_logs');
    if (fuelLogsCount[0].count === 0 && vIds.length >= 1) {
      console.log('Seeding fuel logs...');
      const seedFuel = [
        { vehicleId: vIds[0], liters: 150, cost: 225, date: '2026-07-01' },
        { vehicleId: vIds[0], liters: 180, cost: 270, date: '2026-07-05' },
        { vehicleId: vIds[1], liters: 45, cost: 67.5, date: '2026-07-06' }
      ];

      for (const f of seedFuel) {
        await run(
          'INSERT INTO fuel_logs (vehicle_id, liters, cost, date) VALUES (?, ?, ?, ?)',
          [f.vehicleId, f.liters, f.cost, f.date]
        );
      }
      console.log('Fuel logs seeded.');
    }

    const expensesCount = await query('SELECT count(*) as count FROM expenses');
    if (expensesCount[0].count === 0 && vIds.length >= 1) {
      console.log('Seeding general expenses...');
      const seedExpenses = [
        { vehicleId: vIds[0], type: 'Tolls', cost: 45.0, date: '2026-07-08', notes: 'Toll highway charges for Chicago-Indianapolis trip.' },
        { vehicleId: vIds[1], type: 'Insurance', cost: 350.0, date: '2026-07-01', notes: 'Monthly vehicle fleet insurance premium.' }
      ];

      for (const e of seedExpenses) {
        await run(
          'INSERT INTO expenses (vehicle_id, type, cost, date, notes) VALUES (?, ?, ?, ?, ?)',
          [e.vehicleId, e.type, e.cost, e.date, e.notes]
        );
      }
      console.log('Expenses seeded.');
    }

    console.log('Database seeding completed successfully.');
  } catch (error) {
    console.error('Seeding failed with error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  seed().then(() => process.exit(0));
}

module.exports = seed;
