/**
 * TransitOps Integration Test
 * Verifies the full workflow:
 * 1. Login as Fleet Manager
 * 2. Register a new vehicle
 * 3. Register a new driver
 * 4. Create a trip
 * 5. Dispatch the trip (vehicle & driver go "On Trip")
 * 6. Complete the trip (vehicle & driver revert to "Available")
 * 7. Create maintenance record (vehicle goes "In Shop")
 * 8. Close maintenance record (vehicle reverts to "Available")
 * 9. Verify business rules (expired license, cargo overload, suspended driver)
 */

const http = require('http');

const BASE = 'http://localhost:5000/api';
let TOKEN = '';
let vehicleId = null;
let driverId = null;
let tripId = null;
let maintenanceId = null;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const url = new URL(BASE + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}),
      },
    };

    const req = http.request(options, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch {
          resolve({ status: res.statusCode, body: raw });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(data);
    req.end();
  });
}

function pass(msg) { console.log(`  ✅ PASS: ${msg}`); }
function fail(msg) { console.error(`  ❌ FAIL: ${msg}`); process.exit(1); }
function info(msg) { console.log(`\n🔹 ${msg}`); }

async function run() {
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('     TransitOps Integration Test Suite');
  console.log('═══════════════════════════════════════════════════════════\n');

  // ── Step 1: Login as Fleet Manager ──────────────────────────────────────
  info('STEP 1: Login as Fleet Manager');
  const loginRes = await request('POST', '/auth/login', {
    email: 'manager@transitops.com',
    password: 'password123',
  });
  if (loginRes.status !== 200 || !loginRes.body.token) {
    fail(`Login failed — status ${loginRes.status}: ${JSON.stringify(loginRes.body)}`);
  }
  TOKEN = loginRes.body.token;
  pass(`Logged in as ${loginRes.body.user.name} (${loginRes.body.user.role})`);

  // ── Step 2: Register a new vehicle ──────────────────────────────────────
  info('STEP 2: Register new vehicle V-10');
  const vehRes = await request('POST', '/vehicles', {
    registration_number: 'V-10',
    model: 'Toyota Hilux',
    type: 'Box Truck',
    max_load_capacity: 1500,
    odometer: 1000,
    acquisition_cost: 32000,
    status: 'Available',
  }, TOKEN);
  if (vehRes.status !== 201) {
    // Vehicle may already exist from a previous run, try fetching it
    const getVeh = await request('GET', '/vehicles', null, TOKEN);
    const existing = getVeh.body.find(v => v.registration_number === 'V-10');
    if (existing) {
      vehicleId = existing.id;
      pass(`Vehicle V-10 already exists (id=${vehicleId}), using existing`);
    } else {
      fail(`Create vehicle failed — status ${vehRes.status}: ${JSON.stringify(vehRes.body)}`);
    }
  } else {
    vehicleId = vehRes.body.id;
    pass(`Vehicle V-10 registered successfully (id=${vehicleId})`);
  }

  // Verify vehicle status is Available
  const vehCheck = await request('GET', '/vehicles', null, TOKEN);
  const v10 = vehCheck.body.find(v => v.registration_number === 'V-10');
  if (!v10 || v10.status !== 'Available') fail(`V-10 is not Available (status=${v10?.status})`);
  pass(`V-10 status is "Available" ✓`);

  // ── Step 3: Register a new driver ───────────────────────────────────────
  info('STEP 3: Register new driver Michael Driver');
  const drvRes = await request('POST', '/drivers', {
    name: 'Michael Driver',
    license_number: 'DL-99001',
    license_category: 'Class A CDL',
    license_expiry_date: '2030-06-30',
    contact_number: '555-0100',
    safety_score: 95,
  }, TOKEN);
  if (drvRes.status !== 201) {
    // May exist from a previous run
    const getDrv = await request('GET', '/drivers', null, TOKEN);
    const existing = getDrv.body.find(d => d.license_number === 'DL-99001');
    if (existing) {
      driverId = existing.id;
      // Reset to Available if needed
      if (existing.status !== 'Available') {
        await request('PUT', `/drivers/${driverId}`, {
          name: existing.name,
          license_number: existing.license_number,
          license_category: existing.license_category,
          license_expiry_date: existing.license_expiry_date,
          contact_number: existing.contact_number,
          safety_score: existing.safety_score,
          status: 'Available',
        }, TOKEN);
      }
      pass(`Driver DL-99001 already exists (id=${driverId}), using existing`);
    } else {
      fail(`Create driver failed — status ${drvRes.status}: ${JSON.stringify(drvRes.body)}`);
    }
  } else {
    driverId = drvRes.body.id;
    pass(`Driver "Michael Driver" registered (id=${driverId})`);
  }

  // Verify driver is Available
  const drvCheck = await request('GET', '/drivers', null, TOKEN);
  const michael = drvCheck.body.find(d => d.id === driverId);
  if (!michael || michael.status !== 'Available') fail(`Driver is not Available (status=${michael?.status})`);
  pass(`Driver status is "Available" ✓`);

  // ── Step 4: Create a trip ───────────────────────────────────────────────
  info('STEP 4: Create trip — Houston, TX → Austin, TX');
  const tripRes = await request('POST', '/trips', {
    source: 'Houston, TX',
    destination: 'Austin, TX',
    vehicle_id: vehicleId,
    driver_id: driverId,
    cargo_weight: 1200,
    planned_distance: 160,
    revenue: 500,
  }, TOKEN);
  if (tripRes.status !== 201) fail(`Create trip failed — status ${tripRes.status}: ${JSON.stringify(tripRes.body)}`);
  tripId = tripRes.body.id;
  pass(`Trip created in Draft state (id=${tripId})`);
  if (tripRes.body.status !== 'Draft') fail(`Expected status=Draft, got ${tripRes.body.status}`);
  pass(`Trip status is "Draft" ✓`);

  // ── Step 5: Dispatch the trip ───────────────────────────────────────────
  info('STEP 5: Dispatch the trip');
  const dispRes = await request('POST', `/trips/${tripId}/dispatch`, null, TOKEN);
  if (dispRes.status !== 200) fail(`Dispatch failed — status ${dispRes.status}: ${JSON.stringify(dispRes.body)}`);
  pass(`Trip dispatched successfully`);

  // Verify vehicle is "On Trip"
  const vehAfterDispatch = await request('GET', '/vehicles', null, TOKEN);
  const v10AfterDisp = vehAfterDispatch.body.find(v => v.id === vehicleId);
  if (v10AfterDisp?.status !== 'On Trip') fail(`Expected V-10 to be "On Trip", got "${v10AfterDisp?.status}"`);
  pass(`Vehicle V-10 status changed to "On Trip" ✓`);

  // Verify driver is "On Trip"
  const drvAfterDispatch = await request('GET', '/drivers', null, TOKEN);
  const michaelAfterDisp = drvAfterDispatch.body.find(d => d.id === driverId);
  if (michaelAfterDisp?.status !== 'On Trip') fail(`Expected Michael to be "On Trip", got "${michaelAfterDisp?.status}"`);
  pass(`Driver status changed to "On Trip" ✓`);

  // ── Step 6: Complete the trip ───────────────────────────────────────────
  info('STEP 6: Complete the trip (finalOdometer=1160, fuelConsumed=56)');
  const compRes = await request('POST', `/trips/${tripId}/complete`, {
    final_odometer: 1160,
    fuel_consumed: 56,
    fuel_cost: 84,
  }, TOKEN);
  if (compRes.status !== 200) fail(`Complete trip failed — status ${compRes.status}: ${JSON.stringify(compRes.body)}`);
  pass(`Trip completed successfully`);

  // Verify vehicle is "Available" again with updated odometer
  const vehAfterComplete = await request('GET', '/vehicles', null, TOKEN);
  const v10AfterComp = vehAfterComplete.body.find(v => v.id === vehicleId);
  if (v10AfterComp?.status !== 'Available') fail(`Expected V-10 to be "Available", got "${v10AfterComp?.status}"`);
  pass(`Vehicle V-10 reverted to "Available" ✓`);
  if (v10AfterComp?.odometer !== 1160) fail(`Expected odometer=1160, got ${v10AfterComp?.odometer}`);
  pass(`Vehicle odometer updated to 1160 km ✓`);

  // Verify driver is "Available" again
  const drvAfterComplete = await request('GET', '/drivers', null, TOKEN);
  const michaelAfterComp = drvAfterComplete.body.find(d => d.id === driverId);
  if (michaelAfterComp?.status !== 'Available') fail(`Expected Michael to be "Available", got "${michaelAfterComp?.status}"`);
  pass(`Driver reverted to "Available" ✓`);

  // ── Step 7: Create maintenance record ──────────────────────────────────
  info('STEP 7: Create active maintenance record for V-10');
  const maintRes = await request('POST', '/maintenance', {
    vehicle_id: vehicleId,
    type: 'Oil Change',
    date: '2026-07-12',
    cost: 150,
    notes: 'Routine oil change.',
  }, TOKEN);
  if (maintRes.status !== 201) fail(`Create maintenance failed — status ${maintRes.status}: ${JSON.stringify(maintRes.body)}`);
  maintenanceId = maintRes.body.id;
  pass(`Maintenance record created (id=${maintenanceId})`);

  // Verify vehicle is "In Shop"
  const vehInShop = await request('GET', '/vehicles', null, TOKEN);
  const v10InShop = vehInShop.body.find(v => v.id === vehicleId);
  if (v10InShop?.status !== 'In Shop') fail(`Expected V-10 to be "In Shop", got "${v10InShop?.status}"`);
  pass(`Vehicle V-10 status changed to "In Shop" ✓`);

  // ── Step 8: Close maintenance record ───────────────────────────────────
  info('STEP 8: Close maintenance record');
  const closeRes = await request('PUT', `/maintenance/${maintenanceId}/close`, null, TOKEN);
  if (closeRes.status !== 200) fail(`Close maintenance failed — status ${closeRes.status}: ${JSON.stringify(closeRes.body)}`);
  pass(`Maintenance record closed successfully`);

  // Verify vehicle is back to "Available"
  const vehAfterMaint = await request('GET', '/vehicles', null, TOKEN);
  const v10AfterMaint = vehAfterMaint.body.find(v => v.id === vehicleId);
  if (v10AfterMaint?.status !== 'Available') fail(`Expected V-10 to be "Available", got "${v10AfterMaint?.status}"`);
  pass(`Vehicle V-10 reverted to "Available" after maintenance ✓`);

  // ── Step 9: Business Rule Verification ─────────────────────────────────
  info('STEP 9: Verifying Business Rules');

  // Rule A: Cargo weight exceeds max load capacity
  const overloadRes = await request('POST', '/trips', {
    source: 'Dallas, TX',
    destination: 'San Antonio, TX',
    vehicle_id: vehicleId,
    driver_id: driverId,
    cargo_weight: 99999, // Exceeds 1500 kg max
    planned_distance: 100,
    revenue: 200,
  }, TOKEN);
  if (overloadRes.status !== 400) fail(`Expected 400 for cargo overload, got ${overloadRes.status}`);
  pass(`Business Rule: Cargo exceeds max load → rejected with 400 ✓`);

  // Rule B: Expired license driver cannot be assigned
  // Find Bob Expired from seed data
  const allDrivers = await request('GET', '/drivers', null, TOKEN);
  const bobExpired = allDrivers.body.find(d => d.name === 'Bob Expired');
  if (!bobExpired) fail(`Could not find Bob Expired in seed data`);
  const expiredRes = await request('POST', '/trips', {
    source: 'Dallas, TX',
    destination: 'San Antonio, TX',
    vehicle_id: vehicleId,
    driver_id: bobExpired.id,
    cargo_weight: 100,
    planned_distance: 100,
    revenue: 200,
  }, TOKEN);
  if (expiredRes.status !== 400) fail(`Expected 400 for expired license, got ${expiredRes.status}`);
  pass(`Business Rule: Expired license driver → rejected with 400 ✓`);

  // Rule C: Suspended driver cannot be assigned
  const aliceSuspended = allDrivers.body.find(d => d.name === 'Alice Suspended');
  if (!aliceSuspended) fail(`Could not find Alice Suspended in seed data`);
  const suspendedRes = await request('POST', '/trips', {
    source: 'Dallas, TX',
    destination: 'San Antonio, TX',
    vehicle_id: vehicleId,
    driver_id: aliceSuspended.id,
    cargo_weight: 100,
    planned_distance: 100,
    revenue: 200,
  }, TOKEN);
  if (suspendedRes.status !== 400) fail(`Expected 400 for suspended driver, got ${suspendedRes.status}`);
  pass(`Business Rule: Suspended driver → rejected with 400 ✓`);

  // Rule D: Duplicate registration number is rejected
  const dupVehRes = await request('POST', '/vehicles', {
    registration_number: 'V-10',
    model: 'Duplicate Truck',
    type: 'Van',
    max_load_capacity: 1000,
    odometer: 0,
    acquisition_cost: 25000,
  }, TOKEN);
  if (dupVehRes.status !== 400) fail(`Expected 400 for duplicate registration, got ${dupVehRes.status}`);
  pass(`Business Rule: Duplicate registration number → rejected with 400 ✓`);

  // Rule E: Reports & analytics endpoint returns data
  const reportsRes = await request('GET', '/reports/analytics', null, TOKEN);
  if (reportsRes.status !== 200) fail(`Reports endpoint failed — status ${reportsRes.status}`);
  if (!reportsRes.body.overall || !reportsRes.body.vehicles) fail(`Reports data malformed`);
  pass(`Reports & Analytics endpoint returns valid data ✓`);
  console.log(`     Fleet Utilization: ${reportsRes.body.overall.utilization_rate}%`);
  console.log(`     Total Revenue:    $${reportsRes.body.overall.total_revenue}`);
  console.log(`     Total Fuel Cost:  $${reportsRes.body.overall.total_fuel_cost}`);

  // ── Summary ─────────────────────────────────────────────────────────────
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('     ALL TESTS PASSED ✅');
  console.log('     TransitOps business rules & workflow verified');
  console.log('═══════════════════════════════════════════════════════════\n');
}

run().catch(err => {
  console.error('\n❌ Unexpected test error:', err.message);
  process.exit(1);
});
