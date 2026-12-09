const express = require('express');
const {
  listProjects,
  getProjectBySlug,
  adminListProjects,
  adminGetProject,
  createProject,
  updateProject,
  deleteProject,
  toggleFeatured,
} = require('../controllers/project.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public
router.get('/', listProjects);
router.get('/slug/:slug', getProjectBySlug);

// Admin
router.get('/admin', protect, adminListProjects);
router.get('/admin/:id', protect, adminGetProject);
router.post('/', protect, createProject);
router.put('/:id', protect, updateProject);
router.patch('/:id/featured', protect, toggleFeatured);
router.delete('/:id', protect, deleteProject);

module.exports = router;
