const mongoose = require("mongoose");

const ComplaintSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [2, "Name must be at least 2 characters"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
  },
  title: {
    type: String,
    required: [true, "Complaint title is required"],
    trim: true,
    minlength: [5, "Title must be at least 5 characters"],
  },
  description: {
    type: String,
    required: [true, "Description is required"],
    trim: true,
    minlength: [10, "Description must be at least 10 characters"],
  },
  category: {
    type: String,
    required: [true, "Category is required"],
    enum: [
      "Water Supply",
      "Electricity",
      "Roads & Infrastructure",
      "Sanitation & Garbage",
      "Public Safety",
      "Health Services",
      "Education",
      "Other",
    ],
  },
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true,
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Resolved", "Rejected"],
    default: "Pending",
  },
  // AI Analysis fields
  aiPriority: {
    type: String,
    enum: ["Low", "Medium", "High", "Critical"],
    default: null,
  },
  aiDepartment: {
    type: String,
    default: null,
  },
  aiSummary: {
    type: String,
    default: null,
  },
  aiResponse: {
    type: String,
    default: null,
  },
  // User reference (optional - set when logged-in user submits)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update `updatedAt` on save
ComplaintSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Complaint", ComplaintSchema);
