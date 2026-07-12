const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * GET /api/dashboard
 * Returns consolidated KPI data for the dashboard page.
 * Accessible by all authenticated roles.
 */
router.get('/', authMiddleware, dashboardController.getDashboardKPIs);

module.exports = router;
