const { Schema, model, Types } = require("mongoose");

const PortfolioSchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true },
  allocations: { stocks: Number, bonds: Number, cash: Number },
  rationale: String,
  version: { type: Number, default: 1 },
}, { timestamps: true });

module.exports = model("Portfolio", PortfolioSchema);
