const { Router } = require("express");
const { z } = require("zod");
const User = require("../models/User");
const Profile = require("../models/Profile");
const Portfolio = require("../models/Portfolio");

const router = Router();

const schema = z.object({
  name: z.string().min(1),
  age: z.number().min(18).max(80),
  income: z.number().min(0),
  goal: z.string().min(1),
  riskTolerance: z.enum(["Low","Moderate","High"]),
});

router.post("/", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json(parsed.error);
  const user = await User.create(parsed.data);
  await Profile.create({ userId: user._id });
  const portfolio = await Portfolio.create({
    userId: user._id,
    allocations: { stocks: 60, bonds: 35, cash: 5 },
    rationale: "Default allocation",
  });
  res.json({ user, portfolio });
});

router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  const profile = await Profile.findOne({ userId: id });
  const portfolio = await Portfolio.findOne({ userId: id }).sort({ createdAt: -1 });
  if(!user) return res.status(404).json({ error: "User not found" });
  res.json({ user, profile, portfolio });
});

module.exports = router;
