import React, { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const ORDER_STATUSES = ['placed', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState({ status: '', note: '' });
  const [updating, setUpdating] = useState(false);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 15 });
      if (filter) params.set('status', filter);
      const { data } = await api.get(`/orders?${params}`);
      setOrders(data.orders);
      setTotalPages(data.pages);
    } finally { setLoading(false); }
  }, [filter, page]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);
  useEffect(() => { setPage(1); }, [filter]);

  const openOrder = (order) => {
    setSelectedOrder(order);
    setStatusUpdate({ status: order.orderStatus, note: '' });
  };

  const handleStatusUpdate = async () => {
    if (!statusUpdate.status) return;
    setUpdating(true);
    try {
      await api.put(`/orders/${selectedOrder._id}/status`, statusUpdate);
      toast.success('Status updated');
      setSelectedOrder(null);
      fetchOrders();
    } catch (err) {
      toast.error('Failed to update status');
    } finally { setUpdating(false); }
  };

  const formatPrice = (p) => new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  return (
    <AdminLayout title="Orders">
      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
        {['', ...ORDER_STATUSES].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className="admin-btn"
            style={{
              background: filter === s ? 'var(--admin-primary)' : 'var(--admin-white)',
              color: filter === s ? 'var(--ivory)' : 'var(--admin-muted)',
              border: '1px solid var(--admin-border)',
              fontSize: '0.72rem', padding: '6px 14px',
            }}
          >
            {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
          </button>
        ))}
      </div>

      <div className="admin-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--admin-muted)' }}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--admin-muted)' }}>No orders found</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>City</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th>Source</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 600, fontFamily: 'monospace' }}>{order.orderNumber}</td>
                    <td style={{ color: 'var(--admin-muted)', fontSize: '0.78rem' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{order.user?.name || 'Guest'}</div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)' }}>{order.user?.email || order.guestEmail || order.shippingAddress?.phone}</div>
                    </td>
                    <td style={{ color: 'var(--admin-muted)' }}>{order.shippingAddress?.city}</td>
                    <td style={{ textAlign: 'center' }}>{order.items?.length}</td>
                    <td style={{ fontWeight: 500 }}>{formatPrice(order.total)}</td>
                    <td><span className={`badge-status badge-${order.paymentStatus}`}>{order.paymentStatus}</span></td>
                    <td><span className={`badge-status badge-${order.orderStatus}`}>{order.orderStatus}</span></td>
                    <td style={{ fontSize: '0.72rem', color: 'var(--admin-muted)' }}>{order.source || '—'}</td>
                    <td>
                      <button className="admin-btn admin-btn-ghost" onClick={() => openOrder(order)} style={{ fontSize: '0.72rem' }}>
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '20px' }}>
          {[...Array(totalPages)].map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className="admin-btn"
              style={{
                background: page === i + 1 ? 'var(--admin-primary)' : 'var(--admin-white)',
                color: page === i + 1 ? 'var(--ivory)' : 'var(--admin-muted)',
                border: '1px solid var(--admin-border)',
                width: '36px', height: '36px', padding: 0,
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && setSelectedOrder(null)}>
          <div className="admin-modal" style={{ maxWidth: '680px' }}>
            <div className="admin-modal__header">
              <h3>Order {selectedOrder.orderNumber}</h3>
              <button className="admin-modal__close" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>
            <div className="admin-modal__body">
              {/* Order Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '4px' }}>Customer</div>
                  <div>{selectedOrder.user?.name || 'Guest'}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--admin-muted)' }}>{selectedOrder.shippingAddress?.phone}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '4px' }}>Delivery Address</div>
                  <div>{selectedOrder.shippingAddress?.fullName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--admin-muted)' }}>{selectedOrder.shippingAddress?.city}, Cameroon</div>
                  {selectedOrder.shippingAddress?.notes && <div style={{ fontSize: '0.78rem', color: 'var(--admin-muted)', fontStyle: 'italic' }}>Note: {selectedOrder.shippingAddress.notes}</div>}
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '4px' }}>Payment</div>
                  <span className={`badge-status badge-${selectedOrder.paymentStatus}`}>{selectedOrder.paymentStatus}</span>
                  <div style={{ fontSize: '0.78rem', color: 'var(--admin-muted)', marginTop: '4px' }}>{selectedOrder.paymentMethod}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '4px' }}>Total</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 600 }}>{formatPrice(selectedOrder.total)}</div>
                </div>
              </div>

              {/* Items */}
              <div style={{ borderTop: '1px solid var(--admin-border)', paddingTop: '16px', marginBottom: '20px' }}>
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '12px' }}>Items</div>
                {selectedOrder.items?.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid var(--admin-border)' }}>
                    {item.image && <img src={item.image} alt={item.name} style={{ width: '48px', height: '60px', objectFit: 'cover' }} />}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{item.name}</div>
                      {item.variant && <div style={{ fontSize: '0.75rem', color: 'var(--admin-muted)' }}>{item.variant}</div>}
                      <div style={{ fontSize: '0.78rem', color: 'var(--admin-muted)' }}>Qty: {item.quantity}</div>
                    </div>
                    <div style={{ fontWeight: 500 }}>{formatPrice(item.price * item.quantity)}</div>
                  </div>
                ))}
              </div>

              {/* Status Update */}
              <div style={{ borderTop: '1px solid var(--admin-border)', paddingTop: '16px' }}>
                <div style={{ fontSize: '0.68rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '12px' }}>Update Status</div>
                <div className="admin-form-grid">
                  <div className="admin-form-group">
                    <label>New Status</label>
                    <select className="admin-form-control" value={statusUpdate.status} onChange={e => setStatusUpdate(s => ({ ...s, status: e.target.value }))}>
                      {ORDER_STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label>Note (optional)</label>
                    <input className="admin-form-control" value={statusUpdate.note} onChange={e => setStatusUpdate(s => ({ ...s, note: e.target.value }))} placeholder="e.g. Picked up by rider" />
                  </div>
                </div>
              </div>
            </div>
            <div className="admin-modal__footer">
              <button className="admin-btn admin-btn-ghost" onClick={() => setSelectedOrder(null)}>Close</button>
              <button className="admin-btn admin-btn-gold" onClick={handleStatusUpdate} disabled={updating}>
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
