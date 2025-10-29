const { Schema, model, Types } = require("mongoose");

const ProfileSchema = new Schema({
  userId: { type: Types.ObjectId, ref: "User", required: true, unique: true },
  behaviorScores: {
    discipline: { type: Number, default: 50 },
    impulsivity: { type: Number, default: 50 },
    riskDrift: { type: Number, default: 0 },
  },
  tags: [String],
  lastWeekDelta: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = model("Profile", ProfileSchema);
