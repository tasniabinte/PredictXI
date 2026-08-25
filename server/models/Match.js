const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    homeTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    awayTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    league: { type: mongoose.Schema.Types.ObjectId, ref: "League", required: true },
    venue: { type: String, required: true, trim: true },
    matchDate: { type: Date, required: true },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming",
    },

    homeScore: { type: Number, default: null },
    awayScore: { type: Number, default: null },
    minute: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Match", matchSchema);