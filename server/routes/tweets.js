const express = require('express');
const router = express.Router();
const {
  getFeed,
  getAllTweets,
  createTweet,
  likeTweet,
  retweet,
  addComment,
  deleteTweet,
  getUserTweets,
} = require('../controllers/tweetController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/feed', protect, getFeed);
router.get('/', protect, getAllTweets);
router.post('/', protect, upload.single('image'), createTweet);
router.put('/:id/like', protect, likeTweet);
router.post('/:id/retweet', protect, retweet);
router.post('/:id/comment', protect, addComment);
router.delete('/:id', protect, deleteTweet);
router.get('/user/:userId', protect, getUserTweets);

module.exports = router;
