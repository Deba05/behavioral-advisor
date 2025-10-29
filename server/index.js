require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const mongoose = require("mongoose");

const usersRouter = require("./routes/users");
const txRouter = require("./routes/transactions");
const behaviorRouter = require("./routes/behavior");
const portfolioRouter = require("./routes/portfolio");
const feedRouter = require("./routes/feed");

const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/users", usersRouter);
app.use("/api/transactions", txRouter);
app.use("/api/behavior", behaviorRouter);
app.use("/api/portfolio", portfolioRouter);
app.use("/api/feed", feedRouter);

const PORT = process.env.PORT || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/behavioral_advisor";

mongoose.connect(MONGODB_URI).then(() => {
  console.log("Mongo connected");
  app.listen(PORT, () => console.log(`API listening on ${PORT}`));
}).catch(err => {
  console.error("Mongo connect error:", err?.message || err);
  process.exit(1);
});
