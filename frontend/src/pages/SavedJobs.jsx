import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSavedJobs } from '../context/SavedJobsContext';
import api from '../api/axios';

function formatSalary(salary, type) {
  if (!salary) return 'Negotiable';
  const f = salary >= 100000 ? `₹${(salary/100000).toFixed(1)}L` : `₹${salary.toLocaleString('en-IN')}`;
  return `${f}/${type === 'yearly' ? 'yr' : type === 'hourly' ? 'hr' : 'mo'}`;
}

export default function SavedJobs() {
  const { saved, toggleSave } = useSavedJobs();
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (saved.length === 0) { setLoading(false); return; }
    const fetchAll = async () => {
      try {
        const results = await Promise.allSettled(saved.map(id => api.get(`/jobs/${id}`)));
        const valid = results
          .filter(r => r.status === 'fulfilled')
          .map(r => r.value.data);
        setJobs(valid);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [saved]);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Saved Jobs</h2>
          <p>{saved.length} job{saved.length !== 1 ? 's' : ''} bookmarked</p>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/jobs')}>Browse More</button>
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🔖</div>
          <div className="empty-title">No saved jobs yet</div>
          <div className="empty-desc">Bookmark jobs while browsing to find them here later</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/jobs')}>
            Browse Jobs
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {jobs.map(job => (
            <div key={job._id} className="card" style={{ padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              <div className="company-logo" style={{ flexShrink: 0 }}>
                {job.company?.[0]?.toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1rem', color: 'var(--text-primary)', cursor: 'pointer', marginBottom: 4 }}
                  onClick={() => navigate(`/jobs/${job._id}`)}
                >{job.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 10 }}>
                  {job.company} · {job.location}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <span className="meta-tag">{job.type}</span>
                  <span className="meta-tag">🎓 {job.experience}</span>
                  <span className="meta-tag teal">{formatSalary(job.salary, job.salaryType)}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/jobs/${job._id}`)}>View & Apply</button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => toggleSave(job._id)}
                  title="Remove from saved"
                >🔖 Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
