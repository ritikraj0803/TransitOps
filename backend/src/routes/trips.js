const express = require('express');
const router = express.Router();
const tripController = require('../controllers/tripController');
const authMiddleware = require('../middleware/authMiddleware');
const rbacMiddleware = require('../middleware/rbacMiddleware');

// Get all trips (driver filter is handled internally inside controller)
router.get('/', authMiddleware, tripController.getAllTrips);

// Create trip - allowed for Driver and Fleet Manager
router.post('/', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), tripController.createTrip);

// Lifecycle actions - allowed for Driver and Fleet Manager
router.post('/:id/dispatch', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), tripController.dispatchTrip);
router.post('/:id/complete', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), tripController.completeTrip);
router.post('/:id/cancel', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), tripController.cancelTrip);

module.exports = router;
