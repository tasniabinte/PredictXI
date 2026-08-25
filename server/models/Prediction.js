const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },

    predictedHomeScore: { type: Number, required: true, min: 0 },
    predictedAwayScore: { type: Number, required: true, min: 0 },

    // Derived automatically from the two scores above — never set directly by the client
    predictedOutcome: {
      type: String,
      enum: ["home_win", "draw", "away_win"],
      required: true,
    },

    // Filled in once the match finishes and scoring runs (built later, in Points & Rewards)
    isCorrect: { type: Boolean, default: null },
    pointsAwarded: { type: Number, default: null },
  },
  { timestamps: true }
);

// One prediction per user per match — this is what makes "editing" work:
// submitting again just updates the existing row instead of creating a duplicate.
predictionSchema.index({ user: 1, match: 1 }, { unique: true });

module.exports = mongoose.model("Prediction", predictionSchema);