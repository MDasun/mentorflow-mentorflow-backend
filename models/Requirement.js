const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  title:     { type: String, required: true, trim: true },
  details:   { type: String, trim: true, default: "" },
  cost:      { type: Number, default: 0 },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Requirement", requirementSchema);
