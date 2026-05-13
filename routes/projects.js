const router  = require("express").Router();
const Project = require("../models/Project");
const { auth, adminOnly } = require("../middleware/auth");

// GET /api/projects
// Admin: all projects | Student: only their projects
router.get("/", auth, async (req, res) => {
  try {
    const filter = req.user.role === "admin" ? {} : { studentId: req.user._id };
    const projects = await Project.find(filter).populate("studentId", "name email").sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/projects/:id
router.get("/:id", auth, async (req, res) => {
  try {
    const p = await Project.findById(req.params.id).populate("studentId", "name email");
    if (!p) return res.status(404).json({ error: "Project not found" });
    if (req.user.role !== "admin" && String(p.studentId._id) !== String(req.user._id))
      return res.status(403).json({ error: "Access denied" });
    res.json(p);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/projects - admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { studentId, title, description, totalPrice, paidAmount, progress, status, deadline } = req.body;
    if (!studentId || !title) return res.status(400).json({ error: "Student and title required" });
    const project = await Project.create({ studentId, title, description, totalPrice, paidAmount, progress, status, deadline });
    res.status(201).json(project);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PUT /api/projects/:id - admin only
router.put("/:id", auth, adminOnly, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/projects/:id - admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const Requirement    = require("../models/Requirement");
    const Payment        = require("../models/Payment");
    const ProgressUpdate = require("../models/ProgressUpdate");
    await Requirement.deleteMany({ projectId: req.params.id });
    await Payment.deleteMany({ projectId: req.params.id });
    await ProgressUpdate.deleteMany({ projectId: req.params.id });
    await Project.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
