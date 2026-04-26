const Joi = require('joi');

const registerSchema = Joi.object({
  body: Joi.object({
    name: Joi.string().trim().min(2).max(120).required(),
    email: Joi.string().trim().email().max(190).required(),
    password: Joi.string().min(8).max(72).required(),
    role: Joi.string().valid('admin', 'staff').optional(),
  }).required(),
  query: Joi.object().unknown(false),
  params: Joi.object().unknown(false),
});

const loginSchema = Joi.object({
  body: Joi.object({
    email: Joi.string().trim().email().max(190).required(),
    password: Joi.string().min(8).max(72).required(),
  }).required(),
  query: Joi.object().unknown(false),
  params: Joi.object().unknown(false),
});

module.exports = { registerSchema, loginSchema };

