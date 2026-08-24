const express = require('express');
const User = require('../models/User');
const authMiddleware = require('../middleware/auth');
const router = express.Router();

// Get current user's data
router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId).select('-password');
  res.json(user);
});

// Toggle watchlist (add if not present, remove if present)
router.post('/watchlist/:movieId', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  const { movieId } = req.params;
  const index = user.watchlist.indexOf(movieId);
  if (index === -1) {
    user.watchlist.push(movieId);
  } else {
    user.watchlist.splice(index, 1);
  }
  await user.save();
  res.json({ watchlist: user.watchlist });
});

// Add/update a rating
router.post('/rating/:movieId', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  const { movieId } = req.params;
  const { score } = req.body;
  const existing = user.ratings.find((r) => r.movieId === movieId);
  if (existing) {
    existing.score = score;
  } else {
    user.ratings.push({ movieId, score });
  }
  await user.save();
  res.json({ ratings: user.ratings });
});

// Add a review
router.post('/review/:movieId', authMiddleware, async (req, res) => {
  const user = await User.findById(req.userId);
  const { movieId } = req.params;
  const { text } = req.body;
  user.reviews.push({ movieId, text });
  await user.save();
  res.json({ reviews: user.reviews });
});

module.exports = router;