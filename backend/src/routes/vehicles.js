const express = require('express');
const router = express.Router();
const vehicleController = require('../controllers/vehicleController');
const authMiddleware = require('../middleware/authMiddleware');
const rbacMiddleware = require('../middleware/rbacMiddleware');

// Get all vehicles - allowed for all logged-in roles
router.get('/', authMiddleware, vehicleController.getAllVehicles);

// CRUD operations - allowed only for Fleet Manager
router.post('/', authMiddleware, rbacMiddleware(['fleet_manager']), vehicleController.createVehicle);
router.put('/:id', authMiddleware, rbacMiddleware(['fleet_manager']), vehicleController.updateVehicle);
router.delete('/:id', authMiddleware, rbacMiddleware(['fleet_manager']), vehicleController.deleteVehicle);

module.exports = router;
