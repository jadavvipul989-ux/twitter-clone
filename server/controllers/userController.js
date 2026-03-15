const User = require('../models/User');

// @desc  Get user profile
// @route GET /api/users/:username
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username })
      .select('-password')
      .populate('followers', 'name username profileImage')
      .populate('following', 'name username profileImage');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Follow / Unfollow user
// @route PUT /api/users/:id/follow
exports.followUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: 'Cannot follow yourself' });

    const targetUser = await User.findById(req.params.id);
    const currentUser = await User.findById(req.user._id);

    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const isFollowing = targetUser.followers.includes(req.user._id);

    if (isFollowing) {
      targetUser.followers = targetUser.followers.filter((id) => id.toString() !== req.user._id.toString());
      currentUser.following = currentUser.following.filter((id) => id.toString() !== req.params.id);
    } else {
      targetUser.followers.push(req.user._id);
      currentUser.following.push(req.params.id);

      // Notify via socket
      const io = req.app.get('io');
      io.to(req.params.id).emit('newFollower', {
        follower: { _id: currentUser._id, name: currentUser.name, username: currentUser.username, profileImage: currentUser.profileImage },
      });
    }

    await targetUser.save();
    await currentUser.save();

    res.json({
      following: !isFollowing,
      followerCount: targetUser.followers.length,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Update profile
// @route PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, location, website, birthDate } = req.body;
    const updateData = { name, bio, location, website, birthDate };
    if (req.file) updateData.profileImage = req.file.path;

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Search users
// @route GET /api/users/search?q=query
exports.searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);

    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { name: { $regex: q, $options: 'i' } },
      ],
    })
      .select('name username profileImage bio isVerified followers')
      .limit(10);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc  Get suggested users (who to follow)
// @route GET /api/users/suggestions
exports.getSuggestions = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const users = await User.find({
      _id: { $nin: [...currentUser.following, req.user._id] },
    })
      .select('name username profileImage bio isVerified followers')
      .limit(5);

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
