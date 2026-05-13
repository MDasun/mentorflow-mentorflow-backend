require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// ── Middleware ─────────────────────────────────────────
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    /\.render\.com$/,
    /\.netlify\.app$/,
    /\.vercel\.app$/
  ],
  credentials: true
}));
app.use(express.json());

// ── Routes ─────────────────────────────────────────────
app.use("/api/auth",         require("./routes/auth"));
app.use("/api/students",     require("./routes/students"));
app.use("/api/projects",     require("./routes/projects"));
app.use("/api/requirements", require("./routes/requirements"));
app.use("/api/payments",     require("./routes/payments"));
app.use("/api/progress",     require("./routes/progress"));

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok", time: new Date() }));

// ── MongoDB + Start ────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    // Seed default admin if no users exist
    const User = require("./models/User");
    const bcrypt = require("bcryptjs");
    const existing = await User.findOne({ role: "admin" });
    if (!existing) {
      await User.create({
        name: "Admin",
        email: "admin",
        username: "admin",
        password: await bcrypt.hash("admin123", 10),
        role: "admin"
      });
      console.log("🌱 Default admin seeded: admin / admin123");
    }
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("❌ MongoDB connection error:", err.message);
    process.exit(1);
  });
