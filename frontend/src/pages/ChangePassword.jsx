import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function ChangePassword() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setMsg({ type: '', text: '' });
    if (form.newPassword !== form.confirmPassword)
      return setMsg({ type: 'error', text: 'New passwords do not match' });
    if (form.newPassword.length < 6)
      return setMsg({ type: 'error', text: 'Password must be at least 6 characters' });

    setLoading(true);
    try {
      await api.put('/users/change-password', {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setMsg({ type: 'success', text: 'Password changed successfully!' });
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => navigate('/profile'), 2000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Failed to change password' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-header-left">
          <h2>Change Password</h2>
          <p>Update your account password</p>
        </div>
      </div>

      {msg.text && <div className={`alert alert-${msg.type}`}>{msg.text}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password <span className="required">*</span></label>
            <input
              className="form-input"
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              placeholder="Your current password"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password <span className="required">*</span></label>
            <input
              className="form-input"
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="Min. 6 characters"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password <span className="required">*</span></label>
            <input
              className="form-input"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat new password"
              required
            />
            {form.confirmPassword && form.newPassword !== form.confirmPassword && (
              <div className="form-error">Passwords do not match</div>
            )}
          </div>

          {/* Strength indicator */}
          {form.newPassword && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                Password strength
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {[1, 2, 3, 4].map(level => {
                  const strength = Math.min(
                    (form.newPassword.length >= 8 ? 1 : 0) +
                    (/[A-Z]/.test(form.newPassword) ? 1 : 0) +
                    (/[0-9]/.test(form.newPassword) ? 1 : 0) +
                    (/[^A-Za-z0-9]/.test(form.newPassword) ? 1 : 0),
                    4
                  );
                  const colors = ['var(--rose)', 'var(--accent)', 'var(--teal)', 'var(--teal)'];
                  return (
                    <div key={level} style={{
                      flex: 1, height: 4, borderRadius: 2,
                      background: level <= strength ? colors[strength - 1] : 'var(--border)',
                      transition: 'background 0.3s',
                    }} />
                  );
                })}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                Tip: Use uppercase, numbers, and special characters for a strong password
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/profile')}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? <><span className="spin">◌</span> Updating…</> : '🔒 Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
