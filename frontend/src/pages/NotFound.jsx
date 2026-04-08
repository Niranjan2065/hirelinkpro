import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg-primary)', padding: 24,
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          fontFamily: 'var(--font-display)', fontSize: '8rem', fontWeight: 800,
          color: 'var(--bg-elevated)', lineHeight: 1, marginBottom: 8,
          userSelect: 'none',
        }}>404</div>
        <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>
          Page not found
        </h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 28, maxWidth: 320 }}>
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </button>
          <button className="btn btn-secondary" onClick={() => navigate(-1)}>
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
