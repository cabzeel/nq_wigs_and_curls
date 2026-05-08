import React, { useState } from 'react';
import api from '../utils/api';
import SEOHead from '../components/layout/SEOHead';
import './OrderTracking.css';

const STATUS_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
const STATUS_LABELS = { placed: 'Order Placed', confirmed: 'Confirmed', processing: 'Processing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' };

export default function OrderTracking() {
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!orderNumber.trim()) return;
    setLoading(true); setError(''); setOrder(null);
    try {
      const { data } = await api.get(`/orders/track/${orderNumber.trim()}`);
      setOrder(data.order);
    } catch (err) {
      setError('Order not found. Please check your order number.');
    } finally { setLoading(false); }
  };

  const currentStep = order ? STATUS_STEPS.indexOf(order.orderStatus) : -1;
  const formatPrice = (p) => new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  return (
    <>
      <SEOHead title="Track Your Order" description="Track your NQ Wigs & Curls order status in real time." />
      <div className="tracking-page">
        <div className="container">
          <div className="tracking-hero">
            <h1>Track Your Order</h1>
            <p>Enter your order number to see the latest status</p>
          </div>

          <form onSubmit={handleTrack} className="tracking-form">
            <input
              type="text" className="form-control" placeholder="e.g. GLM-00001"
              value={orderNumber} onChange={e => setOrderNumber(e.target.value)}
              style={{ fontSize: '1rem', padding: '14px 20px' }}
            />
            <button type="submit" className="btn btn-gold" disabled={loading}>
              {loading ? 'Searching...' : 'Track Order'}
            </button>
          </form>

          {error && <p className="tracking-error">{error}</p>}

          {order && (
            <div className="tracking-result">
              <div className="tracking-header">
                <div>
                  <h2>Order {order.orderNumber}</h2>
                  <p className="tracking-date">Placed {new Date(order.createdAt).toLocaleDateString('en-CM', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div className="tracking-total">
                  <span>Total</span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
              </div>

              {/* Progress */}
              {order.orderStatus !== 'cancelled' ? (
                <div className="tracking-progress">
                  {STATUS_STEPS.map((step, i) => (
                    <div key={step} className={`progress-step ${i <= currentStep ? 'progress-step--done' : ''} ${i === currentStep ? 'progress-step--current' : ''}`}>
                      <div className="progress-step__dot">
                        {i < currentStep ? '✓' : i + 1}
                      </div>
                      <span>{STATUS_LABELS[step]}</span>
                      {i < STATUS_STEPS.length - 1 && <div className={`progress-line ${i < currentStep ? 'progress-line--done' : ''}`} />}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="tracking-cancelled">❌ This order has been cancelled</div>
              )}

              {/* Status History */}
              <div className="tracking-history">
                <h3>Status History</h3>
                {order.statusHistory?.map((h, i) => (
                  <div key={i} className="history-item">
                    <div className="history-dot" />
                    <div>
                      <strong>{STATUS_LABELS[h.status] || h.status}</strong>
                      <p>{h.note}</p>
                      <span>{new Date(h.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Shipping info */}
              <div className="tracking-address">
                <h3>Delivery Address</h3>
                <p>{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.phone}</p>
                <p>{order.shippingAddress?.city}, Cameroon</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
