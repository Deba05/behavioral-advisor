const { Router } = require("express");
const axios = require("axios");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Profile = require("../models/Profile");
const { engineerFeatures, scoreBehavior } = require("../lib/behavior");

const router = Router();

router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const txns = await Transaction.find({ userId }).sort({ timestamp: 1 });
  const features = engineerFeatures(txns, user.income);

  const q = req.query || {};
  if (q.overspend) features.overspendRatio = parseFloat(q.overspend);
  if (q.gap) features.meanInvestGapDays = parseFloat(q.gap);

  const b = scoreBehavior(features);
  let tags = b.tags;

  if (process.env.ML_SERVICE_URL) {
    try {
      const resp = await axios.post(`${process.env.ML_SERVICE_URL}/classify`, features);
      if (resp.data?.tags?.length) tags = resp.data.tags;
    } catch {}
  }

  const profile = await Profile.findOneAndUpdate(
    { userId },
    { $set: { behaviorScores: { discipline: b.discipline, impulsivity: b.impulsivity, riskDrift: b.riskDrift }, tags } },
    { upsert: true, new: true }
  );

  res.json({ features, behavior: { discipline: b.discipline, impulsivity: b.impulsivity, riskDrift: b.riskDrift, tags }, profile });
});

module.exports = router;
