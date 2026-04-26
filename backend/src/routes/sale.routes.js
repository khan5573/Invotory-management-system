const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createSaleSchema, listSalesSchema } = require('../validations/sale.validation');
const { createSale, listSales } = require('../controllers/sale.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/', validate(listSalesSchema), listSales);
router.post('/', requireRole('admin', 'staff'), validate(createSaleSchema), createSale);

module.exports = { saleRouter: router };

