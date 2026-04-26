const mongoose = require('mongoose');

const purchaseLineSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'CatalogItem', required: true },
    qty: { type: Number, required: true, min: 1 },
    unitCost: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const purchaseSchema = new mongoose.Schema(
  {
    vendorName: { type: String, trim: true, maxlength: 200 },
    invoiceNo: { type: String, trim: true, maxlength: 120 },
    purchasedAt: { type: Date, default: Date.now },
    lines: { type: [purchaseLineSchema], validate: (v) => Array.isArray(v) && v.length > 0 },
    totalCost: { type: Number, min: 0, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

purchaseSchema.index({ purchasedAt: -1 });

const Purchase = mongoose.model('Purchase', purchaseSchema);

module.exports = { Purchase };

