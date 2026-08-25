const BlackoutPeriod = require("../models/BlackoutPeriod");

// @route  GET /api/blackouts
const getBlackouts = async (req, res, next) => {
  try {
    const blackouts = await BlackoutPeriod.find().sort({ startDate: 1 });
    res.status(200).json(blackouts);
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/blackouts
// @access Will become admin-only once roles exist
const createBlackout = async (req, res, next) => {
  try {
    const { name, startDate, endDate, reason } = req.body;

    if (!name || !startDate || !endDate) {
      return res.status(400).json({ message: "name, startDate and endDate are required" });
    }
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({ message: "startDate must be before endDate" });
    }

    const blackout = await BlackoutPeriod.create({ name, startDate, endDate, reason });
    res.status(201).json(blackout);
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/blackouts/:id
const deleteBlackout = async (req, res, next) => {
  try {
    const blackout = await BlackoutPeriod.findByIdAndDelete(req.params.id);
    if (!blackout) return res.status(404).json({ message: "Blackout period not found" });
    res.status(200).json({ message: "Blackout period deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBlackouts, createBlackout, deleteBlackout };