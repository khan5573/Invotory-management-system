const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { dateRangeQuerySchema } = require('../validations/reports.validation');
const {
  salesReport,
  purchaseReport,
  profitReport,
  dashboardAnalytics,
} = require('../controllers/reports.controller');

const router = express.Router();

router.use(requireAuth);
router.use(requireRole('admin'));

router.get('/sales', validate(dateRangeQuerySchema), salesReport);
router.get('/purchases', validate(dateRangeQuerySchema), purchaseReport);
router.get('/profit', validate(dateRangeQuerySchema), profitReport);
router.get('/dashboard', dashboardAnalytics);

module.exports = { reportsRouter: router };

