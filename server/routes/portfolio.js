const { Router } = require("express");
const User = require("../models/User");
const Profile = require("../models/Profile");
const Portfolio = require("../models/Portfolio");
const { baseAllocation, adjustForBehavior } = require("../lib/portfolio");

const router = Router();

router.post("/:userId/rebalance", async (req, res) => {
  const { userId } = req.params;
  const user = await User.findById(userId);
  const profile = await Profile.findOne({ userId });
  if (!user || !profile) return res.status(404).json({ error: "Not found" });

  const base = baseAllocation(user.riskTolerance);
  const { allocations, rationale } = adjustForBehavior(base, profile.behaviorScores);
  const saved = await Portfolio.create({ userId, allocations, rationale });
  res.json(saved);
});

module.exports = router;
