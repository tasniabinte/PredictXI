const mongoose = require("mongoose");

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true }, // "Liverpool"
    shortName: { type: String, required: true, trim: true, uppercase: true, maxlength: 4 }, // "LIV"
    league: { type: mongoose.Schema.Types.ObjectId, ref: "League", required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Team", teamSchema);