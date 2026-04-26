const Joi = require('joi');

const createCatalogItemSchema = Joi.object({
  body: Joi.object({
    type: Joi.string().valid('product', 'service').required(),
    name: Joi.string().trim().min(2).max(200).required(),
    sku: Joi.string().trim().max(80).allow('', null).optional(),
    unit: Joi.string().trim().max(40).optional(),
    purchasePrice: Joi.number().min(0).optional(),
    salePrice: Joi.number().min(0).optional(),
    stockQty: Joi.number().min(0).optional(),
    isActive: Joi.boolean().optional(),
  }).required(),
  query: Joi.object().unknown(false),
  params: Joi.object().unknown(false),
});

const listCatalogSchema = Joi.object({
  body: Joi.object().unknown(false),
  query: Joi.object({
    type: Joi.string().valid('product', 'service').optional(),
    q: Joi.string().trim().max(200).optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(200).default(20),
  }).required(),
  params: Joi.object().unknown(false),
});

const updateCatalogItemSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(200).optional(),
    sku: Joi.string().trim().max(80).allow('', null).optional(),
    unit: Joi.string().trim().max(40).optional(),
    purchasePrice: Joi.number().min(0).optional(),
    salePrice: Joi.number().min(0).optional(),
    stockQty: Joi.number().min(0).optional(),
    isActive: Joi.boolean().optional(),
  })
    .min(1)
    .required(),
  query: Joi.object().unknown(false),
  params: Joi.object({ id: Joi.string().required() }).required(),
});

module.exports = { createCatalogItemSchema, listCatalogSchema, updateCatalogItemSchema };

