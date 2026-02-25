const mongoose = require("mongoose");

const CheckSchema = new mongoose.Schema({
  linkId: { type: mongoose.Schema.Types.ObjectId, ref: "Link" },
  rawContent: String,
  diff: String,
  summary: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Check", CheckSchema);