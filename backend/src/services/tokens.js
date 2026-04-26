const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

function signAccessToken(userId, role) {
  return jwt.sign({ role }, env.jwtSecret, { subject: String(userId), expiresIn: env.jwtExpiresIn });
}

module.exports = { signAccessToken };

