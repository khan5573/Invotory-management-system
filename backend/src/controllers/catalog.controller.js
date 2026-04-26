const { CatalogItem } = require('../models/CatalogItem');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const createItem = asyncHandler(async (req, res) => {
  const payload = req.body;

  const doc = await CatalogItem.create({
    ...payload,
    stockQty: payload.type === 'service' ? 0 : payload.stockQty ?? 0,
    createdBy: req.user._id,
    updatedBy: req.user._id,
  });

  res.status(201).json({ success: true, data: doc });
});

const listItems = asyncHandler(async (req, res) => {
  const { type, q, page, limit } = req.query;

  const filter = {};
  if (type) filter.type = type;
  if (q) filter.name = { $regex: q, $options: 'i' };

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    CatalogItem.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    CatalogItem.countDocuments(filter),
  ]);

  res.json({ success: true, data: { items, total, page, limit } });
});

const updateItem = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const update = { ...req.body, updatedBy: req.user._id };

  const item = await CatalogItem.findById(id);
  if (!item) throw new AppError('Item not found', 404, 'NOT_FOUND');

  if (item.type === 'service' && update.stockQty !== undefined) update.stockQty = 0;

  Object.assign(item, update);
  await item.save();

  res.json({ success: true, data: item });
});

module.exports = { createItem, listItems, updateItem };

