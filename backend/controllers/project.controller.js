const Project = require('../models/Project');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { deleteImage } = require('../utils/storage');
const { uniqueSlug } = require('../utils/slugify');
const {
  requireFields,
  getPagination,
  escapeRegex,
  isFilled,
  toArray,
} = require('../utils/validate');

const populate = { path: 'category', select: 'name slug' };

// .lean() bypasses toJSON, so drop the internal version key before responding.
const clean = (doc) => {
  if (!doc) return doc;
  const { __v, ...rest } = doc;
  return rest;
};

const shapeImages = (images) => {
  if (!images) return [];
  const list = Array.isArray(images) ? images : [images];
  return list
    .map((item) => (typeof item === 'string' ? { url: item, alt: '' } : item))
    .filter((item) => item && isFilled(item.url))
    .map((item) => ({ url: String(item.url).trim(), alt: String(item.alt || '').trim() }));
};

/** Builds the filter object shared by public and admin listings. */
const buildFilter = (query, { includeUnpublished = false } = {}) => {
  const filter = {};
  if (!includeUnpublished) filter.published = true;
  else if (query.published === 'true') filter.published = true;
  else if (query.published === 'false') filter.published = false;

  if (query.featured === 'true') filter.featured = true;
  if (isFilled(query.search)) {
    const rx = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: rx }, { location: rx }, { shortDescription: rx }, { style: rx }];
  }
  return filter;
};

// GET /api/projects  (public)
const listProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = buildFilter(req.query);

  if (isFilled(req.query.category) && req.query.category !== 'all') {
    const Category = require('../models/Category');
    const id = String(req.query.category);
    const or = [{ slug: id }];
    if (/^[a-f\d]{24}$/i.test(id)) or.push({ _id: id });
    const category = await Category.findOne({ $or: or });
    if (!category) {
      return res.json({
        success: true,
        data: [],
        pagination: { page, limit, total: 0, pages: 0 },
      });
    }
    filter.category = category._id;
  }

  const [items, total] = await Promise.all([
    Project.find(filter)
      .populate(populate)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean({ virtuals: true }),
    Project.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items.map(clean),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// GET /api/projects/slug/:slug  (public)
const getProjectBySlug = asyncHandler(async (req, res) => {
  const project = await Project.findOne({ slug: req.params.slug, published: true })
    .populate(populate)
    .lean({ virtuals: true });
  if (!project) throw new HttpError(404, 'That project could not be found');

  const related = await Project.find({
    _id: { $ne: project._id },
    category: project.category?._id,
    published: true,
  })
    .populate(populate)
    .sort({ order: 1, createdAt: -1 })
    .limit(3)
    .lean({ virtuals: true });

  res.json({ success: true, data: { project: clean(project), related: related.map(clean) } });
});

// GET /api/projects/admin  (protected)
const adminListProjects = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination({ ...req.query, limit: req.query.limit || 50 });
  const filter = buildFilter(req.query, { includeUnpublished: true });

  if (isFilled(req.query.category) && req.query.category !== 'all') {
    filter.category = req.query.category;
  }

  const [items, total] = await Promise.all([
    Project.find(filter)
      .populate(populate)
      .sort({ order: 1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

// GET /api/projects/admin/:id  (protected)
const adminGetProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id).populate(populate);
  if (!project) throw new HttpError(404, 'That project could not be found');
  res.json({ success: true, data: project });
});

/** Normalises a request body into project fields (shared by create/update). */
const normalise = async (body, existing = null) => {
  const payload = {};
  const textFields = [
    'title',
    'location',
    'area',
    'style',
    'duration',
    'client',
    'shortDescription',
    'description',
    'category',
    'coverImage',
    'beforeImage',
    'afterImage',
  ];
  textFields.forEach((field) => {
    if (body[field] !== undefined) payload[field] = String(body[field] ?? '').trim();
  });

  if (body.year !== undefined && body.year !== '') payload.year = Number(body.year);
  if (body.featured !== undefined) payload.featured = Boolean(body.featured);
  if (body.published !== undefined) payload.published = Boolean(body.published);
  if (body.order !== undefined) payload.order = Number(body.order) || 0;
  if (body.images !== undefined) payload.images = shapeImages(body.images);
  if (body.highlights !== undefined) payload.highlights = toArray(body.highlights);

  const titleForSlug = payload.title || existing?.title;
  if (titleForSlug && (!existing || payload.title)) {
    payload.slug = await uniqueSlug(Project, titleForSlug, existing?._id);
  }
  return payload;
};

// POST /api/projects  (protected)
const createProject = asyncHandler(async (req, res) => {
  requireFields(req.body, ['title', 'category', 'location', 'shortDescription', 'description', 'coverImage']);
  const payload = await normalise(req.body);
  const project = await Project.create(payload);
  await project.populate(populate);
  res.status(201).json({ success: true, message: 'Project created', data: project });
});

// PUT /api/projects/:id  (protected)
const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, 'That project could not be found');

  const payload = await normalise(req.body, project);
  const removedCover = payload.coverImage && payload.coverImage !== project.coverImage;
  const previousCover = project.coverImage;

  Object.assign(project, payload);
  await project.save();
  await project.populate(populate);

  if (removedCover) deleteImage(previousCover);

  res.json({ success: true, message: 'Project updated', data: project });
});

// DELETE /api/projects/:id  (protected)
const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, 'That project could not be found');

  const images = [project.coverImage, project.beforeImage, project.afterImage, ...project.images.map((i) => i.url)];
  await project.deleteOne();
  await Promise.all(images.filter(Boolean).map((url) => deleteImage(url)));

  res.json({ success: true, message: 'Project deleted' });
});

// PATCH /api/projects/:id/featured  (protected)
const toggleFeatured = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);
  if (!project) throw new HttpError(404, 'That project could not be found');
  project.featured = req.body.featured !== undefined ? Boolean(req.body.featured) : !project.featured;
  await project.save();
  await project.populate(populate);
  res.json({ success: true, data: project });
});

module.exports = {
  listProjects,
  getProjectBySlug,
  adminListProjects,
  adminGetProject,
  createProject,
  updateProject,
  deleteProject,
  toggleFeatured,
};
