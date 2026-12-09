const Testimonial = require('../models/Testimonial');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { deleteImage } = require('../utils/storage');
const { requireFields, getPagination, escapeRegex, isFilled } = require('../utils/validate');

// GET /api/testimonials  (public)
const listTestimonials = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination({ ...req.query, limit: req.query.limit || 50 });
  const filter = req.query.all === 'true' ? {} : { published: true };

  if (isFilled(req.query.search)) {
    const rx = new RegExp(escapeRegex(req.query.search.trim()), 'i');
    filter.$or = [{ name: rx }, { review: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Testimonial.find(filter).sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
    Testimonial.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// POST /api/testimonials  (protected)
const createTestimonial = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'review']);

  const testimonial = await Testimonial.create({
    name: String(req.body.name).trim(),
    location: req.body.location ? String(req.body.location).trim() : '',
    review: String(req.body.review).trim(),
    rating: Number(req.body.rating) || 5,
    photo: req.body.photo ? String(req.body.photo).trim() : '',
    projectType: req.body.projectType ? String(req.body.projectType).trim() : '',
    published: req.body.published !== undefined ? Boolean(req.body.published) : true,
    order: Number(req.body.order) || 0,
  });

  res.status(201).json({ success: true, message: 'Testimonial added', data: testimonial });
});

// PUT /api/testimonials/:id  (protected)
const updateTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) throw new HttpError(404, 'That testimonial could not be found');

  const previousPhoto = testimonial.photo;
  ['name', 'location', 'review', 'photo', 'projectType'].forEach((field) => {
    if (req.body[field] !== undefined) testimonial[field] = String(req.body[field] ?? '').trim();
  });
  if (req.body.rating !== undefined) testimonial.rating = Number(req.body.rating) || 5;
  if (req.body.published !== undefined) testimonial.published = Boolean(req.body.published);
  if (req.body.order !== undefined) testimonial.order = Number(req.body.order) || 0;

  await testimonial.save();
  if (req.body.photo && req.body.photo !== previousPhoto) deleteImage(previousPhoto);

  res.json({ success: true, message: 'Testimonial updated', data: testimonial });
});

// DELETE /api/testimonials/:id  (protected)
const deleteTestimonial = asyncHandler(async (req, res) => {
  const testimonial = await Testimonial.findById(req.params.id);
  if (!testimonial) throw new HttpError(404, 'That testimonial could not be found');
  const { photo } = testimonial;
  await testimonial.deleteOne();
  deleteImage(photo);
  res.json({ success: true, message: 'Testimonial deleted' });
});

module.exports = { listTestimonials, createTestimonial, updateTestimonial, deleteTestimonial };
