const mongoose = require("mongoose");

const leagueSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // e.g. "Premier League"
    country: { type: String, required: true, trim: true }, // e.g. "England", or "Europe" for continental comps
    type: {
      type: String,
      enum: ["domestic", "continental"], // Premier League vs Champions League
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("League", leagueSchema);