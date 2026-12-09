const express = require('express');
const { login, getMe, changePassword, updateProfile } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/password', protect, changePassword);
router.put('/profile', protect, updateProfile);

module.exports = router;
