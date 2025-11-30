const { Router } = require("express");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

const router = Router();

router.post("/seed", async (req, res) => {
  const { userId, persona = "Moderate" } = req.body || {};
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const now = new Date();
  const txs = [];

  for (let w = 12; w >= 0; w--) {
    const week = new Date(now.getTime() - w * 7 * 86400000);

    // 1) Expenses: different by persona
    const baseExpenseRatio =
      persona === "Impulsive"
        ? 0.80 // spends 80% of income
        : persona === "Disciplined"
        ? 0.45 // spends 45% of income
        : 0.60; // moderate ~60%

    const expense = Math.round((user.income * baseExpenseRatio) / 4);

    txs.push({
      userId,
      type: "expense",
      amount: expense,
      category: "essentials",
      timestamp: new Date(week),
    });

    // Impulsive gets random big spikes
    if (persona === "Impulsive" && Math.random() < 0.5) {
      txs.push({
        userId,
        type: "expense",
        amount: Math.round(user.income * 0.3),
        category: "impulse",
        timestamp: new Date(week.getTime() + 2 * 86400000),
      });
    }

    // 2) Investments: disciplined invests more and more regularly
    const investRatio = persona === "Disciplined" ? 0.2 : 0.1;
    const investAmt = Math.round(user.income * investRatio);

    const shouldInvest =
      persona === "Disciplined" // almost always
        ? true
        : persona === "Impulsive"
        ? Math.random() < 0.4 // often skips
        : Math.random() < 0.7; // moderate

    if (shouldInvest) {
      txs.push({
        userId,
        type: "invest",
        amount: investAmt,
        category: "sip",
        assetClass: Math.random() < 0.65 ? "equity" : "bond",
        timestamp: new Date(week.getTime() + 4 * 86400000),
      });
    }
  }

  await Transaction.insertMany(txs);
  res.json({ inserted: txs.length });
});

module.exports = router;

