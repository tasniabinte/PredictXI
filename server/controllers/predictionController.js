const Prediction = require("../models/Prediction");
const Match = require("../models/Match");
const User = require("../models/User");

// Points awarded per prediction once a match is completed
const POINTS_EXACT_SCORE = 3; // predicted the exact scoreline
const POINTS_CORRECT_OUTCOME = 1; // got win/draw/lose right, but not the exact score

// Turns two scores into "home_win" / "draw" / "away_win"
const deriveOutcome = (homeScore, awayScore) => {
  if (homeScore > awayScore) return "home_win";
  if (homeScore < awayScore) return "away_win";
  return "draw";
};

// @route  POST /api/predictions/:matchId
// @access Private — requires login (see predictionRoutes.js)
// Creates a prediction, or updates it if the user already predicted this match
const submitPrediction = async (req, res, next) => {
  try {
    const { predictedHomeScore, predictedAwayScore } = req.body;

    if (predictedHomeScore === undefined || predictedAwayScore === undefined) {
      return res.status(400).json({ message: "predictedHomeScore and predictedAwayScore are required" });
    }
    if (predictedHomeScore < 0 || predictedAwayScore < 0) {
      return res.status(400).json({ message: "Scores can't be negative" });
    }

    const match = await Match.findById(req.params.matchId);
    if (!match) return res.status(404).json({ message: "Match not found" });

    // Editable until kickoff: block if the match has already started/finished,
    // checking both the stored status AND the actual clock time as a safety net
    if (match.status !== "upcoming" || new Date() >= new Date(match.matchDate)) {
      return res.status(400).json({ message: "Predictions are closed for this match" });
    }

    const predictedOutcome = deriveOutcome(predictedHomeScore, predictedAwayScore);

    const prediction = await Prediction.findOneAndUpdate(
      { user: req.user._id, match: match._id },
      { predictedHomeScore, predictedAwayScore, predictedOutcome },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json(prediction);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/predictions/me
// @access Private — all of the logged-in user's predictions
const getMyPredictions = async (req, res, next) => {
  try {
    const predictions = await Prediction.find({ user: req.user._id })
      .populate({
        path: "match",
        select: "homeTeam awayTeam league matchDate status homeScore awayScore",
        populate: [
          { path: "homeTeam", select: "name shortName" },
          { path: "awayTeam", select: "name shortName" },
          { path: "league", select: "name" },
        ],
      })
      .sort({ createdAt: -1 });

    res.status(200).json(predictions);
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/predictions/match/:matchId
// @access Private — the logged-in user's prediction for ONE specific match
// (used to pre-fill the edit form; returns null if they haven't predicted yet)
const getMyPredictionForMatch = async (req, res, next) => {
  try {
    const prediction = await Prediction.findOne({
      user: req.user._id,
      match: req.params.matchId,
    });
    res.status(200).json(prediction); // null is a valid, expected response here
  } catch (error) {
    next(error);
  }
};

// Called by matchController when a match transitions into "completed" with
// a final score. Scores every prediction made for that match:
//   - exact scoreline match  -> POINTS_EXACT_SCORE
//   - correct outcome only   -> POINTS_CORRECT_OUTCOME
//   - wrong                  -> 0
// Updates each Prediction (isCorrect, pointsAwarded) and credits the
// points onto the predicting user's running total.
const scoreMatchPredictions = async (match) => {
  const predictions = await Prediction.find({ match: match._id });
  if (predictions.length === 0) return;

  const actualOutcome = deriveOutcome(match.homeScore, match.awayScore);

  for (const prediction of predictions) {
    const exactScore =
      prediction.predictedHomeScore === match.homeScore &&
      prediction.predictedAwayScore === match.awayScore;
    const correctOutcome = prediction.predictedOutcome === actualOutcome;

    let points = 0;
    if (exactScore) points = POINTS_EXACT_SCORE;
    else if (correctOutcome) points = POINTS_CORRECT_OUTCOME;

    prediction.isCorrect = exactScore || correctOutcome;
    prediction.pointsAwarded = points;
    await prediction.save();

    if (points > 0) {
      await User.findByIdAndUpdate(prediction.user, { $inc: { points } });
    }
  }
};

module.exports = {
  submitPrediction,
  getMyPredictions,
  getMyPredictionForMatch,
  scoreMatchPredictions,
};