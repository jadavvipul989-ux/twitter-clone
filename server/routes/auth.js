const express = require('express');
const router = express.Router();
const { register, login, completeProfile, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.post('/register', register);
router.post('/login', login);
router.put('/complete-profile', protect, upload.single('profileImage'), completeProfile);
router.get('/me', protect, getMe);

module.exports = router;
