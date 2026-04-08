import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

/* ── Helpers ────────────────────────────────────────────── */
function formatSalary(salary) {
  if (!salary) return 'Negotiable';
  return salary >= 100000
    ? `₹${(salary / 100000).toFixed(1)}L`
    : `₹${salary.toLocaleString('en-IN')}`;
}

function timeAgo(date) {
  const d = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d < 30) return `${d}d ago`;
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

const PIPELINE_STAGES = [
  { key: 'pending',      label: 'Applied',     color: '#f5a623' },
  { key: 'reviewed',     label: 'Reviewed',    color: '#a78bfa' },
  { key: 'shortlisted',  label: 'Shortlisted', color: '#38c9b0' },
  { key: 'accepted',     label: 'Accepted',    color: '#34d399' },
  { key: 'rejected',     label: 'Rejected',    color: '#f06070' },
];

/* ── Applicant Detail Drawer ────────────────────────────── */
function ApplicantDrawer({ app, onClose, onStatusChange }) {
  const [tab, setTab]           = useState('profile');
  const [notes, setNotes]       = useState(app.notes || '');
  const [savingNotes, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const a = app.applicantId || {};
  const initials = a.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  const handleStatus = async (status) => {
    setUpdating(true);
    await onStatusChange(app._id, status, notes);
    setUpdating(false);
  };

  const saveNotes = async () => {
    setSaving(true);
    try { await api.put(`/applications/${app._id}/status`, { status: app.status, notes }); }
    catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  return (
    /* Drawer sits at z-index 1200 — above everything */
    <>
      <div
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1150 }}
        onClick={onClose}
      />
      <div style={{
        position: 'fixed', top: 0, right: 0,
        width: 460, maxWidth: '95vw', height: '100vh',
        background: 'var(--bg-card)',
        borderLeft: '1px solid var(--border)',
        zIndex: 1200,
        display: 'flex', flexDirection: 'column',
        animation: 'drawerIn 0.22s cubic-bezier(0.32,0.72,0,1)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div className="user-avatar" style={{ width: 42, height: 42, fontSize: '1rem', flexShrink: 0 }}>{initials}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>{a.name || '—'}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.email}</div>
          </div>
          <span className={`badge badge-${app.status}`}>{app.status}</span>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Tabs */}
        <div style={{ padding: '12px 16px 0', flexShrink: 0 }}>
          <div className="tab-bar">
            {[['profile','👤 Profile'], ['cover','✉ Cover Letter'], ['notes','📝 Notes']].map(([k, l]) => (
              <button key={k} className={`tab-btn${tab === k ? ' active' : ''}`} onClick={() => setTab(k)}>{l}</button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="drawer-body">

          {/* PROFILE */}
          {tab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Contact */}
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Contact</div>
                <div className="card" style={{ padding: 0 }}>
                  {[['✉','Email', a.email], ['📞','Phone', a.phone||'—'], ['📍','Location', a.location||'—']].map(([icon, lbl, val]) => (
                    <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                      <span style={{ width: 20, textAlign: 'center', color: 'var(--text-muted)' }}>{icon}</span>
                      <span style={{ width: 70, color: 'var(--text-muted)', fontSize: '0.78rem', flexShrink: 0 }}>{lbl}</span>
                      <span style={{ color: 'var(--text-primary)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
                    </div>
                  ))}
                  <div style={{ padding: '10px 14px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <span style={{ marginRight: 8 }}>🕒</span>Applied {timeAgo(app.createdAt)}
                  </div>
                </div>
              </div>

              {/* Skills */}
              {a.skills?.length > 0 && (
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {a.skills.map(s => <span key={s} className="skill-tag" style={{ padding: '5px 12px' }}>{s}</span>)}
                  </div>
                </div>
              )}

              {/* Resume */}
              <div>
                <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>Resume</div>
                {(app.resumeUrl || a.resumeUrl) ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                    <div style={{ width: 36, height: 36, background: 'var(--rose-soft)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>📄</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)' }}>Resume / CV</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {(app.resumeUrl || a.resumeUrl).replace(/^https?:\/\//, '')}
                      </div>
                    </div>
                    <a href={app.resumeUrl || a.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-teal btn-sm" onClick={e => e.stopPropagation()}>View ↗</a>
                  </div>
                ) : (
                  <div style={{ padding: '14px', textAlign: 'center', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                    No resume uploaded
                  </div>
                )}
              </div>

              {/* Bio */}
              {a.bio && (
                <div>
                  <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8 }}>About</div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>{a.bio}</p>
                </div>
              )}
            </div>
          )}

          {/* COVER LETTER */}
          {tab === 'cover' && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>Cover Letter</div>
              {app.coverLetter ? (
                <div className="cover-letter-box">{app.coverLetter}</div>
              ) : (
                <div style={{ padding: '48px 20px', textAlign: 'center', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', border: '1px dashed var(--border)', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: 10, opacity: 0.3 }}>✉</div>
                  <div style={{ fontSize: '0.875rem' }}>No cover letter submitted</div>
                </div>
              )}
            </div>
          )}

          {/* NOTES */}
          {tab === 'notes' && (
            <div>
              <div style={{ fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 10 }}>Private Notes</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 10 }}>Only visible to you — not shared with the applicant.</div>
              <textarea className="form-textarea" rows={7} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Interview impressions, follow-up reminders, salary notes…" style={{ marginBottom: 10 }} />
              <button className="btn btn-primary btn-sm" onClick={saveNotes} disabled={savingNotes}>
                {savingNotes ? <><span className="spin">◌</span> Saving…</> : '💾 Save Notes'}
              </button>
            </div>
          )}
        </div>

        {/* Status action footer */}
        <div style={{ padding: '14px 16px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 8 }}>Update status:</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 6 }}>
            {[
              { s: 'reviewed',    label: '👁 Reviewed',    cls: '' },
              { s: 'shortlisted', label: '⭐ Shortlist',    cls: 'btn-shortlist' },
              { s: 'accepted',    label: '✓ Accept',        cls: 'btn-accept' },
              { s: 'rejected',    label: '✕ Reject',        cls: 'btn-reject' },
            ].map(({ s, label, cls }) => (
              <button
                key={s}
                className={`status-action-btn ${cls} ${app.status === s ? 'active-status' : ''}`}
                onClick={() => handleStatus(s)}
                disabled={updating}
              >{label}</button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ── Full-screen Applicants Panel ───────────────────────── */
function ApplicantsPanel({ job, onClose }) {
  const [apps, setApps]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [view, setView]         = useState('list');
  const [selected, setSelected] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const fetchApps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/applications/job/${job._id}`);
      setApps(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [job._id]);

  useEffect(() => { fetchApps(); }, [fetchApps]);

  const handleStatusChange = async (appId, status, notes) => {
    try {
      await api.put(`/applications/${appId}/status`, { status, notes });
      setApps(prev => prev.map(a => a._id === appId ? { ...a, status, notes: notes ?? a.notes } : a));
      if (selected?._id === appId) setSelected(prev => ({ ...prev, status }));
    } catch (e) { alert('Failed to update'); }
  };

  const counts = PIPELINE_STAGES.reduce((acc, s) => {
    acc[s.key] = apps.filter(a => a.status === s.key).length;
    return acc;
  }, {});

  const displayed = filterStatus === 'all' ? apps : apps.filter(a => a.status === filterStatus);

  return (
    /* Full-screen overlay at z-index 1000 */
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20,
      animation: 'fadeIn 0.15s ease',
    }} onClick={onClose}>
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-xl)',
        width: '100%', maxWidth: 940,
        maxHeight: '90vh',
        display: 'flex', flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)',
        animation: 'slideUp 0.2s ease',
      }} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{job.title}</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {job.company} · {apps.length} applicant{apps.length !== 1 ? 's' : ''}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {/* View toggle */}
            <div style={{ display: 'flex', background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: 3, gap: 3 }}>
              {[['list', '☰ List'], ['pipeline', '⬛ Pipeline']].map(([k, l]) => (
                <button key={k} onClick={() => setView(k)} style={{
                  padding: '7px 14px', borderRadius: 'var(--radius-sm)', border: 'none', cursor: 'pointer',
                  background: view === k ? 'var(--bg-card)' : 'transparent',
                  color: view === k ? 'var(--text-primary)' : 'var(--text-muted)',
                  fontSize: '0.82rem', fontWeight: 500, fontFamily: 'var(--font-body)',
                  boxShadow: view === k ? 'var(--shadow-sm)' : 'none',
                  transition: 'all 0.15s',
                }}>{l}</button>
              ))}
            </div>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Analytics bar */}
        {!loading && apps.length > 0 && (
          <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, flexShrink: 0 }}>
            {[
              { label: 'Total',       val: apps.length,              color: 'var(--text-primary)' },
              { label: 'Pending',     val: counts.pending || 0,      color: '#f5a623' },
              { label: 'Reviewed',    val: counts.reviewed || 0,     color: '#a78bfa' },
              { label: 'Shortlisted', val: counts.shortlisted || 0,  color: '#38c9b0' },
              { label: 'Accepted',    val: counts.accepted || 0,     color: '#34d399' },
              { label: 'Rejected',    val: counts.rejected || 0,     color: '#f06070' },
            ].map(s => (
              <div key={s.label} style={{
                flex: 1, textAlign: 'center',
                background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)', padding: '10px 8px',
              }}>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 800, color: s.color, lineHeight: 1, marginBottom: 3 }}>{s.val}</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Content */}
        <div style={{ flex: 1, overflow: 'auto' }}>
          {loading ? (
            <div className="loading-screen"><div className="spinner" /></div>
          ) : apps.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <div className="empty-title">No applicants yet</div>
              <div className="empty-desc">Share your job listing to attract candidates</div>
            </div>
          ) : view === 'pipeline' ? (
            /* ── PIPELINE VIEW ── */
            <div style={{ padding: 20, display: 'flex', gap: 12, minHeight: 300, overflowX: 'auto' }}>
              {PIPELINE_STAGES.map(stage => {
                const stageApps = apps.filter(a => a.status === stage.key);
                return (
                  <div key={stage.key} style={{
                    flex: '0 0 170px',
                    background: 'var(--bg-elevated)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border)',
                    padding: 12,
                    display: 'flex', flexDirection: 'column',
                  }}>
                    {/* Column header */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.09em', textTransform: 'uppercase', color: stage.color }}>
                        {stage.label}
                      </span>
                      <span style={{
                        background: 'var(--bg-card)', border: '1px solid var(--border)',
                        borderRadius: 100, padding: '1px 8px',
                        fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-primary)',
                      }}>{stageApps.length}</span>
                    </div>

                    {/* Cards */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {stageApps.length === 0 ? (
                        <div style={{ padding: '24px 8px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.75rem', border: '1px dashed var(--border)', borderRadius: 'var(--radius-md)' }}>
                          Empty
                        </div>
                      ) : stageApps.map(app => (
                        <div
                          key={app._id}
                          onClick={() => setSelected(app)}
                          style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius-md)',
                            padding: '10px 12px',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                            borderLeft: `3px solid ${stage.color}`,
                          }}
                          onMouseEnter={e => e.currentTarget.style.borderColor = stage.color}
                          onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.borderLeftColor = stage.color; }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                            <div className="user-avatar" style={{ width: 28, height: 28, fontSize: '0.7rem', flexShrink: 0 }}>
                              {app.applicantId?.name?.[0]?.toUpperCase()}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {app.applicantId?.name}
                              </div>
                              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                                {timeAgo(app.createdAt)}
                              </div>
                            </div>
                          </div>
                          {app.applicantId?.skills?.length > 0 && (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                              {app.applicantId.skills.slice(0, 2).map(s => (
                                <span key={s} className="skill-tag" style={{ fontSize: '0.62rem', padding: '2px 7px' }}>{s}</span>
                              ))}
                            </div>
                          )}
                          {(app.resumeUrl || app.applicantId?.resumeUrl) && (
                            <div style={{ marginTop: 6, fontSize: '0.68rem', color: 'var(--teal)' }}>📄 Has resume</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── LIST VIEW ── */
            <div>
              {/* Filter tabs */}
              <div style={{ padding: '12px 20px 0', display: 'flex', gap: 6, flexWrap: 'wrap', borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
                {[{ key: 'all', label: `All (${apps.length})` }, ...PIPELINE_STAGES.map(s => ({ key: s.key, label: `${s.label} (${counts[s.key] || 0})` }))].map(f => (
                  <button key={f.key} onClick={() => setFilterStatus(f.key)} style={{
                    padding: '5px 12px', borderRadius: 100,
                    border: `1px solid ${filterStatus === f.key ? 'var(--accent)' : 'var(--border)'}`,
                    background: filterStatus === f.key ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                    color: filterStatus === f.key ? 'var(--accent)' : 'var(--text-secondary)',
                    fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font-body)',
                    transition: 'all 0.15s',
                  }}>{f.label}</button>
                ))}
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-elevated)', borderBottom: '1px solid var(--border)' }}>
                    {['Applicant', 'Location', 'Skills', 'Resume', 'Applied', 'Status', 'Update'].map(h => (
                      <th key={h} style={{ padding: '11px 16px', fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', textAlign: 'left', whiteSpace: 'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {displayed.map(app => (
                    <tr key={app._id}
                      style={{ borderBottom: '1px solid var(--border)', cursor: 'pointer', transition: 'background 0.15s' }}
                      onClick={() => setSelected(app)}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div className="user-avatar" style={{ width: 34, height: 34, fontSize: '0.82rem', flexShrink: 0 }}>
                            {app.applicantId?.name?.[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, color: 'var(--text-primary)', fontSize: '0.875rem' }}>{app.applicantId?.name}</div>
                            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{app.applicantId?.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        {app.applicantId?.location || '—'}
                      </td>
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                          {app.applicantId?.skills?.slice(0, 3).map(s => <span key={s} className="skill-tag">{s}</span>)}
                          {(app.applicantId?.skills?.length || 0) > 3 && (
                            <span className="skill-tag" style={{ color: 'var(--text-muted)' }}>+{app.applicantId.skills.length - 3}</span>
                          )}
                        </div>
                      </td>
                      <td style={{ padding: '13px 16px' }} onClick={e => e.stopPropagation()}>
                        {(app.resumeUrl || app.applicantId?.resumeUrl) ? (
                          <a href={app.resumeUrl || app.applicantId.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-teal btn-sm">📄 View</a>
                        ) : <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>—</span>}
                      </td>
                      <td style={{ padding: '13px 16px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>{timeAgo(app.createdAt)}</td>
                      <td style={{ padding: '13px 16px' }} onClick={e => e.stopPropagation()}>
                        <span className={`badge badge-${app.status}`}>{app.status}</span>
                      </td>
                      <td style={{ padding: '13px 16px' }} onClick={e => e.stopPropagation()}>
                        <select className="filter-select" value={app.status}
                          onChange={e => handleStatusChange(app._id, e.target.value)}
                          style={{ fontSize: '0.78rem' }}>
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="shortlisted">Shortlisted</option>
                          <option value="accepted">Accept ✓</option>
                          <option value="rejected">Reject ✕</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {displayed.length === 0 && (
                <div className="empty-state" style={{ padding: '30px 0' }}>
                  <div className="empty-title">No applicants in this stage</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Applicant drawer — renders on top of the panel */}
      {selected && (
        <ApplicantDrawer
          app={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}

/* ── Main MyJobs Page ───────────────────────────────────── */
export default function MyJobs() {
  const [jobs, setJobs]         = useState([]);
  const [loading, setLoading]   = useState(true);
  const [activeJob, setActiveJob] = useState(null);
  const navigate = useNavigate();

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/jobs/employer/my-jobs');
      setJobs(data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleDelete = async id => {
    if (!window.confirm('Delete this job? All related applications will be removed.')) return;
    try {
      await api.delete(`/jobs/${id}`);
      setJobs(prev => prev.filter(j => j._id !== id));
    } catch (err) { alert(err.response?.data?.message || 'Delete failed'); }
  };

  const handleStatusToggle = async (job) => {
    const newStatus = job.status === 'active' ? 'closed' : 'active';
    try {
      const { data } = await api.put(`/jobs/${job._id}`, { status: newStatus });
      setJobs(prev => prev.map(j => j._id === data._id ? data : j));
    } catch (err) { alert('Failed to update status'); }
  };

  const totalApps   = jobs.reduce((s, j) => s + (j.applicationsCount || 0), 0);
  const activeCount = jobs.filter(j => j.status === 'active').length;
  const closedCount = jobs.filter(j => j.status === 'closed').length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h2>My Job Listings</h2>
          <p>{jobs.length} job{jobs.length !== 1 ? 's' : ''} posted</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/post-job')}>＋ Post a Job</button>
      </div>

      {!loading && jobs.length > 0 && (
        <div className="stat-grid" style={{ marginBottom: 24 }}>
          {[
            { label: 'Total Jobs',    value: jobs.length,  sub: 'All listings',     color: 'accent'  },
            { label: 'Active',        value: activeCount,  sub: 'Currently live',   color: 'teal'    },
            { label: 'Closed',        value: closedCount,  sub: 'No longer hiring', color: 'rose'    },
            { label: 'Total Applied', value: totalApps,    sub: 'Across all jobs',  color: 'violet'  },
          ].map(s => (
            <div key={s.label} className={`stat-card ${s.color}`}>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-sub">{s.sub}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <div className="loading-screen"><div className="spinner" /></div>
      ) : jobs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <div className="empty-title">No jobs posted yet</div>
          <div className="empty-desc">Post your first job to start finding candidates</div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => navigate('/post-job')}>Post a Job</button>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Type</th>
                <th>Salary</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Deadline</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(job => {
                const isExpired = job.deadline && new Date(job.deadline) < new Date();
                return (
                  <tr key={job._id}>
                    <td>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{job.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                        📍 {job.location} · {job.experience}
                      </div>
                    </td>
                    <td><span className="meta-tag">{job.type}</span></td>
                    <td style={{ color: 'var(--teal)', fontWeight: 500 }}>{formatSalary(job.salary)}</td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setActiveJob(job)}
                        style={{ color: job.applicationsCount > 0 ? 'var(--accent)' : 'var(--text-muted)', fontWeight: job.applicationsCount > 0 ? 600 : 400 }}
                      >
                        {job.applicationsCount > 0 ? `${job.applicationsCount} applicant${job.applicationsCount !== 1 ? 's' : ''} →` : 'No applicants'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <span className={`badge badge-${job.status}`}>{job.status}</span>
                        {isExpired && <span className="badge badge-closed" style={{ fontSize: '0.62rem' }}>Expired</span>}
                      </div>
                    </td>
                    <td style={{ fontSize: '0.82rem', color: isExpired ? 'var(--rose)' : 'var(--text-muted)' }}>
                      {job.deadline ? new Date(job.deadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className={`btn btn-sm ${job.status === 'active' ? 'btn-secondary' : 'btn-teal'}`} onClick={() => handleStatusToggle(job)}>
                          {job.status === 'active' ? 'Close' : 'Reopen'}
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/edit-job/${job._id}`)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job._id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Applicants panel — renders at top level, z-index 1000 */}
      {activeJob && (
        <ApplicantsPanel job={activeJob} onClose={() => setActiveJob(null)} />
      )}
    </div>
  );
}
