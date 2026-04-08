import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

const PAGE_TITLES = {
  '/dashboard':     'Dashboard',
  '/jobs':          'Browse Jobs',
  '/applications':  'My Applications',
  '/profile':       'My Profile',
  '/post-job':      'Post a Job',
  '/my-jobs':       'My Job Listings',
  '/admin/users':   'Manage Users',
  '/admin/jobs':    'Manage Jobs',
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const title = PAGE_TITLES[location.pathname] || 'JobBoard';

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="btn btn-ghost btn-sm hamburger-btn"
              onClick={() => setSidebarOpen(o => !o)}
              style={{ padding: '8px' }}
              aria-label="Toggle menu"
            >☰</button>
            <span className="page-title">{title}</span>
          </div>
          <div className="topbar-right">
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
          </div>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
