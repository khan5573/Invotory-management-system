const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createPurchaseSchema, listPurchasesSchema } = require('../validations/purchase.validation');
const { createPurchase, listPurchases } = require('../controllers/purchase.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/', validate(listPurchasesSchema), listPurchases);
router.post('/', requireRole('admin', 'staff'), validate(createPurchaseSchema), createPurchase);

module.exports = { purchaseRouter: router };

