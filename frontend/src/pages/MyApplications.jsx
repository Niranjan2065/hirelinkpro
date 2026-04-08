import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const STAGES = ['pending','reviewed','shortlisted','accepted','rejected'];

const STAGE_META = {
  pending:     { icon:'⏳', label:'Applied',     color:'var(--accent)',  desc:'Your application is waiting to be reviewed.' },
  reviewed:    { icon:'👁', label:'Reviewed',    color:'var(--violet)', desc:'The employer has viewed your application.' },
  shortlisted: { icon:'⭐', label:'Shortlisted', color:'var(--teal)',   desc:'You\'ve been shortlisted! Expect a call soon.' },
  accepted:    { icon:'✅', label:'Accepted',    color:'#34d399',       desc:'Congratulations! You got the job.' },
  rejected:    { icon:'✕', label:'Rejected',    color:'var(--rose)',   desc:'This application was not successful.' },
};

function timeAgo(date) {
  const d = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 30) return `${d} days ago`;
  return new Date(date).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

function StatusProgress({ status }) {
  const activeStages = STAGES.filter(s => s !== 'rejected');
  const isRejected   = status === 'rejected';
  const activeIdx    = activeStages.indexOf(status);

  if (isRejected) {
    return (
      <div style={{ display:'flex', alignItems:'center', gap:8, paddingTop:12 }}>
        <div style={{ width:20, height:20, borderRadius:'50%', background:'var(--rose)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.6rem', color:'#fff' }}>✕</div>
        <span style={{ fontSize:'0.8rem', color:'var(--rose)' }}>Application not shortlisted this time</span>
      </div>
    );
  }

  return (
    <div style={{ display:'flex', alignItems:'center', paddingTop:14 }}>
      {activeStages.map((s, i) => {
        const done    = i <= activeIdx;
        const current = s === status;
        return (
          <React.Fragment key={s}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
              <div style={{
                width:22, height:22, borderRadius:'50%',
                background: done ? STAGE_META[s].color : 'var(--bg-elevated)',
                border: `2px solid ${done ? STAGE_META[s].color : 'var(--border)'}`,
                display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:'0.6rem', color: done ? '#0d0f14' : 'var(--text-muted)',
                boxShadow: current ? `0 0 0 3px ${STAGE_META[s].color}30` : 'none',
                transition:'all 0.3s',
                flexShrink:0,
              }}>
                {done ? '✓' : ''}
              </div>
              <span style={{ fontSize:'0.62rem', color: current ? STAGE_META[s].color : 'var(--text-muted)', textAlign:'center', whiteSpace:'nowrap' }}>
                {STAGE_META[s].label}
              </span>
            </div>
            {i < activeStages.length - 1 && (
              <div style={{
                flex:1, height:2, marginBottom:18,
                background: i < activeIdx ? STAGE_META[s].color : 'var(--border)',
                transition:'background 0.3s',
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

export default function MyApplications() {
  const [apps, setApps]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState('all');
  const [expanded, setExpanded] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/applications/mine')
      .then(r => setApps(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleWithdraw = async id => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await api.delete(`/applications/${id}`);
      setApps(prev => prev.filter(a => a._id !== id));
    } catch (err) { alert(err.response?.data?.message || 'Failed to withdraw'); }
  };

  const counts = STAGES.reduce((acc, s) => { acc[s] = apps.filter(a => a.status===s).length; return acc; }, {});
  const displayed = filter==='all' ? apps : apps.filter(a => a.status===filter);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>My Applications</h2>
          <p>{apps.length} total · {counts.accepted||0} accepted · {counts.shortlisted||0} shortlisted</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/jobs')}>Browse More Jobs</button>
      </div>

      {/* Status summary cards */}
      <div className="stat-grid" style={{ marginBottom:24 }}>
        {[
          { key:'all',         label:'All',         value: apps.length,            color:'accent'  },
          { key:'pending',     label:'Pending',     value: counts.pending||0,      color:'teal'    },
          { key:'shortlisted', label:'Shortlisted', value: counts.shortlisted||0,  color:'violet'  },
          { key:'accepted',    label:'Accepted',    value: counts.accepted||0,     color:'teal'    },
          { key:'rejected',    label:'Rejected',    value: counts.rejected||0,     color:'rose'    },
        ].map(s => (
          <div
            key={s.key}
            className={`stat-card ${s.color}`}
            style={{ cursor:'pointer', outline: filter===s.key ? '2px solid var(--accent)' : '2px solid transparent', transition:'outline 0.2s' }}
            onClick={() => setFilter(s.key)}
          >
            <div className="stat-label">{s.label}</div>
            <div className="stat-value">{s.value}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : displayed.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div className="empty-title">{filter==='all' ? "No applications yet" : `No ${filter} applications`}</div>
          <div className="empty-desc">
            {filter==='all' ? 'Start applying to jobs to see them here' : 'Switch filter to see other applications'}
          </div>
          <button className="btn btn-primary" style={{ marginTop:16 }} onClick={() => navigate('/jobs')}>
            Browse Jobs
          </button>
        </div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
          {displayed.map(app => {
            const isOpen     = expanded === app._id;
            const meta       = STAGE_META[app.status] || STAGE_META.pending;
            const jobTitle   = app.jobId?.title || 'Job no longer available';
            const company    = app.jobId?.company || '';
            const location   = app.jobId?.location || '';

            return (
              <div key={app._id} className="card" style={{ padding:0, overflow:'hidden' }}>
                {/* Status top bar */}
                <div style={{ height:3, background: meta.color, opacity:0.7 }} />

                <div style={{ padding:'20px 24px' }}>
                  {/* Main row */}
                  <div style={{ display:'flex', gap:14, alignItems:'flex-start' }}>
                    <div
                      className="company-logo"
                      style={{ width:46, height:46, fontSize:'1.1rem', flexShrink:0, cursor:'pointer' }}
                      onClick={() => app.jobId?._id && navigate(`/jobs/${app.jobId._id}`)}
                    >
                      {company?.[0]?.toUpperCase() || '?'}
                    </div>

                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:3 }}>
                        <span
                          style={{ fontFamily:'var(--font-display)', fontWeight:600, fontSize:'1rem', color:'var(--text-primary)', cursor: app.jobId?._id ? 'pointer' : 'default' }}
                          onClick={() => app.jobId?._id && navigate(`/jobs/${app.jobId._id}`)}
                        >{jobTitle}</span>
                        <span className={`badge badge-${app.status}`}>
                          {meta.icon} {app.status}
                        </span>
                      </div>

                      <div style={{ fontSize:'0.85rem', color:'var(--text-secondary)', marginBottom:8 }}>
                        {company}{location ? ` · ${location}` : ''}
                      </div>

                      <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                        {app.jobId?.type && <span className="meta-tag">{app.jobId.type}</span>}
                        {app.jobId?.salary > 0 && (
                          <span className="meta-tag teal">
                            ₹{app.jobId.salary>=100000 ? `${(app.jobId.salary/100000).toFixed(1)}L` : app.jobId.salary.toLocaleString('en-IN')}
                          </span>
                        )}
                        <span className="meta-tag">Applied {timeAgo(app.createdAt)}</span>
                      </div>
                    </div>

                    <div style={{ display:'flex', flexDirection:'column', gap:6, flexShrink:0, alignItems:'flex-end' }}>
                      {app.status === 'pending' && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleWithdraw(app._id)}>
                          Withdraw
                        </button>
                      )}
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setExpanded(isOpen ? null : app._id)}
                        style={{ color:'var(--text-muted)', fontSize:'0.8rem' }}
                      >
                        {isOpen ? '▲ Less' : '▼ Details'}
                      </button>
                    </div>
                  </div>

                  {/* Status message */}
                  <div style={{
                    marginTop:10,
                    padding:'8px 12px',
                    borderRadius:'var(--radius-sm)',
                    background: app.status==='accepted' ? 'var(--teal-soft)' :
                                app.status==='rejected' ? 'var(--rose-soft)' :
                                app.status==='shortlisted' ? 'var(--violet-soft)' : 'var(--accent-soft)',
                    fontSize:'0.8rem',
                    color: meta.color,
                    display:'flex', alignItems:'center', gap:8,
                  }}>
                    <span>{meta.icon}</span>
                    <span>{meta.desc}</span>
                    {app.status==='rejected' && app.notes && (
                      <span style={{ color:'var(--text-muted)', marginLeft:4 }}>— "{app.notes}"</span>
                    )}
                  </div>

                  {/* Progress bar */}
                  <StatusProgress status={app.status} />

                  {/* Expanded section */}
                  {isOpen && (
                    <div style={{ marginTop:16, paddingTop:16, borderTop:'1px solid var(--border)' }}>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                        {/* Cover letter */}
                        <div>
                          <div style={{ fontSize:'0.72rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:8 }}>
                            Your Cover Letter
                          </div>
                          {app.coverLetter ? (
                            <div className="cover-letter-box" style={{ maxHeight:140, overflow:'auto' }}>
                              {app.coverLetter}
                            </div>
                          ) : (
                            <div style={{ padding:'14px', background:'var(--bg-elevated)', borderRadius:'var(--radius-md)', color:'var(--text-muted)', fontSize:'0.82rem', fontStyle:'italic' }}>
                              No cover letter submitted
                            </div>
                          )}
                        </div>

                        {/* Resume & job info */}
                        <div>
                          <div style={{ fontSize:'0.72rem', fontWeight:600, letterSpacing:'0.08em', textTransform:'uppercase', color:'var(--text-muted)', marginBottom:8 }}>
                            Your Resume
                          </div>
                          {app.resumeUrl ? (
                            <a
                              href={app.resumeUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="btn btn-teal btn-sm"
                              style={{ marginBottom:12, display:'inline-flex' }}
                            >
                              📄 View Submitted Resume ↗
                            </a>
                          ) : (
                            <div style={{ fontSize:'0.82rem', color:'var(--text-muted)', marginBottom:12 }}>
                              No resume attached to this application.{' '}
                              <span style={{ color:'var(--accent)', cursor:'pointer' }} onClick={() => navigate('/profile')}>
                                Update your profile →
                              </span>
                            </div>
                          )}

                          {app.jobId && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => navigate(`/jobs/${app.jobId._id}`)}
                            >
                              View Job Listing →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
