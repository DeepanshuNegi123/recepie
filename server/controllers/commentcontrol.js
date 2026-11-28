const Comment = require('../models/comment');
const jwt = require('jsonwebtoken');

const addcomment = async (req, res) => {
  try {
    const { recipeId, text } = req.body;

    if (!recipeId || !text || !text.trim()) {
      return res.status(400).json({ error: 'recipeId and comment text are required.' });
    }

    let userId = req.user?.id;

    if (!userId) {
      const authheader = req.headers.authorization;
      if (!authheader) {
        return res.status(401).json({ message: 'Missing authorization header' });
      }

      const token = authheader.split(' ')[1];
      if (!token) {
        return res.status(401).json({ message: 'No token provided' });
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      userId = decoded?.id;
    }

    if (!userId) {
      return res.status(401).json({ message: 'Authentication required to post a comment' });
    }

    const comment = new Comment({
      recipeId,
      userId,
      text: text.trim()
    });

    await comment.save();
    const populated = await Comment.findById(comment._id).populate('userId', 'username');

    return res.status(201).json({
      success: true,
      message: 'Comment saved successfully',
      comment: populated
    });
  } catch (err) {
    console.error('Error adding comment:', err);
    return res.status(500).json({ error: err.message });
  }
};

const getcomment = async (req, res) => {
  try {
    const { recipeId } = req.params;

    const comments = await Comment.find({ recipeId })
      .populate('userId', 'username')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      message: 'Comments fetched successfully',
      comments: comments || []
    });
  } catch (err) {
    console.error('Error fetching comments:', err);
    return res.status(500).json({ error: err.message });
  }
};

module.exports = { getcomment, addcomment };
