import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const INITIAL = {
  title: '', description: '', company: '', location: '',
  salary: '', salaryType: 'monthly', type: 'full-time',
  experience: 'fresher', education: '', openings: 1,
  deadline: '', skills: '',
};

export default function PostJob() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...INITIAL, company: user?.company || '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.description || !form.company || !form.location)
      return setError('Title, description, company and location are required');

    setLoading(true);
    try {
      const skillsArr = form.skills
        ? form.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      await api.post('/jobs', {
        ...form,
        skills: skillsArr,
        salary: form.salary ? Number(form.salary) : 0,
        openings: Number(form.openings) || 1,
      });
      setSuccess('Job posted successfully!');
      setTimeout(() => navigate('/my-jobs'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Post a New Job</h2>
          <p>Fill in the details to attract the right candidates</p>
        </div>
      </div>

      {error && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header" style={{ marginBottom: 20 }}>
            <span className="card-title">Basic Information</span>
          </div>

          <div className="form-group">
            <label className="form-label">Job Title <span className="required">*</span></label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Senior React Developer" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Company Name <span className="required">*</span></label>
              <input className="form-input" name="company" value={form.company} onChange={handleChange} placeholder="Your company name" />
            </div>
            <div className="form-group">
              <label className="form-label">Location <span className="required">*</span></label>
              <input className="form-input" name="location" value={form.location} onChange={handleChange} placeholder="e.g. Chennai, Tamil Nadu" />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Job Description <span className="required">*</span></label>
            <textarea
              className="form-textarea"
              name="description"
              rows={7}
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the role, responsibilities, what you're looking for…"
              style={{ minHeight: 150 }}
            />
          </div>
        </div>

        {/* Job Details */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header" style={{ marginBottom: 20 }}>
            <span className="card-title">Job Details</span>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Job Type</label>
              <select className="form-select" name="type" value={form.type} onChange={handleChange}>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="internship">Internship</option>
                <option value="contract">Contract</option>
                <option value="remote">Remote</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Experience Required</label>
              <select className="form-select" name="experience" value={form.experience} onChange={handleChange}>
                <option value="fresher">Fresher</option>
                <option value="1-3 years">1–3 Years</option>
                <option value="3-5 years">3–5 Years</option>
                <option value="5+ years">5+ Years</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Salary</label>
              <input className="form-input" type="number" name="salary" value={form.salary} onChange={handleChange} placeholder="e.g. 50000" min="0" />
            </div>
            <div className="form-group">
              <label className="form-label">Salary Type</label>
              <select className="form-select" name="salaryType" value={form.salaryType} onChange={handleChange}>
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="hourly">Hourly</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Number of Openings</label>
              <input className="form-input" type="number" name="openings" value={form.openings} onChange={handleChange} min="1" />
            </div>
            <div className="form-group">
              <label className="form-label">Application Deadline</label>
              <input className="form-input" type="date" name="deadline" value={form.deadline} onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Education Requirement</label>
            <input className="form-input" name="education" value={form.education} onChange={handleChange} placeholder="e.g. B.Tech / MCA / Any Graduate" />
          </div>

          <div className="form-group">
            <label className="form-label">Required Skills</label>
            <input
              className="form-input"
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="React, Node.js, MongoDB, Git (comma separated)"
            />
            <div className="form-hint">Enter skills separated by commas</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/my-jobs')}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading ? <><span className="spin">◌</span> Posting…</> : '📢 Post Job'}
          </button>
        </div>
      </form>
    </div>
  );
}
