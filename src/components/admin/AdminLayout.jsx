import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import './AdminLayout.css';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/products', label: 'Products', icon: '👜' },
  { to: '/admin/orders', label: 'Orders', icon: '📦' },
  { to: '/admin/categories', label: 'Categories', icon: '🏷️' },
  { to: '/admin/messages', label: 'Messages', icon: '💬' },
];

export default function AdminLayout({ children, title }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const { data } = await api.get('/chat/sessions');
        const total = (data.sessions || []).reduce((sum, s) => sum + (s.unread || 0), 0);
        setUnreadMessages(total);
      } catch (_) {}
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className={`admin-wrapper ${sidebarOpen ? '' : 'admin-wrapper--collapsed'}`}>
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__logo">
          <span className="admin-sidebar__logo-text">nq</span>
          <span className="admin-sidebar__logo-sub">ADMIN</span>
        </div>
        <nav className="admin-sidebar__nav">
          {NAV.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'admin-nav-item--active' : ''}`}
            >
              <span className="admin-nav-item__icon">{item.icon}</span>
              <span className="admin-nav-item__label">{item.label}</span>
              {item.label === 'Messages' && unreadMessages > 0 && (
                <span className="admin-nav-item__badge">{unreadMessages}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar__footer">
          <div className="admin-user">
            <div className="admin-user__avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="admin-user__info">
              <strong>{user?.name}</strong>
              <span>Admin</span>
            </div>
          </div>
          <button className="admin-logout" onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      {/* Main */}
      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-toggle" onClick={() => setSidebarOpen(s => !s)}>
            ☰
          </button>
          <h1 className="admin-topbar__title">{title}</h1>
          <a href="/" target="_blank" rel="noopener noreferrer" className="admin-topbar__store-link">
            View Store →
          </a>
        </header>
        <div className="admin-content">{children}</div>
      </div>
    </div>
  );
}
