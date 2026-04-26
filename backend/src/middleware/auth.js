const jwt = require('jsonwebtoken');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');
const { User } = require('../models/User');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new AppError('Unauthorized', 401, 'UNAUTHORIZED'));

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) return next(new AppError('Unauthorized', 401, 'UNAUTHORIZED'));
    if (user.isActive === false) return next(new AppError('Account disabled', 403, 'FORBIDDEN'));
    req.user = user;
    next();
  } catch (e) {
    return next(new AppError('Invalid or expired token', 401, 'UNAUTHORIZED'));
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role) return next(new AppError('Unauthorized', 401, 'UNAUTHORIZED'));
    if (!roles.includes(role)) return next(new AppError('Forbidden', 403, 'FORBIDDEN'));
    next();
  };
}

module.exports = { requireAuth, requireRole };

