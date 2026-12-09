const express = require('express');
const { uploadImages } = require('../controllers/upload.controller');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', protect, upload.array('images', 10), uploadImages);

module.exports = router;
