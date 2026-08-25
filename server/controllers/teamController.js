const Team = require("../models/Team");

// @route  GET /api/teams
// Supports /api/teams?league=<leagueId> to filter by league
const getTeams = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.league) filter.league = req.query.league;

    const teams = await Team.find(filter).populate("league", "name").sort({ name: 1 });
    res.status(200).json(teams);
  } catch (error) {
    next(error);
  }
};

module.exports = { getTeams };