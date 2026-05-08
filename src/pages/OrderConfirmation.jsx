import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import SEOHead from '../components/layout/SEOHead';
import './OrderConfirmation.css';

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => { setOrder(data.order); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const formatPrice = (p) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  if (loading) return <div style={{ padding: '80px', textAlign: 'center' }}>Loading...</div>;

  return (
    <>
      <SEOHead title="Order Confirmed" noIndex />
      <div className="confirmation-page">
        <div className="container">
          <div className="confirmation-card">
            <div className="confirmation-icon">✓</div>
            <h1>Order Confirmed!</h1>
            <p className="confirmation-subtitle">
              Thank you for your order. We'll prepare it right away.
            </p>

            {order && (
              <>
                <div className="confirmation-meta">
                  <div className="meta-item">
                    <span>Order Number</span>
                    <strong>{order.orderNumber}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Payment</span>
                    <strong className={`status-badge status-${order.paymentStatus}`}>
                      {order.paymentStatus === 'paid' ? '✅ Paid' : order.paymentMethod === 'cash_on_delivery' ? '💵 Cash on Delivery' : '⏳ Pending'}
                    </strong>
                  </div>
                  <div className="meta-item">
                    <span>Delivering to</span>
                    <strong>{order.shippingAddress?.city}, Cameroon</strong>
                  </div>
                  <div className="meta-item">
                    <span>Total</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>
                </div>

                <div className="confirmation-items">
                  <h3>Items Ordered</h3>
                  {order.items?.map((item, i) => (
                    <div key={i} className="conf-item">
                      {item.image && <img src={item.image} alt={item.name} />}
                      <div>
                        <strong>{item.name}</strong>
                        {item.variant && <span> — {item.variant}</span>}
                        <div>Qty: {item.quantity}</div>
                      </div>
                      <div>{formatPrice(item.price * item.quantity)}</div>
                    </div>
                  ))}
                </div>

                <div className="confirmation-track">
                  <p>Track your order anytime using your order number:</p>
                  <Link to={`/track/${order.orderNumber}`} className="btn btn-outline">
                    Track Order: {order.orderNumber}
                  </Link>
                </div>
              </>
            )}

            <div className="confirmation-actions">
              <Link to="/shop" className="btn btn-gold">Continue Shopping</Link>
              <a
                href={`https://wa.me/${import.meta.env.VITE_WHATSAPP || '237653344368'}?text=Hi! I placed order ${order?.orderNumber}. Can you give me an update?`}
                target="_blank" rel="noopener noreferrer"
                className="btn btn-outline"
              >
                💬 WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
