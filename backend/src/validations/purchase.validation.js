const Joi = require('joi');

const createPurchaseSchema = Joi.object({
  body: Joi.object({
    vendorName: Joi.string().trim().max(200).allow('', null).optional(),
    invoiceNo: Joi.string().trim().max(120).allow('', null).optional(),
    purchasedAt: Joi.date().optional(),
    lines: Joi.array()
      .items(
        Joi.object({
          item: Joi.string().required(),
          qty: Joi.number().integer().min(1).required(),
          unitCost: Joi.number().min(0).required(),
        })
      )
      .min(1)
      .required(),
  }).required(),
  query: Joi.object().unknown(false),
  params: Joi.object().unknown(false),
});

const listPurchasesSchema = Joi.object({
  body: Joi.object().unknown(false),
  query: Joi.object({
    from: Joi.date().optional(),
    to: Joi.date().optional(),
    page: Joi.number().integer().min(1).default(1),
    limit: Joi.number().integer().min(1).max(200).default(20),
  }).required(),
  params: Joi.object().unknown(false),
});

module.exports = { createPurchaseSchema, listPurchasesSchema };

