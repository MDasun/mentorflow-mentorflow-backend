const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  title:     { type: String, required: true, trim: true },
  details:   { type: String, trim: true, default: "" },
  progress:  { type: Number, default: 0, min: 0, max: 100 },
  date:      { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model("ProgressUpdate", progressSchema);
