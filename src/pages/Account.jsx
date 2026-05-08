import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import SEOHead from '../components/layout/SEOHead';
import toast from 'react-hot-toast';
import './Account.css';

export default function Account() {
  const { user, refreshUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirm: '' });

  useEffect(() => {
    if (tab === 'orders') {
      setOrdersLoading(true);
      api.get('/orders/my')
        .then(({ data }) => setOrders(data.orders))
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
  }, [tab]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/auth/profile', profile);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirm) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await api.put('/auth/password', { currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setSaving(false); }
  };

  const formatPrice = (p) => new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  const STATUS_COLORS = { placed: '#C9A84C', confirmed: '#2196F3', processing: '#9C27B0', shipped: '#FF5722', delivered: '#27AE60', cancelled: '#C0392B' };

  return (
    <>
      <SEOHead title="My Account" noIndex />
      <div className="account-page">
        <div className="container">
          <div className="account-header">
            <h1>My Account</h1>
            <p>Welcome back, <strong>{user?.name}</strong></p>
          </div>
          <div className="account-layout">
            {/* Sidebar */}
            <aside className="account-nav">
              {[['profile', '👤', 'Profile'], ['orders', '📦', 'My Orders'], ['security', '🔒', 'Security']].map(([id, icon, label]) => (
                <button key={id} className={`account-nav__item ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>
                  <span>{icon}</span> {label}
                </button>
              ))}
            </aside>

            {/* Content */}
            <div className="account-content">
              {tab === 'profile' && (
                <div className="account-section">
                  <h2>Profile Information</h2>
                  <form onSubmit={handleProfileSave} className="account-form">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input className="form-control" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input className="form-control" value={user?.email} disabled style={{ opacity: 0.6 }} />
                    </div>
                    <div className="form-group">
                      <label>Phone</label>
                      <input className="form-control" value={profile.phone} onChange={e => setProfile(p => ({ ...p, phone: e.target.value }))} placeholder="6XX XXX XXX" />
                    </div>
                    <button type="submit" className="btn btn-gold" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                  </form>
                </div>
              )}

              {tab === 'orders' && (
                <div className="account-section">
                  <h2>My Orders</h2>
                  {ordersLoading ? <p>Loading orders...</p> : orders.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
                  ) : (
                    <div className="orders-list">
                      {orders.map(order => (
                        <div key={order._id} className="order-card">
                          <div className="order-card__header">
                            <div>
                              <strong>{order.orderNumber}</strong>
                              <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                            </div>
                            <span className="order-status" style={{ color: STATUS_COLORS[order.orderStatus] || '#333' }}>
                              {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                            </span>
                          </div>
                          <div className="order-card__body">
                            <span>{order.items?.length} item(s)</span>
                            <strong>{formatPrice(order.total)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'security' && (
                <div className="account-section">
                  <h2>Change Password</h2>
                  <form onSubmit={handlePasswordChange} className="account-form">
                    <div className="form-group">
                      <label>Current Password</label>
                      <input type="password" className="form-control" value={passwords.currentPassword} onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input type="password" className="form-control" value={passwords.newPassword} onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} required />
                    </div>
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input type="password" className="form-control" value={passwords.confirm} onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))} required />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Updating...' : 'Update Password'}</button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
