const Match = require("../models/Match");
const Team = require("../models/Team");
const League = require("../models/League");
const BlackoutPeriod = require("../models/BlackoutPeriod");
const { scoreMatchPredictions } = require("./predictionController");

// Checks whether a given match date falls inside any blackout period.
// International tournaments (League.type === "continental" with name containing
// "World Cup"/"Euro") are allowed through — everything else (domestic club matches
// and club continental competitions like Champions League) gets blocked.
const isBlockedByBlackout = async (matchDate) => {
  const blackouts = await BlackoutPeriod.find({
    startDate: { $lte: matchDate },
    endDate: { $gte: matchDate },
  });
  return blackouts.length > 0 ? blackouts[0] : null;
};

// @route  GET /api/matches
const getMatches = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.league) filter.league = req.query.league;

    const matches = await Match.find(filter)
      .populate("homeTeam", "name shortName")
      .populate("awayTeam", "name shortName")
      .populate("league", "name")
      .sort({ matchDate: 1 });

    res.status(200).json(matches);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/matches/:id
const getMatchById = async (req, res, next) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate("homeTeam", "name shortName")
      .populate("awayTeam", "name shortName")
      .populate("league", "name");
    if (!match) return res.status(404).json({ message: "Match not found" });
    res.status(200).json(match);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/matches
const createMatch = async (req, res, next) => {
  try {
    const { homeTeam, awayTeam, league, venue, matchDate } = req.body;

    if (!homeTeam || !awayTeam || !league || !venue || !matchDate) {
      return res.status(400).json({ message: "homeTeam, awayTeam, league, venue and matchDate are all required" });
    }
    if (homeTeam === awayTeam) {
      return res.status(400).json({ message: "A team cannot play itself" });
    }

    // Confirm both teams and the league actually exist in our seeded data —
    // this is what blocks unknown clubs/leagues, since IDs that don't exist
    // simply won't be found here.
    const [homeExists, awayExists, leagueExists] = await Promise.all([
      Team.findById(homeTeam),
      Team.findById(awayTeam),
      League.findById(league),
    ]);
    if (!homeExists || !awayExists) {
      return res.status(400).json({ message: "One or both teams were not found in our database" });
    }
    if (!leagueExists) {
      return res.status(400).json({ message: "League not found" });
    }

    // Enforce the blackout rule
    const blockingPeriod = await isBlockedByBlackout(new Date(matchDate));
    if (blockingPeriod) {
      return res.status(400).json({
        message: `Cannot schedule this match — it falls within "${blockingPeriod.name}" (${blockingPeriod.startDate.toDateString()} – ${blockingPeriod.endDate.toDateString()})`,
      });
    }

    const match = await Match.create({ homeTeam, awayTeam, league, venue, matchDate });
    const populated = await match.populate([
      { path: "homeTeam", select: "name shortName" },
      { path: "awayTeam", select: "name shortName" },
      { path: "league", select: "name" },
    ]);

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/matches/:id
const updateMatch = async (req, res, next) => {
  try {
    // If matchDate is being changed, re-check the blackout rule
    if (req.body.matchDate) {
      const blockingPeriod = await isBlockedByBlackout(new Date(req.body.matchDate));
      if (blockingPeriod) {
        return res.status(400).json({
          message: `Cannot reschedule into "${blockingPeriod.name}"`,
        });
      }
    }

    const previous = await Match.findById(req.params.id);
    if (!previous) return res.status(404).json({ message: "Match not found" });

    const match = await Match.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Score predictions exactly once: the moment status flips INTO "completed"
    // and a final score is present. Guarding on previous.status prevents
    // re-scoring (and re-crediting points) on later edits to the same match.
    const justCompleted = previous.status !== "completed" && match.status === "completed";
    if (justCompleted && match.homeScore != null && match.awayScore != null) {
      await scoreMatchPredictions(match);
    }

    res.status(200).json(match);
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/matches/:id
const deleteMatch = async (req, res, next) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) return res.status(404).json({ message: "Match not found" });
    res.status(200).json({ message: "Match deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMatches, getMatchById, createMatch, updateMatch, deleteMatch };