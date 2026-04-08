const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

// POST /api/applications — seeker applies
router.post('/', protect, authorizeRoles('seeker'), async (req, res) => {
  try {
    const { jobId, coverLetter, resumeUrl } = req.body;
    const exists = await Application.findOne({ jobId, applicantId: req.user._id });
    if (exists) return res.status(400).json({ message: 'Already applied to this job' });

    const app = await Application.create({ jobId, applicantId: req.user._id, coverLetter, resumeUrl });
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });
    res.status(201).json(app);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// GET /api/applications/mine — seeker's applications
router.get('/mine', protect, authorizeRoles('seeker'), async (req, res) => {
  try {
    const apps = await Application.find({ applicantId: req.user._id })
      .populate('jobId', 'title company location type salary status')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/applications/job/:jobId — employer sees applicants
router.get('/job/:jobId', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Not authorized' });

    const apps = await Application.find({ jobId: req.params.jobId })
      .populate('applicantId', 'name email skills location phone resumeUrl')
      .sort({ createdAt: -1 });
    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/applications/:id/status — employer updates status
router.put('/:id/status', protect, authorizeRoles('employer', 'admin'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    const app = await Application.findByIdAndUpdate(
      req.params.id, { status, notes }, { new: true }
    ).populate('applicantId', 'name email');
    if (!app) return res.status(404).json({ message: 'Application not found' });
    res.json(app);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE /api/applications/:id — seeker withdraws
router.delete('/:id', protect, authorizeRoles('seeker'), async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ message: 'Not found' });
    if (app.applicantId.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Not authorized' });

    await Job.findByIdAndUpdate(app.jobId, { $inc: { applicationsCount: -1 } });
    await app.deleteOne();
    res.json({ message: 'Application withdrawn' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
