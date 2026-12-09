const HttpError = require('./httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const PHONE_RE = /^[+]?[\d\s()-]{7,18}$/;

const isFilled = (value) =>
  value !== undefined && value !== null && String(value).trim().length > 0;

/** Throws a 400 with a readable message when a required field is missing. */
const requireFields = (body, fields) => {
  const missing = fields.filter((field) => !isFilled(body[field]));
  if (missing.length) {
    throw new HttpError(400, `Please provide: ${missing.join(', ')}`);
  }
};

const isEmail = (value) => EMAIL_RE.test(String(value || '').trim());
const isPhone = (value) => PHONE_RE.test(String(value || '').trim());

const assertEmail = (value, label = 'email address') => {
  if (!isEmail(value)) throw new HttpError(400, `Please enter a valid ${label}`);
};

const assertPhone = (value) => {
  const digits = String(value || '').replace(/\D/g, '');
  if (!isPhone(value) || digits.length < 7 || digits.length > 15) {
    throw new HttpError(400, 'Please enter a valid phone number');
  }
};

const toArray = (value) => {
  if (Array.isArray(value)) return value.filter(isFilled).map((v) => String(v).trim());
  if (isFilled(value)) return [String(value).trim()];
  return [];
};

/** Reads a page/limit pair from a query string with sane bounds. */
const getPagination = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 12));
  return { page, limit, skip: (page - 1) * limit };
};

const escapeRegex = (value = '') => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

module.exports = {
  isFilled,
  isEmail,
  isPhone,
  requireFields,
  assertEmail,
  assertPhone,
  toArray,
  getPagination,
  escapeRegex,
};
