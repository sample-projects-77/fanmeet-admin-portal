import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  DashboardSquare02Icon,
  UserMultipleIcon,
  Clock02Icon,
  SecurityBlockIcon,
  Logout02Icon,
  Menu02Icon,
  Cancel01Icon,
} from '@hugeicons/core-free-icons';
import './AdminLayout.css';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: DashboardSquare02Icon },
  { path: '/users', label: 'User Management', icon: UserMultipleIcon },
  { path: '/inactive-creators', label: 'Inactive Creators', icon: Clock02Icon },
  { path: '/blocked-users', label: 'Blocked Users', icon: SecurityBlockIcon },
];

function AdminLayout({ children, title, subtitle, topbarRight }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Close mobile nav on route change
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile nav is open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileNavOpen]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    navigate('/login', { replace: true });
  };

  const userFromStorage = JSON.parse(localStorage.getItem('adminUser') || '{}');
  const initials = (userFromStorage.userName || userFromStorage.email || 'A').charAt(0).toUpperCase();

  return (
    <div className="admin-layout">
      {/* Mobile nav overlay */}
      {mobileNavOpen && (
        <div className="admin-mobile-overlay" onClick={() => setMobileNavOpen(false)} />
      )}

      <aside className={`admin-sidebar ${mobileNavOpen ? 'admin-sidebar--open' : ''}`}>
        <div className="admin-sidebar-brand">
          <img src={`${process.env.PUBLIC_URL || ''}/logo.png`} alt="Fan Session" className="admin-sidebar-logo" />
          <div className="admin-sidebar-brand-text">
            <span className="admin-sidebar-brand-name">Fan Session</span>
            <span className="admin-sidebar-brand-label">Admin</span>
          </div>
          <button
            type="button"
            className="admin-sidebar-close"
            onClick={() => setMobileNavOpen(false)}
          >
            <HugeiconsIcon icon={Cancel01Icon} size={20} />
          </button>
        </div>

        <nav className="admin-sidebar-nav">
          {navItems.map((item) => (
            <button
              key={item.path}
              type="button"
              className={`admin-sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="admin-sidebar-link-icon">
                <HugeiconsIcon icon={item.icon} size={20} />
              </span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-sidebar-user">
            <div className="admin-sidebar-avatar">{initials}</div>
            <div className="admin-sidebar-user-info">
              <div className="admin-sidebar-user-name">{userFromStorage.userName || userFromStorage.email}</div>
              <div className="admin-sidebar-user-role">Administrator</div>
            </div>
            <button type="button" className="admin-sidebar-logout" onClick={handleLogout} title="Sign out">
              <HugeiconsIcon icon={Logout02Icon} size={18} />
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-content">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button
              type="button"
              className="admin-mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
            >
              <HugeiconsIcon icon={Menu02Icon} size={22} />
            </button>
            <div>
              <h1 className="admin-topbar-title">{title}</h1>
              {subtitle && <p className="admin-topbar-subtitle">{subtitle}</p>}
            </div>
          </div>
          {topbarRight && <div className="admin-topbar-right">{topbarRight}</div>}
        </header>

        <main className="admin-main">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
