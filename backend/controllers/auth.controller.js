const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { requireFields, assertEmail } = require('../utils/validate');

const signToken = (admin) =>
  jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  assertEmail(req.body.email);

  const admin = await Admin.findOne({ email: String(req.body.email).trim().toLowerCase() }).select(
    '+password'
  );

  // Same message for unknown email and wrong password so accounts can't be probed.
  if (!admin || !(await admin.matchPassword(String(req.body.password)))) {
    throw new HttpError(401, 'Incorrect email or password');
  }

  admin.lastLoginAt = new Date();
  await admin.save({ validateBeforeSave: false });

  res.json({
    success: true,
    data: { token: signToken(admin), admin: admin.toSafeJSON() },
  });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.admin.toSafeJSON() });
});

// PUT /api/auth/password
const changePassword = asyncHandler(async (req, res) => {
  requireFields(req.body, ['currentPassword', 'newPassword']);
  const { currentPassword, newPassword } = req.body;

  if (String(newPassword).length < 8) {
    throw new HttpError(400, 'New password must be at least 8 characters');
  }

  const admin = await Admin.findById(req.admin._id).select('+password');
  if (!(await admin.matchPassword(String(currentPassword)))) {
    throw new HttpError(400, 'Your current password is incorrect');
  }

  admin.password = String(newPassword);
  await admin.save();

  res.json({ success: true, message: 'Password updated' });
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name']);
  const admin = await Admin.findById(req.admin._id);
  admin.name = String(req.body.name).trim();
  await admin.save({ validateBeforeSave: false });
  res.json({ success: true, data: admin.toSafeJSON() });
});

module.exports = { login, getMe, changePassword, updateProfile };
