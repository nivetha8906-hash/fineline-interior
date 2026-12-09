const express = require('express');
const {
  listServices,
  getServiceBySlug,
  createService,
  updateService,
  deleteService,
} = require('../controllers/service.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/', listServices);
router.get('/slug/:slug', getServiceBySlug);
router.post('/', protect, createService);
router.put('/:id', protect, updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;
