const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  salary: { type: Number, default: 0 },
  salaryType: { type: String, enum: ['monthly', 'yearly', 'hourly'], default: 'monthly' },
  type: { type: String, enum: ['full-time', 'part-time', 'internship', 'contract', 'remote'], default: 'full-time' },
  skills: [{ type: String }],
  experience: { type: String, enum: ['fresher', '1-3 years', '3-5 years', '5+ years'], default: 'fresher' },
  education: { type: String, default: '' },
  deadline: { type: Date },
  openings: { type: Number, default: 1 },
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['active', 'closed', 'pending'], default: 'active' },
  applicationsCount: { type: Number, default: 0 }
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', company: 'text' });

module.exports = mongoose.model('Job', jobSchema);
