const mongoose = require('mongoose');

const saleLineSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'CatalogItem', required: true },
    qty: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    unitCostAtSale: { type: Number, required: true, min: 0 }, // snapshot for profit report
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    customerName: { type: String, trim: true, maxlength: 200 },
    invoiceNo: { type: String, trim: true, maxlength: 120 },
    soldAt: { type: Date, default: Date.now },
    lines: { type: [saleLineSchema], validate: (v) => Array.isArray(v) && v.length > 0 },
    totalAmount: { type: Number, min: 0, default: 0 },
    profitAmount: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

saleSchema.index({ soldAt: -1 });

const Sale = mongoose.model('Sale', saleSchema);

module.exports = { Sale };

