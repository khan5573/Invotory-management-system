const bcrypt = require('bcryptjs');
const { User } = require('../models/User');
const { AppError } = require('../utils/AppError');
const { signAccessToken } = require('../services/tokens');
const { asyncHandler } = require('../utils/asyncHandler');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email });
  if (exists) throw new AppError('Email already in use', 409, 'CONFLICT');

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    role: role || 'staff',
  });

  const token = signAccessToken(user._id, user.role);
  res.status(201).json({
    success: true,
    data: {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');
  if (user.isActive === false) throw new AppError('Account disabled', 403, 'FORBIDDEN');

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');

  const token = signAccessToken(user._id, user.role);
  res.json({
    success: true,
    data: {
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

module.exports = { register, login, me };

