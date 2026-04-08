import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => {
        const j = r.data;
        setForm({
          title: j.title || '',
          description: j.description || '',
          company: j.company || '',
          location: j.location || '',
          salary: j.salary || '',
          salaryType: j.salaryType || 'monthly',
          type: j.type || 'full-time',
          experience: j.experience || 'fresher',
          education: j.education || '',
          openings: j.openings || 1,
          deadline: j.deadline ? j.deadline.split('T')[0] : '',
          skills: Array.isArray(j.skills) ? j.skills.join(', ') : '',
          status: j.status || 'active',
        });
      })
      .catch(() => navigate('/my-jobs'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.title || !form.description || !form.company || !form.location)
      return setError('Title, description, company and location are required');

    setSaving(true);
    try {
      const skillsArr = form.skills
        ? form.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      await api.put(`/jobs/${id}`, {
        ...form,
        skills: skillsArr,
        salary: form.salary ? Number(form.salary) : 0,
        openings: Number(form.openings) || 1,
      });
      setSuccess('Job updated successfully!');
      setTimeout(() => navigate('/my-jobs'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Edit Job Listing</h2>
          <p>Update the details for this position</p>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate('/my-jobs')}>← Back to My Jobs</button>
      </div>

      {error   && <div className="alert alert-error">⚠ {error}</div>}
      {success && <div className="alert alert-success">✓ {success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-header" style={{ marginBottom: 20 }}>
            <span className="card-title">Basic Information</span>
            <div style={{ display: 'flex', gap: 8 }}>
              <select
                className="filter-select"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="active">Active</option>
                <option value="closed">Closed</option>
                <option value="pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Job Title <span className="required">*</span></label>
            <input className="form-input" name="title" value={form.title} onChange={handleChange} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Company <span className="required">*</span></label>
              <input className="form-input" name="company" value={form.company} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Location <span className="required">*</span></label>
              <input className="form-input" name="location" value={form.location} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Job Description <span className="required">*</span></label>
            <textarea
              className="form-textarea"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={7}
              style={{ minHeight: 150 }}
            />
          </div>
        </div>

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
              <label className="form-label">Experience</label>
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
              <label className="form-label">Salary (₹)</label>
              <input className="form-input" type="number" name="salary" value={form.salary} onChange={handleChange} min="0" />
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
              <label className="form-label">Openings</label>
              <input className="form-input" type="number" name="openings" value={form.openings} onChange={handleChange} min="1" />
            </div>
            <div className="form-group">
              <label className="form-label">Deadline</label>
              <input className="form-input" type="date" name="deadline" value={form.deadline} onChange={handleChange}
                min={new Date().toISOString().split('T')[0]} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Education Requirement</label>
            <input className="form-input" name="education" value={form.education} onChange={handleChange} placeholder="e.g. B.Tech / MCA / Any Graduate" />
          </div>

          <div className="form-group">
            <label className="form-label">Required Skills</label>
            <input className="form-input" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, MongoDB (comma separated)" />
            <div className="form-hint">Comma-separated list of skills</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/my-jobs')}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? <><span className="spin">◌</span> Saving…</> : '✓ Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
