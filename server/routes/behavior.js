const { Router } = require("express");
const axios = require("axios");
const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Profile = require("../models/Profile");
const { engineerFeatures, scoreBehavior } = require("../lib/behavior");

const router = Router();

router.get("/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    // 1) Build features from transactions
    const txns = await Transaction.find({ userId }).sort({ timestamp: 1 });
    const features = engineerFeatures(txns, user.income);

    // Optional what‑if overrides from query string
    const q = req.query || {};
    if (q.overspend) features.overspendRatio = parseFloat(q.overspend);
    if (q.gap) features.meanInvestGapDays = parseFloat(q.gap);

    // Debug: see what features you are scoring
    console.log("Behavior features for", userId, features);

    // 2) Score behavior with softer formula (updated in lib/behavior)
    const b = scoreBehavior(features);
    console.log("Behavior scores for", userId, b);

    let tags = b.tags;

    // 3) Optional: call ML service just to refine tags
    if (process.env.ML_SERVICE_URL) {
      try {
        const resp = await axios.post(
          `${process.env.ML_SERVICE_URL}/classify`,
          features
        );
        if (resp.data && Array.isArray(resp.data.tags) && resp.data.tags.length) {
          tags = resp.data.tags;
        }
      } catch (err) {
        console.error("ML service error:", err.message);
      }
    }

    // 4) Persist latest scores + tags to Profile
    const profile = await Profile.findOneAndUpdate(
      { userId },
      {
        $set: {
          behaviorScores: {
            discipline: b.discipline,
            impulsivity: b.impulsivity,
            riskDrift: b.riskDrift,
          },
          tags,
        },
      },
      { upsert: true, new: true }
    );

    // 5) Return to client
    return res.json({
      features,
      behavior: {
        discipline: b.discipline,
        impulsivity: b.impulsivity,
        riskDrift: b.riskDrift,
        tags,
      },
      profile,
    });
  } catch (err) {
    console.error("Behavior route error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;

