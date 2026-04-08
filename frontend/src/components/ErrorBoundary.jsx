import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--bg-primary)', padding: 24, textAlign: 'center',
        }}>
          <div>
            <div style={{ fontSize: '4rem', marginBottom: 16 }}>⚠</div>
            <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: 10, color: 'var(--text-primary)' }}>
              Something went wrong
            </h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: 24, maxWidth: 360 }}>
              An unexpected error occurred. Please refresh the page or go back to the dashboard.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >Refresh Page</button>
              <button
                className="btn btn-secondary"
                onClick={() => { this.setState({ hasError: false }); window.location.href = '/dashboard'; }}
              >Go to Dashboard</button>
            </div>
            {process.env.NODE_ENV === 'development' && (
              <details style={{
                marginTop: 24, textAlign: 'left',
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                padding: 16, maxWidth: 560,
              }}>
                <summary style={{ cursor: 'pointer', color: 'var(--rose)', fontSize: '0.85rem', marginBottom: 8 }}>
                  Error details (dev only)
                </summary>
                <pre style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                  {this.state.error?.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
