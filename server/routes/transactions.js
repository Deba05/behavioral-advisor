const { Router } = require("express");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

const router = Router();

router.post("/seed", async (req, res) => {
  const { userId, persona = "Moderate" } = req.body || {};
  const user = await User.findById(userId);
  if (!user) return res.status(404).json({ error: "User not found" });

  const now = new Date(); const txs = [];
  for (let w=12; w>=0; w--) {
    const week = new Date(now.getTime() - w*7*86400000);
    const expense = Math.round((user.income * (persona==="Impulsive"?0.75: persona==="Disciplined"?0.45:0.6))/4);
    txs.push({ userId, type:"expense", amount: expense, category:"general", timestamp: new Date(week) });
    if (persona!=="Disciplined" && Math.random()<0.35) {
      txs.push({ userId, type:"expense", amount: Math.round(user.income*0.3), category:"impulse", timestamp: new Date(week.getTime()+2*86400000) });
    }
    const investAmt = Math.round(user.income*(persona==="Disciplined"?0.2:0.1));
    if (persona!=="Impulsive" || Math.random()<0.6) {
      txs.push({ userId, type:"invest", amount: investAmt, category:"sip", assetClass: Math.random()<0.65? "equity":"bond", timestamp: new Date(week.getTime()+4*86400000) });
    }
  }
  await Transaction.insertMany(txs);
  res.json({ inserted: txs.length });
});

module.exports = router;
