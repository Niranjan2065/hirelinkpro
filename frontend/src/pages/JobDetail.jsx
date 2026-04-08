import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

function formatSalary(salary, type) {
  if (!salary) return 'Negotiable';
  const f = salary >= 100000 ? `₹${(salary/100000).toFixed(1)}L` : `₹${salary.toLocaleString('en-IN')}`;
  return `${f}/${type === 'yearly' ? 'yr' : type === 'hourly' ? 'hr' : 'mo'}`;
}

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob]           = useState(null);
  const [loading, setLoading]   = useState(true);
  const [applying, setApplying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [applied, setApplied]   = useState(false);
  const [form, setForm]         = useState({ coverLetter: '', resumeUrl: '' });
  const [msg, setMsg]           = useState({ type: '', text: '' });

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => setJob(r.data))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));

    if (user?.role === 'seeker') {
      api.get('/applications/mine')
        .then(r => {
          const found = r.data.find(a => a.jobId?._id === id || a.jobId === id);
          if (found) setApplied(true);
        }).catch(() => {});
    }
  }, [id, user, navigate]);

  const handleApply = async e => {
    e.preventDefault();
    setApplying(true);
    setMsg({ type: '', text: '' });
    try {
      await api.post('/applications', {
        jobId: id,
        coverLetter: form.coverLetter,
        resumeUrl: form.resumeUrl || user?.resumeUrl || '',
      });
      setApplied(true);
      setShowModal(false);
      setMsg({ type: 'success', text: '🎉 Application submitted successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to apply' });
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!job) return null;

  const isExpired = job.deadline && new Date(job.deadline) < new Date();
  const postedDate = new Date(job.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate('/jobs')} style={{ marginBottom: 20 }}>
        ← Back to Jobs
      </button>

      {msg.text && (
        <div className={`alert alert-${msg.type}`}>{msg.text}</div>
      )}

      {/* Header Card */}
      <div className="card" style={{ marginBottom: 20, padding: 32 }}>
        <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="company-logo" style={{ width: 64, height: 64, fontSize: '1.5rem', borderRadius: 12 }}>
            {job.company?.[0]?.toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ marginBottom: 6 }}>{job.title}</h2>
            <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: 14 }}>
              {job.company} · {job.location}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <span className="meta-tag accent">{job.type}</span>
              <span className="meta-tag">🎓 {job.experience}</span>
              <span className="meta-tag">👥 {job.applicationsCount} applicants</span>
              <span className="meta-tag">📅 {postedDate}</span>
              {isExpired && <span className="badge badge-closed">Deadline passed</span>}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--teal)', marginBottom: 12 }}>
              {formatSalary(job.salary, job.salaryType)}
            </div>
            {user?.role === 'seeker' && (
              applied ? (
                <div className="badge badge-accepted" style={{ fontSize: '0.85rem', padding: '8px 16px' }}>
                  ✓ Applied
                </div>
              ) : (
                <button
                  className="btn btn-primary btn-lg"
                  onClick={() => setShowModal(true)}
                  disabled={isExpired}
                >
                  Apply Now
                </button>
              )
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 20 }}>
        {/* Left: Description */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <h3 style={{ marginBottom: 16 }}>Job Description</h3>
            <div style={{ color: 'var(--text-secondary)', lineHeight: 1.8, whiteSpace: 'pre-wrap' }}>
              {job.description}
            </div>
          </div>

          {job.education && (
            <div className="card" style={{ marginBottom: 16 }}>
              <h3 style={{ marginBottom: 12 }}>Education</h3>
              <p style={{ color: 'var(--text-secondary)' }}>{job.education}</p>
            </div>
          )}
        </div>

        {/* Right: Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h4 style={{ marginBottom: 14 }}>Job Details</h4>
            {[
              { label: 'Job Type', value: job.type },
              { label: 'Experience', value: job.experience },
              { label: 'Openings', value: job.openings },
              { label: 'Salary', value: formatSalary(job.salary, job.salaryType) },
              { label: 'Deadline', value: job.deadline ? new Date(job.deadline).toLocaleDateString('en-IN') : 'Open' },
              { label: 'Status', value: job.status },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, textTransform: 'capitalize' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {job.skills?.length > 0 && (
            <div className="card">
              <h4 style={{ marginBottom: 12 }}>Required Skills</h4>
              <div className="job-skills">
                {job.skills.map(s => (
                  <span key={s} className="skill-tag" style={{ padding: '5px 12px' }}>{s}</span>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <h4 style={{ marginBottom: 12 }}>Posted By</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="user-avatar">{job.postedBy?.name?.[0]?.toUpperCase()}</div>
              <div>
                <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{job.postedBy?.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{job.company}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">Apply for: {job.title}</span>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleApply}>
              <div className="modal-body">
                <div style={{ background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '12px 16px', marginBottom: 20, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Applying as <strong style={{ color: 'var(--text-primary)' }}>{user?.name}</strong> · {user?.email}
                </div>

                <div className="form-group">
                  <label className="form-label">Resume URL</label>
                  <input
                    className="form-input"
                    value={form.resumeUrl}
                    onChange={e => setForm(f => ({ ...f, resumeUrl: e.target.value }))}
                    placeholder={user?.resumeUrl || 'https://drive.google.com/your-resume'}
                  />
                  <div className="form-hint">Leave blank to use resume from your profile</div>
                </div>

                <div className="form-group">
                  <label className="form-label">Cover Letter</label>
                  <textarea
                    className="form-textarea"
                    rows={5}
                    value={form.coverLetter}
                    onChange={e => setForm(f => ({ ...f, coverLetter: e.target.value }))}
                    placeholder="Tell the employer why you're a great fit for this role…"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={applying}>
                  {applying ? <><span className="spin">◌</span> Submitting…</> : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
