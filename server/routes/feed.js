const { Router } = require("express");
const Profile = require("../models/Profile");

const router = Router();

router.get("/:userId", async (req, res) => {
  const profile = await Profile.findOne({ userId: req.params.userId });
  const insights = [];

  if (profile && profile.behaviorScores) {
    const {
      discipline = 0,
      impulsivity = 0,
      riskDrift = 0,
    } = profile.behaviorScores;

    // 1) Very high impulsivity case
    if (impulsivity >= 80) {
      insights.push({
        title: "High impulsivity",
        message:
          "Reduce discretionary spending and automate SIPs to stabilize your behavior score.",
      });
    }

    // 2) Strong discipline (only if not highly impulsive)
    if (discipline >= 65 && impulsivity < 50) {
      insights.push({
        title: "Strong discipline",
        message:
          "You're managing money consistently. Consider increasing long-term investments slightly.",
      });
    }

    // 3) Portfolio risk drift (allocation not matching target risk)
    if (Math.abs(riskDrift) > 10) {
      insights.push({
        title: "Portfolio risk drift",
        message:
          "Your allocation has drifted away from your target risk. Use Rebalance to realign.",
      });
    }

    // 4) Default if nothing above triggered
    if (!insights.length) {
      insights.push({
        title: "Steady behavior",
        message:
          "Maintain your current plan and review your allocation after the next paycheck.",
      });
    }
  } else {
    insights.push({
      title: "No behavior data yet",
      message:
        "Complete onboarding and generate some transactions to see personalized insights.",
    });
  }

  res.json({ insights });
});

module.exports = router;



