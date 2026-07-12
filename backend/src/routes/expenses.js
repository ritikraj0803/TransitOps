const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const authMiddleware = require('../middleware/authMiddleware');
const rbacMiddleware = require('../middleware/rbacMiddleware');

// Get expense ledger - open to all authenticated roles (including read-only financial analyst)
router.get('/', authMiddleware, expenseController.getExpensesLedger);

// Log expenses - Fleet Manager and Driver are allowed to submit operational logs
router.post('/fuel', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), expenseController.logFuel);
router.post('/other', authMiddleware, rbacMiddleware(['fleet_manager', 'driver']), expenseController.logOtherExpense);

module.exports = router;
