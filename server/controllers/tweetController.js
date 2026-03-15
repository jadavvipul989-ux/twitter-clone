const Tweet = require('../models/Tweet');
const User = require('../models/User');

const populateTweet = (query) =>
  query
    .populate('user', 'name username profileImage isVerified')
    .populate('comments.user', 'name username profileImage')
    .populate('retweetedBy', 'name username');

// @desc  Get feed tweets
// @route GET /api/tweets/feed
exports.getFeed = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const ids = [...user.following, req.user._id];

    const tweets = await populateTweet(
      Tweet.find({ user: { $in: ids } }).sort({ createdAt: -1 }).limit(50)
    );
    res.json(tweets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get all tweets (explore)
// @route GET /api/tweets
exports.getAllTweets = async (req, res) => {
  try {
    const tweets = await populateTweet(Tweet.find().sort({ createdAt: -1 }).limit(50));
    res.json(tweets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Create tweet
// @route POST /api/tweets
exports.createTweet = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text && !req.file) return res.status(400).json({ message: 'Tweet needs content' });

    const tweet = await Tweet.create({
      user: req.user._id,
      text: text || '',
      image: req.file ? req.file.path : '',
    });

    const populated = await populateTweet(Tweet.findById(tweet._id));

    // Real-time: emit to followers
    const io = req.app.get('io');
    const author = await User.findById(req.user._id);
    author.followers.forEach((followerId) => {
      io.to(followerId.toString()).emit('newTweet', populated);
    });

    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Like / Unlike tweet
// @route PUT /api/tweets/:id/like
exports.likeTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) return res.status(404).json({ message: 'Tweet not found' });

    const idx = tweet.likes.indexOf(req.user._id);
    if (idx === -1) {
      tweet.likes.push(req.user._id);
    } else {
      tweet.likes.splice(idx, 1);
    }
    await tweet.save();

    const io = req.app.get('io');
    io.to(tweet.user.toString()).emit('tweetLiked', { tweetId: tweet._id, likes: tweet.likes });

    res.json({ likes: tweet.likes });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Retweet
// @route POST /api/tweets/:id/retweet
exports.retweet = async (req, res) => {
  try {
    const originalTweet = await Tweet.findById(req.params.id);
    if (!originalTweet) return res.status(404).json({ message: 'Tweet not found' });

    // Check if already retweeted
    const existing = await Tweet.findOne({
      user: req.user._id,
      isRetweet: true,
      originalTweet: originalTweet._id,
    });

    if (existing) {
      await existing.deleteOne();
      originalTweet.retweets = originalTweet.retweets.filter(
        (id) => id.toString() !== req.user._id.toString()
      );
      await originalTweet.save();
      return res.json({ message: 'Retweet removed', retweets: originalTweet.retweets });
    }

    const retweet = await Tweet.create({
      user: req.user._id,
      isRetweet: true,
      originalTweet: originalTweet._id,
      retweetedBy: req.user._id,
      text: originalTweet.text,
      image: originalTweet.image,
    });

    originalTweet.retweets.push(req.user._id);
    await originalTweet.save();

    const populated = await populateTweet(Tweet.findById(retweet._id));
    res.status(201).json({ retweet: populated, retweets: originalTweet.retweets });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Add comment
// @route POST /api/tweets/:id/comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment text required' });

    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) return res.status(404).json({ message: 'Tweet not found' });

    tweet.comments.push({ user: req.user._id, text });
    await tweet.save();

    const updated = await populateTweet(Tweet.findById(tweet._id));

    const io = req.app.get('io');
    io.to(tweet.user.toString()).emit('newComment', { tweetId: tweet._id });

    res.json(updated.comments);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Delete tweet
// @route DELETE /api/tweets/:id
exports.deleteTweet = async (req, res) => {
  try {
    const tweet = await Tweet.findById(req.params.id);
    if (!tweet) return res.status(404).json({ message: 'Tweet not found' });
    if (tweet.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await tweet.deleteOne();
    res.json({ message: 'Tweet deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get user tweets
// @route GET /api/tweets/user/:userId
exports.getUserTweets = async (req, res) => {
  try {
    const tweets = await populateTweet(
      Tweet.find({ user: req.params.userId }).sort({ createdAt: -1 })
    );
    res.json(tweets);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
