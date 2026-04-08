import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: user?.name || '',
    location: user?.location || '',
    bio: user?.bio || '',
    phone: user?.phone || '',
    skills: user?.skills?.join(', ') || '',
    company: user?.company || '',
    resumeUrl: user?.resumeUrl || '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const fileRef = useRef();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleFileUpload = async e => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setMsg({ type: 'error', text: 'File must be under 5MB' });
      return;
    }
    setUploading(true);
    setMsg({ type: '', text: '' });
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const { data } = await api.post('/upload/resume', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm(f => ({ ...f, resumeUrl: data.url }));
      setMsg({ type: 'success', text: `Resume uploaded: ${file.name}` });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async e => {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });
    try {
      const skillsArr = form.skills
        ? form.skills.split(',').map(s => s.trim()).filter(Boolean)
        : [];
      const { data } = await api.put('/users/profile', { ...form, skills: skillsArr });
      updateUser(data);
      setEditing(false);
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      {/* Profile Header */}
      <div className="profile-header-card">
        <div className="profile-avatar-large">{initials}</div>
        <div className="profile-info" style={{ flex: 1 }}>
          <h2>{user?.name}</h2>
          <div className="profile-role">{user?.role}</div>
          <div className="profile-meta">
            {user?.location && <span className="profile-meta-item">📍 {user.location}</span>}
            {user?.phone && <span className="profile-meta-item">📞 {user.phone}</span>}
            {user?.company && <span className="profile-meta-item">🏢 {user.company}</span>}
            <span className="profile-meta-item">✉ {user?.email}</span>
          </div>
        </div>
        {!editing && (
          <button className="btn btn-secondary" onClick={() => setEditing(true)}>
            ✎ Edit Profile
          </button>
        )}
      </div>

      {editing ? (
        /* Edit Form */
        <form onSubmit={handleSave}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header"><span className="card-title">Edit Profile</span></div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input className="form-input" name="name" value={form.name} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Location</label>
                <input className="form-input" name="location" value={form.location} onChange={handleChange} placeholder="City, State" />
              </div>
              {user?.role !== 'seeker' && (
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" name="company" value={form.company} onChange={handleChange} />
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea className="form-textarea" name="bio" value={form.bio} onChange={handleChange} placeholder="Tell us about yourself…" rows={4} />
            </div>

            {user?.role === 'seeker' && (
              <>
                <div className="form-group">
                  <label className="form-label">Skills</label>
                  <input className="form-input" name="skills" value={form.skills} onChange={handleChange} placeholder="React, Node.js, Python (comma separated)" />
                </div>
                <div className="form-group">
                  <label className="form-label">Resume</label>
                  <div style={{
                    border: '1px dashed var(--border-hover)',
                    borderRadius: 'var(--radius-md)',
                    padding: '20px',
                    textAlign: 'center',
                    background: 'var(--bg-elevated)',
                    marginBottom: 10,
                  }}>
                    <div style={{ fontSize: '2rem', marginBottom: 8 }}>📄</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 12 }}>
                      Upload PDF, DOC or DOCX (max 5 MB)
                    </div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                    >
                      {uploading ? <><span className="spin">◌</span> Uploading…</> : '⬆ Choose File'}
                    </button>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Or paste a link:</span>
                    <input
                      className="form-input"
                      name="resumeUrl"
                      value={form.resumeUrl}
                      onChange={handleChange}
                      placeholder="https://drive.google.com/your-resume"
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spin">◌</span> Saving…</> : 'Save Changes'}
            </button>
          </div>
        </form>
      ) : (
        /* View Profile */
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-header"><span className="card-title">About</span></div>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem' }}>
              {user?.bio || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No bio added yet</span>}
            </p>
          </div>

          {user?.role === 'seeker' && (
            <div className="card">
              <div className="card-header"><span className="card-title">Skills</span></div>
              {user?.skills?.length > 0 ? (
                <div className="job-skills">
                  {user.skills.map(s => (
                    <span key={s} className="skill-tag" style={{ padding: '6px 14px' }}>{s}</span>
                  ))}
                </div>
              ) : (
                <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem' }}>No skills added</p>
              )}
            </div>
          )}

          <div className="card">
            <div className="card-header"><span className="card-title">Contact Info</span></div>
            {[
              { icon: '✉', label: 'Email', value: user?.email },
              { icon: '📞', label: 'Phone', value: user?.phone || '—' },
              { icon: '📍', label: 'Location', value: user?.location || '—' },
              user?.role !== 'seeker' && { icon: '🏢', label: 'Company', value: user?.company || '—' },
            ].filter(Boolean).map(item => (
              <div key={item.label} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: '0.875rem' }}>
                <span style={{ fontSize: '1rem', width: 20 }}>{item.icon}</span>
                <span style={{ color: 'var(--text-muted)', width: 70 }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)' }}>{item.value}</span>
              </div>
            ))}
          </div>

          {user?.role === 'seeker' && (
            <div className="card">
              <div className="card-header"><span className="card-title">Resume</span></div>
              {user?.resumeUrl ? (
                <div>
                  <a href={user.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-teal btn-sm">
                    📄 View Resume
                  </a>
                </div>
              ) : (
                <div>
                  <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.875rem', marginBottom: 12 }}>No resume uploaded</p>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>Add Resume URL</button>
                </div>
              )}
            </div>
          )}

          <div className="card">
            <div className="card-header"><span className="card-title">Account Info</span></div>
            {[
              { label: 'Member since', value: new Date(user?.createdAt || Date.now()).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) },
              { label: 'Account type', value: user?.role },
              { label: 'Status', value: 'Active' },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, textTransform: 'capitalize' }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
