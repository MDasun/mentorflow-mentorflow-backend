const router  = require("express").Router();
const Payment = require("../models/Payment");
const Project = require("../models/Project");
const { auth, adminOnly } = require("../middleware/auth");

// GET /api/payments?projectId=xxx
router.get("/", auth, async (req, res) => {
  try {
    const { projectId } = req.query;
    let filter = projectId ? { projectId } : {};

    if (req.user.role === "student") {
      const myProjects = await Project.find({ studentId: req.user._id }).select("_id");
      const ids = myProjects.map(p => p._id);
      filter.projectId = projectId && ids.map(String).includes(projectId) ? projectId : { $in: ids };
    }

    const payments = await Payment.find(filter).sort({ date: -1 });
    res.json(payments);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/payments - admin only
router.post("/", auth, adminOnly, async (req, res) => {
  try {
    const { projectId, amount, date, note } = req.body;
    if (!projectId || !amount) return res.status(400).json({ error: "Project and amount required" });

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ error: "Project not found" });

    const payment = await Payment.create({ projectId, amount: Number(amount), date: date || new Date().toISOString().slice(0,10), note });
    // Update project paidAmount
    project.paidAmount = Number(project.paidAmount || 0) + Number(amount);
    await project.save();

    res.status(201).json(payment);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// DELETE /api/payments/:id - admin only
router.delete("/:id", auth, adminOnly, async (req, res) => {
  try {
    const pay = await Payment.findById(req.params.id);
    if (!pay) return res.status(404).json({ error: "Not found" });

    // Reduce project paidAmount
    const project = await Project.findById(pay.projectId);
    if (project) {
      project.paidAmount = Math.max(0, Number(project.paidAmount || 0) - Number(pay.amount));
      await project.save();
    }

    await pay.deleteOne();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
