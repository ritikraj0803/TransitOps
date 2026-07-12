const { query, get } = require('../config/db');

/**
 * GET /api/dashboard
 * Returns a single consolidated response for all KPIs needed by the Dashboard page.
 * This prevents the frontend from making 4+ separate API calls on load.
 *
 * Response shape:
 * {
 *   vehicles: { total, active, available, onTrip, inShop, retired, utilizationRate },
 *   drivers:  { total, available, onTrip, offDuty, suspended, expiredLicense, onDuty },
 *   trips:    { total, draft, dispatched, completed, cancelled },
 *   recentTrips: [ ...last 5 trips with vehicle + driver names ],
 *   alerts: [ ...actionable alerts ]
 * }
 */
exports.getDashboardKPIs = async (req, res) => {
  try {
    // ── Vehicle stats ──────────────────────────────────────────────────────
    const vehicleStats = await get(`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status != 'Retired' THEN 1 END) as active,
        COUNT(CASE WHEN status = 'Available' THEN 1 END) as available,
        COUNT(CASE WHEN status = 'On Trip'  THEN 1 END) as on_trip,
        COUNT(CASE WHEN status = 'In Shop'  THEN 1 END) as in_shop,
        COUNT(CASE WHEN status = 'Retired'  THEN 1 END) as retired
      FROM vehicles
    `);

    const activeVehicles = vehicleStats.active || 1; // prevent div/0
    const utilizationRate = Math.round(((vehicleStats.on_trip || 0) / activeVehicles) * 100);

    // ── Driver stats ───────────────────────────────────────────────────────
    const today = new Date().toISOString().split('T')[0];

    const driverStats = await get(`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'Available'  THEN 1 END) as available,
        COUNT(CASE WHEN status = 'On Trip'    THEN 1 END) as on_trip,
        COUNT(CASE WHEN status = 'Off Duty'   THEN 1 END) as off_duty,
        COUNT(CASE WHEN status = 'Suspended'  THEN 1 END) as suspended,
        COUNT(CASE WHEN license_expiry_date < ? THEN 1 END) as expired_license
      FROM drivers
    `, [today]);

    const driversOnDuty = (driverStats.available || 0) + (driverStats.on_trip || 0);

    // ── Trip stats ─────────────────────────────────────────────────────────
    const tripStats = await get(`
      SELECT
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'Draft'       THEN 1 END) as draft,
        COUNT(CASE WHEN status = 'Dispatched'  THEN 1 END) as dispatched,
        COUNT(CASE WHEN status = 'Completed'   THEN 1 END) as completed,
        COUNT(CASE WHEN status = 'Cancelled'   THEN 1 END) as cancelled
      FROM trips
    `);

    // ── Recent 5 trips ─────────────────────────────────────────────────────
    const recentTrips = await query(`
      SELECT
        t.id, t.source, t.destination, t.status, t.revenue,
        t.cargo_weight, t.planned_distance, t.created_at,
        v.registration_number, v.model as vehicle_model,
        d.name as driver_name
      FROM trips t
      JOIN vehicles v ON t.vehicle_id = v.id
      JOIN drivers  d ON t.driver_id  = d.id
      ORDER BY t.created_at DESC
      LIMIT 5
    `);

    // ── Alerts ─────────────────────────────────────────────────────────────
    const alerts = [];

    // Vehicles currently in shop
    const inShopVehicles = await query(
      "SELECT registration_number, model FROM vehicles WHERE status = 'In Shop'"
    );
    inShopVehicles.forEach(v => {
      alerts.push({
        type: 'warning',
        category: 'vehicle',
        message: `${v.registration_number} (${v.model}) is currently In Shop`,
      });
    });

    // Drivers with expired licences
    const expiredDrivers = await query(
      'SELECT name, license_number, license_expiry_date FROM drivers WHERE license_expiry_date < ?',
      [today]
    );
    expiredDrivers.forEach(d => {
      alerts.push({
        type: 'danger',
        category: 'driver',
        message: `Driver ${d.name} (${d.license_number}) has an expired licence (${d.license_expiry_date})`,
      });
    });

    // Suspended drivers
    const suspendedDrivers = await query(
      "SELECT name, license_number FROM drivers WHERE status = 'Suspended'"
    );
    suspendedDrivers.forEach(d => {
      alerts.push({
        type: 'danger',
        category: 'driver',
        message: `Driver ${d.name} (${d.license_number}) is Suspended`,
      });
    });

    // ── Compose response ───────────────────────────────────────────────────
    res.json({
      vehicles: {
        total:           vehicleStats.total      || 0,
        active:          vehicleStats.active     || 0,
        available:       vehicleStats.available  || 0,
        onTrip:          vehicleStats.on_trip    || 0,
        inShop:          vehicleStats.in_shop    || 0,
        retired:         vehicleStats.retired    || 0,
        utilizationRate,
      },
      drivers: {
        total:          driverStats.total          || 0,
        available:      driverStats.available      || 0,
        onTrip:         driverStats.on_trip        || 0,
        offDuty:        driverStats.off_duty       || 0,
        suspended:      driverStats.suspended      || 0,
        expiredLicense: driverStats.expired_license || 0,
        onDuty:         driversOnDuty,
      },
      trips: {
        total:      tripStats.total      || 0,
        draft:      tripStats.draft      || 0,
        dispatched: tripStats.dispatched || 0,
        completed:  tripStats.completed  || 0,
        cancelled:  tripStats.cancelled  || 0,
      },
      recentTrips,
      alerts,
    });
  } catch (error) {
    console.error('Error building dashboard KPIs:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};
