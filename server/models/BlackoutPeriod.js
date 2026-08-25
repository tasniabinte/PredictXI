const mongoose = require("mongoose");

const blackoutPeriodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // "FIFA World Cup 2026"
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: { type: String, default: "International tournament window" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BlackoutPeriod", blackoutPeriodSchema);