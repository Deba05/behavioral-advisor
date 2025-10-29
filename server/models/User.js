const { Schema, model } = require("mongoose");

const UserSchema = new Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  income: { type: Number, required: true },
  goal: { type: String, required: true },
  riskTolerance: { type: String, enum: ["Low","Moderate","High"], default: "Moderate" },
}, { timestamps: true });

module.exports = model("User", UserSchema);
