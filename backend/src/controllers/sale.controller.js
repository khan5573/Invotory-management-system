const mongoose = require('mongoose');
const { Sale } = require('../models/Sale');
const { CatalogItem } = require('../models/CatalogItem');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');

const createSale = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { customerName, invoiceNo, soldAt, lines } = req.body;

    const itemIds = lines.map((l) => l.item);
    const items = await CatalogItem.find({ _id: { $in: itemIds } }).session(session);
    const itemMap = new Map(items.map((i) => [String(i._id), i]));

    let totalAmount = 0;
    let profitAmount = 0;
    const enrichedLines = [];

    for (const line of lines) {
      const it = itemMap.get(String(line.item));
      if (!it) throw new AppError('Invalid item in sale lines', 400, 'VALIDATION_ERROR');

      totalAmount += line.qty * line.unitPrice;

      const unitCostAtSale = it.purchasePrice || 0;
      profitAmount += line.qty * (line.unitPrice - unitCostAtSale);

      if (it.type === 'product') {
        if ((it.stockQty || 0) < line.qty) {
          throw new AppError(`Insufficient stock for ${it.name}`, 400, 'INSUFFICIENT_STOCK', {
            itemId: it._id,
            available: it.stockQty || 0,
            requested: line.qty,
          });
        }
        it.stockQty -= line.qty;
        await it.save({ session });
      }

      enrichedLines.push({
        item: it._id,
        qty: line.qty,
        unitPrice: line.unitPrice,
        unitCostAtSale,
      });
    }

    const sale = await Sale.create(
      [
        {
          customerName,
          invoiceNo,
          soldAt: soldAt || new Date(),
          lines: enrichedLines,
          totalAmount,
          profitAmount,
          createdBy: req.user._id,
        },
      ],
      { session }
    );

    await session.commitTransaction();
    res.status(201).json({ success: true, data: sale[0] });
  } catch (e) {
    await session.abortTransaction();
    throw e;
  } finally {
    session.endSession();
  }
});

const listSales = asyncHandler(async (req, res) => {
  const { from, to, page, limit } = req.query;
  const filter = {};
  if (from || to) filter.soldAt = {};
  if (from) filter.soldAt.$gte = new Date(from);
  if (to) filter.soldAt.$lte = new Date(to);

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Sale.find(filter).sort({ soldAt: -1 }).skip(skip).limit(limit).populate('lines.item'),
    Sale.countDocuments(filter),
  ]);

  res.json({ success: true, data: { items, total, page, limit } });
});

module.exports = { createSale, listSales };

