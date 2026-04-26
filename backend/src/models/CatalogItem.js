const mongoose = require('mongoose');

const CATALOG_TYPES = ['product', 'service'];

const catalogItemSchema = new mongoose.Schema(
  {
    type: { type: String, enum: CATALOG_TYPES, required: true },
    name: { type: String, required: true, trim: true, maxlength: 200 },
    sku: { type: String, trim: true, maxlength: 80 },
    unit: { type: String, trim: true, maxlength: 40, default: 'pcs' },
    purchasePrice: { type: Number, min: 0, default: 0 }, // used for profit calc
    salePrice: { type: Number, min: 0, default: 0 },
    stockQty: { type: Number, min: 0, default: 0 }, // only meaningful for products
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

catalogItemSchema.index({ type: 1, name: 1 });
catalogItemSchema.index(
  { sku: 1 },
  { unique: true, partialFilterExpression: { sku: { $type: 'string', $ne: '' } } }
);

const CatalogItem = mongoose.model('CatalogItem', catalogItemSchema);

module.exports = { CatalogItem, CATALOG_TYPES };

