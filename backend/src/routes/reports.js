const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');

// Get analytics - open to all authenticated roles
router.get('/analytics', authMiddleware, reportController.getAnalytics);

module.exports = router;
