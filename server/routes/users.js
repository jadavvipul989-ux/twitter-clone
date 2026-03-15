const express = require('express');
const router = express.Router();
const {
  getProfile,
  followUser,
  updateProfile,
  searchUsers,
  getSuggestions,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/search', protect, searchUsers);
router.get('/suggestions', protect, getSuggestions);
router.get('/:username', protect, getProfile);
router.put('/:id/follow', protect, followUser);
router.put('/profile/update', protect, upload.single('profileImage'), updateProfile);

module.exports = router;
