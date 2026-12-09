const Category = require('../models/Category');
const Project = require('../models/Project');
const HttpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const { requireFields } = require('../utils/validate');
const { uniqueSlug } = require('../utils/slugify');

// GET /api/categories  (public)
const listCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  const counts = await Project.aggregate([
    { $match: { published: true } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = counts.reduce((acc, item) => ({ ...acc, [String(item._id)]: item.count }), {});

  res.json({
    success: true,
    data: categories.map((category) => ({
      ...category.toObject(),
      projectCount: countMap[String(category._id)] || 0,
    })),
  });
});

// POST /api/categories  (protected)
const createCategory = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name']);
  const category = await Category.create({
    name: String(req.body.name).trim(),
    slug: await uniqueSlug(Category, req.body.name),
    description: req.body.description ? String(req.body.description).trim() : '',
  });
  res.status(201).json({ success: true, message: 'Category created', data: category });
});

// PUT /api/categories/:id  (protected)
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'That category could not be found');

  if (req.body.name !== undefined) {
    category.name = String(req.body.name).trim();
    category.slug = await uniqueSlug(Category, category.name, category._id);
  }
  if (req.body.description !== undefined) category.description = String(req.body.description).trim();

  await category.save();
  res.json({ success: true, message: 'Category updated', data: category });
});

// DELETE /api/categories/:id  (protected)
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new HttpError(404, 'That category could not be found');

  const projectCount = await Project.countDocuments({ category: category._id });
  if (projectCount > 0) {
    throw new HttpError(
      400,
      `This category is used by ${projectCount} project${projectCount > 1 ? 's' : ''}. Move or delete them first.`
    );
  }

  await category.deleteOne();
  res.json({ success: true, message: 'Category deleted' });
});

module.exports = { listCategories, createCategory, updateCategory, deleteCategory };
