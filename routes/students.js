const router = require("express").Router();
const bcrypt = require("bcryptjs");
const User   = require("../models/User");
const Project = require("../models/Project");
const { auth, adminOnly } = require("../middleware/auth");

// GET /api/students - admin: all students
router.get("/", auth, adminOnly, async (req, res) => {
  try {
    const students = await User.find({ role: "student" }).select("-password").sort({ createdAt: -1 });
    res.json(students);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/students - admin: create student
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "Name, email and password required" });

    const existing = await User.findOne({ username: email.toLowerCase() });
    if (existing) return res.status(400).json({ error: "Username already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const student = await User.create({
      name, email,
      username: email.toLowerCase(),
      password: hashed,
      role: "student"
    });

    res.status(201).json({ _id: student._id, name: student.name, email: student.email, username: student.username, role: student.role });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/students/:id - admin
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const projectIds = (await Project.find({ studentId: req.params.id })).map(p => p._id);
    // Cascade delete
    const Requirement   = require("../models/Requirement");
    const Payment       = require("../models/Payment");
    const ProgressUpdate = require("../models/ProgressUpdate");
    await Requirement.deleteMany({ projectId: { $in: projectIds } });
    await Payment.deleteMany({ projectId: { $in: projectIds } });
    await ProgressUpdate.deleteMany({ projectId: { $in: projectIds } });
    await Project.deleteMany({ studentId: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
