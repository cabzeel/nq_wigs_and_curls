import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import SEOHead from '../components/layout/SEOHead';
import MomoQrWidget from '../components/payment/MomoQrWidget';
import { Icon } from '../components/ui/Icons';
import './Checkout.css';

const STEPS = ['Details', 'Review', 'Payment'];

export default function Checkout() {
  const { items, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [step, setStep]             = useState(0);
  const [loading, setLoading]       = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const placedOrderRef = useRef(null);

  const [form, setForm] = useState({
    fullName: user?.name || '', phone: user?.phone || '',
    city: '', street: '', notes: '',
    email: user?.email || '',
    paymentMethod: 'momo',
  });

  const shippingFee = total >= 50000 ? 0 : 2000;
  const grandTotal  = total + shippingFee;

  const fmt = (p) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        items: items.map(i => ({ product: i.product, quantity: i.quantity, variant: i.variant })),
        shippingAddress: { fullName: form.fullName, phone: form.phone, city: form.city, street: form.street, notes: form.notes },
        paymentMethod: form.paymentMethod,
        guestEmail: !user ? form.email : undefined,
        source: sessionStorage.getItem('utm_source'),
        medium: sessionStorage.getItem('utm_medium'),
        campaign: sessionStorage.getItem('utm_campaign'),
      });
      placedOrderRef.current = data.order;
      return data.order;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
      return null;
    } finally { setLoading(false); }
  };

  const handleNextStep = async () => {
    if (step === 0) {
      if (!form.fullName || !form.phone || !form.city) { toast.error('Please fill in all required fields.'); return; }
      setStep(1); return;
    }
    if (step === 1) {
      const order = await placeOrder();
      if (order) { setOrderPlaced(true); setStep(2); } return;
    }
    if (step === 2 && form.paymentMethod === 'cash_on_delivery') {
      clearCart();
      navigate(`/order-confirmation/${placedOrderRef.current._id}`);
    }
  };

  const handleMomoSuccess = () => {
    clearCart();
    setTimeout(() => navigate(`/order-confirmation/${placedOrderRef.current._id}`), 1800);
  };

  if (items.length === 0 && !placedOrderRef.current) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem' }}>Your cart is empty</h2>
    </div>
  );

  return (
    <>
      <SEOHead title="Checkout" noIndex />
      <div className="checkout-page">
        <div className="container">
          <h1 className="checkout-title">Checkout</h1>

          {/* Step indicator */}
          <div className="checkout-steps">
            {STEPS.map((s, i) => (
              <div key={s} className={`checkout-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}>
                <span className="checkout-step__num">
                  {i < step ? <Icon.Check size={12} /> : i + 1}
                </span>
                <span>{s}</span>
              </div>
            ))}
          </div>

          <div className="checkout-layout">
            <div className="checkout-form">

              {/* Step 0: Delivery */}
              {step === 0 && (
                <div className="checkout-section">
                  <h3>Delivery Details</h3>
                  <div className="form-grid">
                    {!user && (
                      <div className="form-group form-grid__full">
                        <label>Email</label>
                        <input name="email" type="email" value={form.email} onChange={handleChange} className="form-control" placeholder="your@email.com" />
                      </div>
                    )}
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input name="fullName" value={form.fullName} onChange={handleChange} className="form-control" required />
                    </div>
                    <div className="form-group">
                      <label>Phone *</label>
                      <input name="phone" value={form.phone} onChange={handleChange} className="form-control" placeholder="6XX XXX XXX" required />
                    </div>
                    <div className="form-group">
                      <label>City *</label>
                      <input name="city" value={form.city} onChange={handleChange} className="form-control" placeholder="Douala, Yaoundé..." required />
                    </div>
                    <div className="form-group">
                      <label>Street / Neighbourhood</label>
                      <input name="street" value={form.street} onChange={handleChange} className="form-control" />
                    </div>
                    <div className="form-group form-grid__full">
                      <label>Delivery Notes</label>
                      <textarea name="notes" value={form.notes} onChange={handleChange} className="form-control" rows={3} placeholder="e.g. Near the blue building..." />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 1: Review */}
              {step === 1 && (
                <div className="checkout-section">
                  <h3>Review Your Order</h3>
                  <ul className="review-items">
                    {items.map(item => (
                      <li key={item.key} className="review-item">
                        {item.image && <img src={item.image} alt={item.name} />}
                        <div>
                          <strong>{item.name}</strong>
                          {item.variant && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}> — {item.variant}</span>}
                          <div>Qty: {item.quantity}</div>
                        </div>
                        <div>{fmt(item.price * item.quantity)}</div>
                      </li>
                    ))}
                  </ul>
                  <div className="review-address">
                    <strong>Delivering to:</strong>
                    <p>{form.fullName}, {form.phone}</p>
                    <p>{form.street && `${form.street}, `}{form.city}, Cameroon</p>
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <div className="checkout-section">
                  <h3>Payment</h3>

                  {/* Payment method selector */}
                  {!orderPlaced && (
                    <div className="payment-options">
                      <label className={`payment-option ${form.paymentMethod === 'momo' ? 'payment-option--active' : ''}`}>
                        <input type="radio" name="paymentMethod" value="momo" checked={form.paymentMethod === 'momo'} onChange={handleChange} />
                        <div className="payment-option__content">
                          <div className="payment-option__icon"><Icon.QrCode size={22} /></div>
                          <div>
                            <strong>MTN Mobile Money</strong>
                            <p>Scan QR code &amp; upload payment proof</p>
                          </div>
                        </div>
                      </label>
                      <label className={`payment-option ${form.paymentMethod === 'cash_on_delivery' ? 'payment-option--active' : ''}`}>
                        <input type="radio" name="paymentMethod" value="cash_on_delivery" checked={form.paymentMethod === 'cash_on_delivery'} onChange={handleChange} />
                        <div className="payment-option__content">
                          <div className="payment-option__icon"><Icon.Receipt size={22} /></div>
                          <div>
                            <strong>Cash on Delivery</strong>
                            <p>Pay when your order arrives</p>
                          </div>
                        </div>
                      </label>
                    </div>
                  )}

                  {/* MoMo QR Widget */}
                  {form.paymentMethod === 'momo' && placedOrderRef.current && (
                    <div style={{ marginTop: '20px' }}>
                      <MomoQrWidget
                        order={placedOrderRef.current}
                        onSuccess={handleMomoSuccess}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* CTA — only show for non-momo or steps 0/1 */}
              {(step < 2 || (step === 2 && form.paymentMethod === 'cash_on_delivery')) && (
                <button
                  className="btn btn-gold checkout-next"
                  onClick={handleNextStep}
                  disabled={loading}
                >
                  {loading ? 'Processing...'
                    : step === 2 ? 'Place Order'
                    : 'Continue'}
                  {!loading && <Icon.ArrowRight size={16} />}
                </button>
              )}
            </div>

            {/* Summary */}
            <div className="checkout-summary">
              <h3>Order Summary</h3>
              <ul className="summary-items">
                {items.map(item => (
                  <li key={item.key} className="summary-item">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{fmt(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="summary-totals">
                <div className="summary-row"><span>Subtotal</span><span>{fmt(total)}</span></div>
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? <span style={{ color: 'var(--success)' }}>Free</span> : fmt(shippingFee)}</span>
                </div>
                <div className="summary-row summary-row--total">
                  <span>Total</span><span>{fmt(grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
