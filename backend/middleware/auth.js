const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Verifies the `Authorization: Bearer <token>` header, loads the admin from
 * the database and attaches it to the request. Every protected route uses it,
 * and the admin document must still exist (revoked accounts lose access
 * immediately, not when their token expires).
 */
const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) throw new HttpError(401, 'Not authorised — please sign in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'Your session has expired — please sign in again');
  }

  const admin = await Admin.findById(payload.id);
  if (!admin) throw new HttpError(401, 'This account no longer has access');

  req.admin = admin;
  next();
});

/** Role gate, e.g. authorize('admin') for destructive actions. */
const authorize = (...roles) => (req, _res, next) => {
  if (!req.admin || !roles.includes(req.admin.role)) {
    return next(new HttpError(403, 'You do not have permission to do that'));
  }
  return next();
};

module.exports = { protect, authorize };
