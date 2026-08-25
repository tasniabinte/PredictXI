const User = require("../models/User");

// @route  GET /api/leaderboard
// @route  GET /api/leaderboard?limit=20
// Returns users ranked by points, highest first. Ties broken alphabetically
// so the order is stable/deterministic.
const getLeaderboard = async (req, res, next) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);

    const users = await User.find()
      .select("username points")
      .sort({ points: -1, username: 1 })
      .limit(limit);

    const ranked = users.map((u, i) => ({
      rank: i + 1,
      _id: u._id,
      username: u.username,
      points: u.points,
    }));

    res.status(200).json(ranked);
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeaderboard };