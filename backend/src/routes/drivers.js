const express = require('express');
const router = express.Router();
const driverController = require('../controllers/driverController');
const authMiddleware = require('../middleware/authMiddleware');
const rbacMiddleware = require('../middleware/rbacMiddleware');

// Get all drivers - allowed for all logged-in users
router.get('/', authMiddleware, driverController.getAllDrivers);

// CRUD operations - allowed for Fleet Manager and Safety Officer (except DELETE, which is Fleet Manager only)
router.post('/', authMiddleware, rbacMiddleware(['fleet_manager', 'safety_officer']), driverController.createDriver);
router.put('/:id', authMiddleware, rbacMiddleware(['fleet_manager', 'safety_officer']), driverController.updateDriver);
router.delete('/:id', authMiddleware, rbacMiddleware(['fleet_manager']), driverController.deleteDriver);

module.exports = router;
