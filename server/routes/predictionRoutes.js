const express = require("express");
const {
  submitPrediction,
  getMyPredictions,
  getMyPredictionForMatch,
} = require("../controllers/predictionController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every route here requires login — protect runs first on all of them
router.post("/:matchId", protect, submitPrediction);
router.get("/me", protect, getMyPredictions);
router.get("/match/:matchId", protect, getMyPredictionForMatch);

module.exports = router;