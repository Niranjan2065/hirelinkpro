import React, { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext();

let toastId = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  }, []);

  const remove = id => setToasts(prev => prev.filter(t => t.id !== id));

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div style={{
        position: 'fixed', bottom: 24, right: 24,
        zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10,
        pointerEvents: 'none',
      }}>
        {toasts.map(t => (
          <div
            key={t.id}
            onClick={() => remove(t.id)}
            style={{
              pointerEvents: 'all',
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '13px 18px',
              background: 'var(--bg-elevated)',
              border: `1px solid ${
                t.type === 'success' ? 'rgba(56,201,176,0.35)' :
                t.type === 'error'   ? 'rgba(240,96,112,0.35)' :
                'rgba(167,139,250,0.35)'
              }`,
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
              fontSize: '0.875rem',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              minWidth: 260, maxWidth: 380,
              animation: 'slideUp 0.25s ease',
            }}
          >
            <span style={{ fontSize: '1.1rem' }}>
              {t.type === 'success' ? '✓' : t.type === 'error' ? '⚠' : 'ℹ'}
            </span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>✕</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
