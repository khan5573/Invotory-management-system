const express = require('express');
const { validate } = require('../middleware/validate');
const { registerSchema, loginSchema } = require('../validations/auth.validation');
const { register, login, me } = require('../controllers/auth.controller');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', requireAuth, me);

module.exports = { authRouter: router };

