const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({
  studentId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title:       { type: String, required: true, trim: true },
  description: { type: String, trim: true, default: "" },
  totalPrice:  { type: Number, default: 0 },
  paidAmount:  { type: Number, default: 0 },
  progress:    { type: Number, default: 0, min: 0, max: 100 },
  status:      { type: String, enum: ["Pending", "In Progress", "Completed", "Paused"], default: "Pending" },
  deadline:    { type: String, default: "" }
}, { timestamps: true });

// Virtual: remaining amount
projectSchema.virtual("remaining").get(function () {
  return this.totalPrice - this.paidAmount;
});

projectSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("Project", projectSchema);
