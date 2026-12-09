const Service = require('../models/Service');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { deleteImage } = require('../utils/storage');
const { uniqueSlug } = require('../utils/slugify');
const { requireFields, toArray } = require('../utils/validate');

// GET /api/services  (public)
const listServices = asyncHandler(async (req, res) => {
  const filter = req.query.all === 'true' ? {} : { published: true };
  const services = await Service.find(filter).sort({ order: 1, createdAt: 1 });
  res.json({ success: true, data: services });
});

// GET /api/services/slug/:slug  (public)
const getServiceBySlug = asyncHandler(async (req, res) => {
  const service = await Service.findOne({ slug: req.params.slug, published: true });
  if (!service) throw new HttpError(404, 'That service could not be found');
  res.json({ success: true, data: service });
});

// POST /api/services  (protected)
const createService = asyncHandler(async (req, res) => {
  requireFields(req.body, ['title', 'shortDescription', 'description', 'image']);
  const payload = {
    title: String(req.body.title).trim(),
    shortDescription: String(req.body.shortDescription).trim(),
    description: String(req.body.description).trim(),
    image: String(req.body.image).trim(),
    icon: req.body.icon ? String(req.body.icon).trim() : 'Home',
    features: toArray(req.body.features),
    startingPrice: req.body.startingPrice ? String(req.body.startingPrice).trim() : '',
    order: Number(req.body.order) || 0,
    published: req.body.published !== undefined ? Boolean(req.body.published) : true,
  };
  payload.slug = await uniqueSlug(Service, payload.title);

  const service = await Service.create(payload);
  res.status(201).json({ success: true, message: 'Service created', data: service });
});

// PUT /api/services/:id  (protected)
const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new HttpError(404, 'That service could not be found');

  const fields = ['title', 'shortDescription', 'description', 'image', 'icon', 'startingPrice'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) service[field] = String(req.body[field] ?? '').trim();
  });
  if (req.body.features !== undefined) service.features = toArray(req.body.features);
  if (req.body.order !== undefined) service.order = Number(req.body.order) || 0;
  if (req.body.published !== undefined) service.published = Boolean(req.body.published);

  const previousImage = service.image;
  if (req.body.title) service.slug = await uniqueSlug(Service, req.body.title, service._id);

  await service.save();
  if (req.body.image && req.body.image !== previousImage) deleteImage(previousImage);

  res.json({ success: true, message: 'Service updated', data: service });
});

// DELETE /api/services/:id  (protected)
const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findById(req.params.id);
  if (!service) throw new HttpError(404, 'That service could not be found');
  const { image } = service;
  await service.deleteOne();
  deleteImage(image);
  res.json({ success: true, message: 'Service deleted' });
});

module.exports = { listServices, getServiceBySlug, createService, updateService, deleteService };
