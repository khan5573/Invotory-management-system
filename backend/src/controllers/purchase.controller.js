const mongoose = require('mongoose');
const { Purchase } = require('../models/Purchase');
const { CatalogItem } = require('../models/CatalogItem');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const createPurchase = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { vendorName, invoiceNo, purchasedAt, lines } = req.body;

    const itemIds = lines.map((l) => l.item);
    const items = await CatalogItem.find({ _id: { $in: itemIds } }).session(session);
    const itemMap = new Map(items.map((i) => [String(i._id), i]));

    let totalCost = 0;
    for (const line of lines) {
      const it = itemMap.get(String(line.item));
      if (!it) throw new AppError('Invalid item in purchase lines', 400, 'VALIDATION_ERROR');
      totalCost += line.qty * line.unitCost;

      // Stock update only for products
      if (it.type === 'product') {
        it.stockQty = (it.stockQty || 0) + line.qty;
        // Optionally keep latest purchase price
        it.purchasePrice = line.unitCost;
        await it.save({ session });
      }
    }

    const purchase = await Purchase.create(
      [
        {
          vendorName,
          invoiceNo,
          purchasedAt: purchasedAt || new Date(),
          lines,
          totalCost,
          createdBy: req.user._id,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.status(201).json({ success: true, data: purchase[0] });
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
});

const listPurchases = asyncHandler(async (req, res) => {
  const { from, to, page, limit } = req.query;
  const filter = {};
  if (from || to) filter.purchasedAt = {};
  if (from) filter.purchasedAt.$gte = new Date(from);
  if (to) filter.purchasedAt.$lte = new Date(to);

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Purchase.find(filter).sort({ purchasedAt: -1 }).skip(skip).limit(limit).populate('lines.item'),
    Purchase.countDocuments(filter),
  ]);

  res.json({ success: true, data: { items, total, page, limit } });
});

module.exports = { createPurchase, listPurchases };

