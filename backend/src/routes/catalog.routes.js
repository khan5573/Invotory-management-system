const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  createCatalogItemSchema,
  listCatalogSchema,
  updateCatalogItemSchema,
} = require('../validations/catalog.validation');
const { createItem, listItems, updateItem } = require('../controllers/catalog.controller');

const router = express.Router();

router.use(requireAuth);

router.get('/', validate(listCatalogSchema), listItems);
router.post('/', requireRole('admin'), validate(createCatalogItemSchema), createItem);
router.patch('/:id', requireRole('admin'), validate(updateCatalogItemSchema), updateItem);

module.exports = { catalogRouter: router };

