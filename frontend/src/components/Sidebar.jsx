import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SEEKER_NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/jobs', icon: '🔍', label: 'Browse Jobs' },
  { to: '/saved-jobs', icon: '🔖', label: 'Saved Jobs' },
  { to: '/applications', icon: '📋', label: 'My Applications' },
  { to: '/profile', icon: '👤', label: 'Profile' },
  { to: '/change-password', icon: '🔒', label: 'Change Password' },
];

const EMPLOYER_NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/post-job', icon: '＋', label: 'Post a Job' },
  { to: '/my-jobs', icon: '📁', label: 'My Job Listings' },
  { to: '/profile', icon: '👤', label: 'Profile' },
  { to: '/change-password', icon: '🔒', label: 'Change Password' },
];

const ADMIN_NAV = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/admin/users', icon: '👥', label: 'Manage Users' },
  { to: '/admin/jobs', icon: '📁', label: 'Manage Jobs' },
  { to: '/jobs', icon: '🔍', label: 'Browse Jobs' },
  { to: '/profile', icon: '👤', label: 'Profile' },
  { to: '/change-password', icon: '🔒', label: 'Change Password' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const navItems =
    user?.role === 'employer' ? EMPLOYER_NAV :
    user?.role === 'admin'    ? ADMIN_NAV    :
    SEEKER_NAV;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() || '?';

  return (
    <>
      <div
        className="sidebar-backdrop"
        onClick={onClose}
        style={{ display: 'none' }}
      />
      <aside className={`sidebar${isOpen ? ' open' : ''}`}>
        <div className="sidebar-logo">
          <div className="logo-mark">
            <div className="logo-icon">JB</div>
            <div className="logo-text">Job<span>Board</span></div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              onClick={onClose}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-card" onClick={handleLogout} title="Click to logout">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.role} · logout</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
