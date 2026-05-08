import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import '../../components/admin/AdminLayout.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/stats/dashboard'),
      api.get('/stats/revenue-chart'),
    ]).then(([statsRes, chartRes]) => {
      setStats(statsRes.data.stats);
      setChartData(chartRes.data.chartData);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const formatPrice = (p) => new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p || 0);

  const growthPercent = (curr, prev) => {
    if (!prev || prev === 0) return '+100%';
    const pct = ((curr - prev) / prev * 100).toFixed(0);
    return `${pct > 0 ? '+' : ''}${pct}%`;
  };

  return (
    <AdminLayout title="Dashboard">
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--admin-muted)' }}>Loading dashboard...</div>
      ) : stats && (
        <>
          {/* Stats Cards */}
          <div className="admin-stats-grid">
            <div className="stat-card stat-card--gold">
              <div className="stat-card__label">Total Revenue</div>
              <div className="stat-card__value">{formatPrice(stats.revenue.total)}</div>
              <div className="stat-card__sub">This month: {formatPrice(stats.revenue.thisMonth)}</div>
              <div className="stat-card__icon">💰</div>
            </div>
            <div className="stat-card stat-card--blue">
              <div className="stat-card__label">Total Orders</div>
              <div className="stat-card__value">{stats.orders.total.toLocaleString()}</div>
              <div className="stat-card__sub">{stats.orders.pending} pending</div>
              <div className="stat-card__icon">📦</div>
            </div>
            <div className="stat-card stat-card--green">
              <div className="stat-card__label">Products</div>
              <div className="stat-card__value">{stats.products.total}</div>
              <div className="stat-card__sub" style={{ color: stats.products.lowStock > 0 ? '#F39C12' : undefined }}>
                {stats.products.lowStock} low stock
              </div>
              <div className="stat-card__icon">👜</div>
            </div>
            <div className="stat-card stat-card--purple">
              <div className="stat-card__label">Customers</div>
              <div className="stat-card__value">{stats.customers.total.toLocaleString()}</div>
              <div className="stat-card__sub">{growthPercent(stats.revenue.thisMonth, stats.revenue.lastMonth)} vs last month</div>
              <div className="stat-card__icon">👥</div>
            </div>
          </div>

          {/* Revenue Chart */}
          <div className="admin-card" style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 400 }}>Revenue (Last 12 Months)</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--admin-muted)' }}>XAF</span>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EDE7" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8892A4' }} tickFormatter={v => v.slice(5)} />
                <YAxis tick={{ fontSize: 11, fill: '#8892A4' }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(value) => [formatPrice(value), 'Revenue']}
                  labelStyle={{ fontSize: '0.8rem' }}
                  contentStyle={{ border: '1px solid #E8EBF0', borderRadius: '4px', fontSize: '0.82rem' }}
                />
                <Line type="monotone" dataKey="revenue" stroke="#C9A84C" strokeWidth={2} dot={{ fill: '#C9A84C', r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Recent Orders */}
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 400 }}>Recent Orders</h3>
                <Link to="/admin/orders" style={{ fontSize: '0.72rem', color: 'var(--admin-gold)', letterSpacing: '0.1em' }}>View All →</Link>
              </div>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Customer</th>
                    <th>Status</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentOrders?.map(order => (
                    <tr key={order._id}>
                      <td style={{ fontWeight: 500 }}>{order.orderNumber}</td>
                      <td style={{ color: 'var(--admin-muted)' }}>{order.user?.name || 'Guest'}</td>
                      <td><span className={`badge-status badge-${order.orderStatus}`}>{order.orderStatus}</span></td>
                      <td>{formatPrice(order.total)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Top Products */}
            <div className="admin-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 400 }}>Top Sellers</h3>
                <Link to="/admin/products" style={{ fontSize: '0.72rem', color: 'var(--admin-gold)', letterSpacing: '0.1em' }}>View All →</Link>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {stats.topProducts?.map((product, i) => (
                  <div key={product._id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ width: '20px', fontSize: '0.7rem', color: 'var(--admin-muted)', fontWeight: 600 }}>#{i + 1}</span>
                    {product.images?.[0] && (
                      <img src={product.images[0].url} alt={product.name} style={{ width: '40px', height: '48px', objectFit: 'cover' }} />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{product.name}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)' }}>{product.soldCount} sold</div>
                    </div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>
                      {new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(product.price)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Traffic Sources */}
          {stats.salesBySource?.length > 0 && (
            <div className="admin-card" style={{ marginTop: '24px' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 400, marginBottom: '16px' }}>
                Traffic Sources (Social Media Performance)
              </h3>
              <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                {stats.salesBySource.map(src => (
                  <div key={src._id} style={{ background: 'var(--admin-bg)', padding: '16px 20px', flex: '1', minWidth: '140px' }}>
                    <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '6px' }}>
                      {src._id}
                    </div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 600 }}>{src.count}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--admin-muted)' }}>orders</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
