const { Sale } = require('../models/Sale');
const { Purchase } = require('../models/Purchase');
const { asyncHandler } = require('../utils/asyncHandler');

function buildDateFilter(field, from, to) {
  const filter = {};
  if (from || to) filter[field] = {};
  if (from) filter[field].$gte = new Date(from);
  if (to) filter[field].$lte = new Date(to);
  return filter;
}

const salesReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const filter = buildDateFilter('soldAt', from, to);

  const [summary] = await Sale.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        count: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' },
        profitAmount: { $sum: '$profitAmount' },
      },
    },
  ]);

  res.json({ success: true, data: summary || { count: 0, totalAmount: 0, profitAmount: 0 } });
});

const purchaseReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const filter = buildDateFilter('purchasedAt', from, to);

  const [summary] = await Purchase.aggregate([
    { $match: filter },
    { $group: { _id: null, count: { $sum: 1 }, totalCost: { $sum: '$totalCost' } } },
  ]);

  res.json({ success: true, data: summary || { count: 0, totalCost: 0 } });
});

const profitReport = asyncHandler(async (req, res) => {
  const { from, to } = req.query;
  const filter = buildDateFilter('soldAt', from, to);

  const [summary] = await Sale.aggregate([
    { $match: filter },
    {
      $group: {
        _id: null,
        revenue: { $sum: '$totalAmount' },
        profit: { $sum: '$profitAmount' },
      },
    },
  ]);

  res.json({ success: true, data: summary || { revenue: 0, profit: 0 } });
});

const dashboardAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const start = new Date(now);
  start.setDate(now.getDate() - 29);
  start.setHours(0, 0, 0, 0);

  const dailySales = await Sale.aggregate([
    { $match: { soldAt: { $gte: start, $lte: now } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$soldAt' } },
        revenue: { $sum: '$totalAmount' },
        profit: { $sum: '$profitAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dailyPurchases = await Purchase.aggregate([
    { $match: { purchasedAt: { $gte: start, $lte: now } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$purchasedAt' } },
        cost: { $sum: '$totalCost' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const [salesSummary] = await Sale.aggregate([
    { $match: { soldAt: { $gte: start, $lte: now } } },
    { $group: { _id: null, revenue: { $sum: '$totalAmount' }, profit: { $sum: '$profitAmount' } } },
  ]);

  const [purchaseSummary] = await Purchase.aggregate([
    { $match: { purchasedAt: { $gte: start, $lte: now } } },
    { $group: { _id: null, cost: { $sum: '$totalCost' } } },
  ]);

  res.json({
    success: true,
    data: {
      range: { from: start, to: now, days: 30 },
      kpis: {
        revenue: salesSummary?.revenue || 0,
        profit: salesSummary?.profit || 0,
        purchases: purchaseSummary?.cost || 0,
      },
      series: { dailySales, dailyPurchases },
    },
  });
});

module.exports = { salesReport, purchaseReport, profitReport, dashboardAnalytics };

