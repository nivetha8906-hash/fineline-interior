const express = require('express');
const {
  createEnquiry,
  listEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
} = require('../controllers/enquiry.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/', createEnquiry);
router.get('/', protect, listEnquiries);
router.get('/:id', protect, getEnquiry);
router.put('/:id', protect, updateEnquiry);
router.delete('/:id', protect, deleteEnquiry);

module.exports = router;
