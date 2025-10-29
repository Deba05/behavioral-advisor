const { Schema, model, Types } = require("mongoose");

const TransactionSchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["expense","invest"], required: true },
  amount: { type: Number, required: true },
  category: String,
  assetClass: { type: String, enum: ["equity","bond","cash"], default: "cash" },
  timestamp: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = model("Transaction", TransactionSchema);
