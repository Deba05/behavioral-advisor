const { Router } = require("express");
const Profile = require("../models/Profile");

const router = Router();

router.get("/:userId", async (req, res) => {
  const profile = await Profile.findOne({ userId: req.params.userId });
  const insights = [];
  if (profile) {
    const { discipline, impulsivity } = profile.behaviorScores || {};
    if (impulsivity > 60) insights.push({ title:"High impulsivity", message:"Reduce discretionary spending and automate SIPs to stabilize behavior score." });
    if (discipline > 70) insights.push({ title:"Strong discipline", message:"Consider increasing equity exposure by ~5% to target higher returns." });
    if (!insights.length) insights.push({ title:"Steady behavior", message:"Maintain current plan; review allocation after next paycheck." });
  } else {
    insights.push({ title:"No profile yet", message:"Complete onboarding and refresh the dashboard." });
  }
  res.json({ insights });
});

module.exports = router;
