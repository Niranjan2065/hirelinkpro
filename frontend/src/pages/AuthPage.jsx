import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('seeker');
  const [form, setForm] = useState({ name: '', email: '', password: '', company: '' });
  const [error, setError] = useState('');
  const { login, register, loading } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    let result;
    if (mode === 'login') {
      result = await login(form.email, form.password);
    } else {
      if (!form.name || !form.email || !form.password)
        return setError('All fields are required');
      if (form.password.length < 6)
        return setError('Password must be at least 6 characters');
      result = await register({ ...form, role });
    }
    if (result.success) navigate('/dashboard');
    else setError(result.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-brand">
          <div className="logo-mark">
            <div className="logo-icon">JB</div>
            <div className="logo-text" style={{ fontSize: '1.4rem' }}>
              Job<span>Board</span>
            </div>
          </div>
          <p>
            {mode === 'login'
              ? 'Welcome back! Sign in to your account'
              : 'Create your account and start your journey'}
          </p>
        </div>

        <div className="auth-card">
          <div className="auth-tabs">
            <button
              className={`auth-tab${mode === 'login' ? ' active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
            >Sign In</button>
            <button
              className={`auth-tab${mode === 'register' ? ' active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
            >Register</button>
          </div>

          {error && <div className="alert alert-error">⚠ {error}</div>}

          {mode === 'register' && (
            <>
              <div style={{ marginBottom: '20px' }}>
                <div className="form-label" style={{ marginBottom: '10px' }}>I am a…</div>
                <div className="role-selector">
                  <div
                    className={`role-option${role === 'seeker' ? ' selected' : ''}`}
                    onClick={() => setRole('seeker')}
                  >
                    <div className="role-icon">🎯</div>
                    <div className="role-name">Job Seeker</div>
                    <div className="role-desc">Looking for work</div>
                  </div>
                  <div
                    className={`role-option${role === 'employer' ? ' selected' : ''}`}
                    onClick={() => setRole('employer')}
                  >
                    <div className="role-icon">🏢</div>
                    <div className="role-name">Employer</div>
                    <div className="role-desc">Hiring talent</div>
                  </div>
                </div>
              </div>
            </>
          )}

          <form onSubmit={handleSubmit}>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Full Name <span className="required">*</span></label>
                <input
                  className="form-input"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </div>
            )}

            {mode === 'register' && role === 'employer' && (
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <input
                  className="form-input"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Your company name"
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Email Address <span className="required">*</span></label>
              <input
                className="form-input"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password <span className="required">*</span></label>
              <input
                className="form-input"
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={mode === 'register' ? 'Min. 6 characters' : 'Your password'}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
            >
              {loading
                ? <><span className="spin">◌</span> Please wait…</>
                : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="auth-footer">
            {mode === 'login' ? (
              <>Don't have an account?{' '}
                <a href="#" onClick={e => { e.preventDefault(); setMode('register'); setError(''); }}>
                  Register here
                </a>
              </>
            ) : (
              <>Already have an account?{' '}
                <a href="#" onClick={e => { e.preventDefault(); setMode('login'); setError(''); }}>
                  Sign in
                </a>
              </>
            )}
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Demo admin: admin@jobboard.com / admin123
        </p>
      </div>
    </div>
  );
}
