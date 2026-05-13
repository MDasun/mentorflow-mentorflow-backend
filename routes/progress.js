const router         = require("express").Router();
const ProgressUpdate = require("../models/ProgressUpdate");
const Project        = require("../models/Project");
const { auth, adminOnly } = require("../middleware/auth");

// GET /api/progress?projectId=xxx
router.get("/", auth, async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { projectId } : {};

    if (req.user.role === "student") {
      const myProjects = await Project.find({ studentId: req.user._id }).select("_id");
      const ids = myProjects.map(p => p._id);
      filter.projectId = projectId && ids.map(String).includes(projectId) ? projectId : { $in: ids };
    }

    const updates = await ProgressUpdate.find(filter).sort({ date: -1 });
    res.json(updates);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/progress - admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { projectId, title, details, progress, date } = req.body;
    if (!projectId || !title) return res.status(400).json({ error: "Project and title required" });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const update = await ProgressUpdate.create({
      projectId, title, details,
      progress: Math.max(0, Math.min(100, Number(progress || 0))),
      date: date || new Date().toISOString().slice(0,10)
    });

    // Update project progress and status
    project.progress = update.progress;
    project.status = update.progress >= 100 ? "Completed" : "In Progress";
    await project.save();

    res.status(201).json(update);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/progress/:id - admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    await ProgressUpdate.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
