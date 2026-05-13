const router      = require("express").Router();
const Requirement = require("../models/Requirement");
const Project     = require("../models/Project");
const { auth, adminOnly } = require("../middleware/auth");

// GET /api/requirements?projectId=xxx
router.get("/", auth, async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { projectId } : {};

    // Students can only see their own project's requirements
    if (req.user.role === "student") {
      const myProjects = await Project.find({ studentId: req.user._id }).select("_id");
      const ids = myProjects.map(p => p._id);
      filter.projectId = projectId && ids.map(String).includes(projectId) ? projectId : { $in: ids };
    }

    const reqs = await Requirement.find(filter).sort({ createdAt: 1 });
    res.json(reqs);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/requirements - admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { projectId, title, details, cost } = req.body;
    if (!projectId || !title) return res.status(400).json({ error: "Project and title required" });
    const req_ = await Requirement.create({ projectId, title, details, cost: cost || 0 });
    res.status(201).json(req_);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// PATCH /api/requirements/:id/toggle - admin only
router.patch("/:id/toggle", auth, adminOnly, async (req, res) => {
  try {
    const r = await Requirement.findById(req.params.id);
    if (!r) return res.status(404).json({ error: "Not found" });
    r.completed = !r.completed;
    await r.save();
    res.json(r);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/requirements/:id - admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    await Requirement.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
