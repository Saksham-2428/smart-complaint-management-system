const express = require("express");
const router = express.Router();
const { analyzeComplaint, analyzeAndSave } = require("../controllers/aiController");
const { protect } = require("../middleware/authMiddleware");

// POST /api/ai/analyze  - Analyze complaint text
router.post("/analyze", analyzeComplaint);

// POST /api/ai/analyze/:id  - Analyze and save to existing complaint (protected)
router.post("/analyze/:id", protect, analyzeAndSave);

module.exports = router;
