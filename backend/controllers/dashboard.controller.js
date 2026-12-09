const Project = require('../models/Project');
const Service = require('../models/Service');
const Testimonial = require('../models/Testimonial');
const Enquiry = require('../models/Enquiry');
const Category = require('../models/Category');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/stats  (protected)
const getDashboardStats = asyncHandler(async (_req, res) => {
  const [projects, services, testimonials, enquiries, categories, newEnquiries, featured] =
    await Promise.all([
      Project.countDocuments(),
      Service.countDocuments(),
      Testimonial.countDocuments(),
      Enquiry.countDocuments(),
      Category.countDocuments(),
      Enquiry.countDocuments({ status: 'New' }),
      Project.countDocuments({ featured: true }),
    ]);

  const statusGroups = await Enquiry.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = statusGroups.reduce(
    (acc, item) => ({ ...acc, [item._id]: item.count }),
    {}
  );

  const [recentEnquiries, recentProjects] = await Promise.all([
    Enquiry.find().sort({ createdAt: -1 }).limit(6).lean(),
    Project.find()
      .populate({ path: 'category', select: 'name slug' })
      .sort({ createdAt: -1 })
      .limit(4)
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      totals: {
        projects,
        services,
        testimonials,
        enquiries,
        categories,
        newEnquiries,
        featured,
      },
      enquiriesByStatus: {
        New: byStatus.New || 0,
        Contacted: byStatus.Contacted || 0,
        'In Progress': byStatus['In Progress'] || 0,
        Completed: byStatus.Completed || 0,
      },
      recentEnquiries,
      recentProjects,
    },
  });
});

module.exports = { getDashboardStats };
