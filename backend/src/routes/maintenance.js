const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const authMiddleware = require('../middleware/authMiddleware');
const rbacMiddleware = require('../middleware/rbacMiddleware');

// Get all maintenance logs - all roles can view
router.get('/', authMiddleware, maintenanceController.getAllMaintenanceLogs);

// Log and Close maintenance - only Fleet Manager
router.post('/', authMiddleware, rbacMiddleware(['fleet_manager']), maintenanceController.createMaintenanceLog);
router.put('/:id/close', authMiddleware, rbacMiddleware(['fleet_manager']), maintenanceController.closeMaintenanceLog);

module.exports = router;
