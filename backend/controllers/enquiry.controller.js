const Enquiry = require('../models/Enquiry');
const { ENQUIRY_STATUSES } = require('../models/Enquiry');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const {
  requireFields,
  assertEmail,
  assertPhone,
  getPagination,
  escapeRegex,
  isFilled,
} = require('../utils/validate');

// POST /api/enquiries  (public — contact form)
const createEnquiry = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'phone', 'email', 'message']);
  assertEmail(req.body.email);
  assertPhone(req.body.phone);

  const enquiry = await Enquiry.create({
    name: String(req.body.name).trim(),
    phone: String(req.body.phone).trim(),
    email: String(req.body.email).trim().toLowerCase(),
    service: req.body.service ? String(req.body.service).trim() : 'Not specified',
    projectLocation: req.body.projectLocation ? String(req.body.projectLocation).trim() : '',
    message: String(req.body.message).trim(),
    source: req.body.source ? String(req.body.source).trim() : 'Website',
  });

  res.status(201).json({
    success: true,
    message: 'Thank you — your enquiry has been received. We will be in touch shortly.',
    data: { _id: enquiry._id, createdAt: enquiry.createdAt },
  });
});

// GET /api/enquiries  (protected)
const listEnquiries = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination({ ...req.query, limit: req.query.limit || 20 });
  const filter = {};

  if (isFilled(req.query.status) && req.query.status !== 'all') filter.status = req.query.status;
  if (isFilled(req.query.search)) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { phone: rx }, { projectLocation: rx }, { message: rx }];
  }

  const [items, total] = await Promise.all([
    Enquiry.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Enquiry.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// GET /api/enquiries/:id  (protected)
const getEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new HttpError(404, 'That enquiry could not be found');
  res.json({ success: true, data: enquiry });
});

// PUT /api/enquiries/:id  (protected)
const updateEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new HttpError(404, 'That enquiry could not be found');

  if (req.body.status !== undefined) {
    if (!ENQUIRY_STATUSES.includes(req.body.status)) {
      throw new HttpError(400, `Status must be one of: ${ENQUIRY_STATUSES.join(', ')}`);
    }
    enquiry.status = req.body.status;
  }
  if (req.body.notes !== undefined) enquiry.notes = String(req.body.notes).trim();

  await enquiry.save();
  res.json({ success: true, message: 'Enquiry updated', data: enquiry });
});

// DELETE /api/enquiries/:id  (protected)
const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) throw new HttpError(404, 'That enquiry could not be found');
  await enquiry.deleteOne();
  res.json({ success: true, message: 'Enquiry deleted' });
});

module.exports = { createEnquiry, listEnquiries, getEnquiry, updateEnquiry, deleteEnquiry };
