import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import SEOHead from '../components/layout/SEOHead';
import './Cart.css';

export default function Cart() {
  const { items, total, updateQuantity, removeFromCart } = useCart();

  const formatPrice = (p) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  const shippingFee = total >= 50000 ? 0 : 2000;

  return (
    <>
      <SEOHead title="Shopping Cart" noIndex />
      <div className="cart-page">
        <div className="container">
          <h1 className="cart-page__title">Your Cart</h1>

          {items.length === 0 ? (
            <div className="cart-page__empty">
              <div className="cart-empty-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 01-8 0" />
                </svg>
              </div>
              <h2>Your cart is empty</h2>
              <p>Discover our curated collection of wigs and luxury bags.</p>
              <Link to="/shop" className="btn btn-gold">Browse Collection</Link>
            </div>
          ) : (
            <div className="cart-page__layout">
              <div className="cart-page__items">
                <div className="cart-page__header">
                  <span>Product</span>
                  <span>Price</span>
                  <span>Quantity</span>
                  <span>Total</span>
                  <span></span>
                </div>
                {items.map(item => (
                  <div key={item.key} className="cart-page__row">
                    <div className="cart-page__product">
                      {item.image && (
                        <Link to={`/product/${item.slug}`}>
                          <img src={item.image} alt={item.name} className="cart-page__img" />
                        </Link>
                      )}
                      <div>
                        <Link to={`/product/${item.slug}`} className="cart-page__name">{item.name}</Link>
                        {item.variant && <span className="cart-page__variant">{item.variant}</span>}
                      </div>
                    </div>
                    <div className="cart-page__price">{formatPrice(item.price)}</div>
                    <div className="qty-control">
                      <button onClick={() => updateQuantity(item.key, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</button>
                    </div>
                    <div className="cart-page__subtotal">{formatPrice(item.price * item.quantity)}</div>
                    <button className="cart-page__remove" onClick={() => removeFromCart(item.key)}>✕</button>
                  </div>
                ))}
              </div>

              <div className="cart-page__summary">
                <h3>Order Summary</h3>
                <div className="cart-summary-row"><span>Subtotal</span><span>{formatPrice(total)}</span></div>
                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? <span style={{ color: 'var(--success)' }}>Free</span> : formatPrice(shippingFee)}</span>
                </div>
                {shippingFee > 0 && (
                  <p className="cart-free-ship">Add {formatPrice(50000 - total)} more for free delivery</p>
                )}
                <div className="cart-summary-row cart-summary-row--total">
                  <span>Total</span><span>{formatPrice(total + shippingFee)}</span>
                </div>
                <Link to="/checkout" className="btn btn-gold" style={{ width: '100%', marginTop: '20px' }}>
                  Proceed to Checkout
                </Link>
                <Link to="/shop" className="btn btn-outline" style={{ width: '100%', marginTop: '10px' }}>
                  Continue Shopping
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
