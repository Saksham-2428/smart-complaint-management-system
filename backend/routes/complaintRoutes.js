const express = require("express");
const router = express.Router();
const {
  addComplaint,
  getAllComplaints,
  getComplaintById,
  updateComplaintStatus,
  deleteComplaint,
  searchByLocation,
} = require("../controllers/complaintController");
const { protect } = require("../middleware/authMiddleware");

// GET /api/complaints/search?location=xxx  (must be before /:id)
router.get("/search", searchByLocation);

// GET /api/complaints  - Get all complaints
router.get("/", getAllComplaints);

// POST /api/complaints  - Add complaint (public)
router.post("/", addComplaint);

// GET /api/complaints/:id  - Get single complaint
router.get("/:id", getComplaintById);

// PUT /api/complaints/:id  - Update status (protected)
router.put("/:id", protect, updateComplaintStatus);

// DELETE /api/complaints/:id  - Delete complaint (protected)
router.delete("/:id", protect, deleteComplaint);

module.exports = router;
