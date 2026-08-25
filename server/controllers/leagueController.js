const League = require("../models/League");

// @route  GET /api/leagues
const getLeagues = async (req, res, next) => {
  try {
    const leagues = await League.find().sort({ name: 1 });
    res.status(200).json(leagues);
  } catch (error) {
    next(error);
  }
};

module.exports = { getLeagues };