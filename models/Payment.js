const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  amount:    { type: Number, required: true },
  date:      { type: String, required: true },
  note:      { type: String, trim: true, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);
