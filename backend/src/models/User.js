const mongoose = require('mongoose');

const USER_ROLES = ['admin', 'staff'];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 190 },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, default: 'staff' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);

module.exports = { User, USER_ROLES };

