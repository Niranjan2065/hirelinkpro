import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSavedJobs } from '../context/SavedJobsContext';
import { useAuth } from '../context/AuthContext';

const LOGO_COLORS = ['logo-a', 'logo-b', 'logo-c', 'logo-d', 'logo-e'];
const TYPE_COLORS = {
  'full-time':  'accent',
  'part-time':  'teal',
  'internship': 'rose',
  'contract':   '',
  'remote':     'teal',
};

function getLogo(name = '') {
  const idx = name.charCodeAt(0) % LOGO_COLORS.length;
  return LOGO_COLORS[idx];
}

function formatSalary(salary, type) {
  if (!salary) return 'Negotiable';
  const f = salary >= 100000
    ? `₹${(salary / 100000).toFixed(1)}L`
    : `₹${salary.toLocaleString('en-IN')}`;
  const suffix = type === 'yearly' ? '/yr' : type === 'hourly' ? '/hr' : '/mo';
  return `${f}${suffix}`;
}

function timeAgo(date) {
  const diff = Date.now() - new Date(date);
  const days = Math.floor(diff / 86400000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export default function JobCard({ job, onClick }) {
  const navigate = useNavigate();
  const { toggleSave, isSaved } = useSavedJobs();
  const { user } = useAuth();

  const handleClick = () => {
    if (onClick) onClick(job);
    else navigate(`/jobs/${job._id}`);
  };

  const saved = isSaved(job._id);
  const isExpired = job.deadline && new Date(job.deadline) < new Date();

  return (
    <div className="job-card" onClick={handleClick}>
      <div className="job-card-header">
        <div className={`company-logo ${getLogo(job.company)}`}>
          {job.company?.[0]?.toUpperCase() || '?'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="job-card-title">{job.title}</div>
          <div className="job-company">{job.company}</div>
        </div>
        {user?.role === 'seeker' && (
          <button
            title={saved ? 'Remove bookmark' : 'Save job'}
            onClick={e => { e.stopPropagation(); toggleSave(job._id); }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: '1.1rem', color: saved ? 'var(--accent)' : 'var(--text-muted)',
              padding: '2px 4px', flexShrink: 0,
              transition: 'color 0.2s, transform 0.15s',
              transform: saved ? 'scale(1.15)' : 'scale(1)',
            }}
            aria-label={saved ? 'Remove from saved' : 'Save job'}
          >
            {saved ? '🔖' : '🔖'}
          </button>
        )}
        {isExpired && (
          <span className="badge badge-closed" style={{ fontSize: '0.65rem', flexShrink: 0 }}>Expired</span>
        )}
      </div>

      <div className="job-card-meta">
        <span className={`meta-tag ${TYPE_COLORS[job.type] || ''}`}>{job.type}</span>
        <span className="meta-tag">📍 {job.location}</span>
        <span className="meta-tag">🎓 {job.experience}</span>
      </div>

      {job.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 4).map(s => (
            <span key={s} className="skill-tag">{s}</span>
          ))}
          {job.skills.length > 4 && (
            <span className="skill-tag" style={{ color: 'var(--text-muted)' }}>
              +{job.skills.length - 4}
            </span>
          )}
        </div>
      )}

      <div className="job-card-footer">
        <span className="salary">{formatSalary(job.salary, job.salaryType)}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="posted-date">{timeAgo(job.createdAt)}</span>
          {job.applicationsCount > 0 && (
            <span className="meta-tag" style={{ fontSize: '0.7rem' }}>
              {job.applicationsCount} applied
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export { formatSalary, timeAgo, getLogo };
