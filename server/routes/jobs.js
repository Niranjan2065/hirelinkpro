const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

// ─────────────────────────────────────────────────────────────────────
// IMPORTANT: All static/named routes MUST come before /:id routes.
// Express matches top-to-bottom, so GET /:id would swallow
// /employer/my-jobs if placed first (treating "employer" as an id).
// ─────────────────────────────────────────────────────────────────────

// GET /api/jobs/employer/my-jobs  ← MUST be before /:id
router.get('/employer/my-jobs', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs  — list / search / filter
router.get('/', async (req, res) => {
  try {
    const { search, location, type, experience, minSalary, maxSalary, page = 1, limit = 10 } = req.query;
    const query = { status: 'active' };

    if (search) {
      query.$or = [
        { title:   { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } },
        { skills:  { $in: [new RegExp(search, 'i')] } },
      ];
    }
    if (location)  query.location   = { $regex: location, $options: 'i' };
    if (type)      query.type       = type;
    if (experience) query.experience = experience;
    if (minSalary) query.salary = { ...query.salary, $gte: Number(minSalary) };
    if (maxSalary) query.salary = { ...query.salary, $lte: Number(maxSalary) };

    const total = await Job.countDocuments(query);
    const jobs  = await Job.find(query)
      .populate('postedBy', 'name email company')
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));

    res.json({
      jobs,
      total,
      pages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/:id  ← dynamic param — comes AFTER all static routes
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy', 'name email company');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    // Handle invalid ObjectId format
    if (err.name === 'CastError') return res.status(404).json({ message: 'Job not found' });
    res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs  — employer creates a job
router.post('/', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, postedBy: req.user._id });
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT /api/jobs/:id  — employer edits their own job
router.put('/:id', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Job not found' });
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id  — employer deletes their own job
router.delete('/:id', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    await job.deleteOne();
    await Application.deleteMany({ jobId: req.params.id });
    res.json({ message: 'Job deleted successfully' });
  } catch (err) {
    if (err.name === 'CastError') return res.status(404).json({ message: 'Job not found' });
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
