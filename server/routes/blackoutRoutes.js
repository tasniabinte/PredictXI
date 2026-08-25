const express = require("express");
const { getBlackouts, createBlackout, deleteBlackout } = require("../controllers/blackoutController");
const router = express.Router();
router.get("/", getBlackouts);
router.post("/", createBlackout);
router.delete("/:id", deleteBlackout);
module.exports = router;