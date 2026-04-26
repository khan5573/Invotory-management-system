const Joi = require('joi');

const dateRangeQuerySchema = Joi.object({
  body: Joi.object().unknown(false),
  query: Joi.object({
    from: Joi.date().optional(),
    to: Joi.date().optional(),
  }).required(),
  params: Joi.object().unknown(false),
});

module.exports = { dateRangeQuerySchema };

