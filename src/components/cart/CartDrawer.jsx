import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import './CartDrawer.css';

export default function CartDrawer() {
  const { items, total, isOpen, setIsOpen, updateQuantity, removeFromCart } = useCart();

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  const shippingFee = total >= 50000 ? 0 : 2000;

  return (
    <>
      {isOpen && <div className="cart-overlay" onClick={() => setIsOpen(false)} />}
      <div className={`cart-drawer ${isOpen ? 'cart-drawer--open' : ''}`}>
        <div className="cart-drawer__header">
          <div>
            <span className="cart-drawer__title">Your Cart</span>
            {items.length > 0 && <span className="cart-drawer__count">{items.reduce((s,i) => s+i.quantity, 0)} items</span>}
          </div>
          <button className="cart-drawer__close" onClick={() => setIsOpen(false)}>✕</button>
        </div>

        <div className="cart-drawer__body">
          {items.length === 0 ? (
            <div className="cart-drawer__empty">
              <div className="cart-drawer__empty-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                  <line x1="3" y1="6" x2="21" y2="6"/>
                  <path d="M16 10a4 4 0 01-8 0"/>
                </svg>
              </div>
              <p>Your cart is empty</p>
              <Link to="/shop" className="btn btn-gold" onClick={() => setIsOpen(false)}>
                Browse Collection
              </Link>
            </div>
          ) : (
            <>
              <ul className="cart-drawer__items">
                {items.map(item => (
                  <li key={item.key} className="cart-item">
                    <div className="cart-item__image">
                      {item.image ? <img src={item.image} alt={item.name} /> : <div className="cart-item__no-img" />}
                    </div>
                    <div className="cart-item__details">
                      <h4>{item.name}</h4>
                      {item.variant && <span className="cart-item__variant">{item.variant}</span>}
                      <div className="cart-item__actions">
                        <div className="qty-control">
                          <button onClick={() => updateQuantity(item.key, item.quantity - 1)}>−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.key, item.quantity + 1)}>+</button>
                        </div>
                        <button className="cart-item__remove" onClick={() => removeFromCart(item.key)}>Remove</button>
                      </div>
                    </div>
                    <div className="cart-item__price">{formatPrice(item.price * item.quantity)}</div>
                  </li>
                ))}
              </ul>

              <div className="cart-drawer__summary">
                <div className="cart-summary-row">
                  <span>Subtotal</span><span>{formatPrice(total)}</span>
                </div>
                <div className="cart-summary-row">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? <span style={{color:'var(--success)'}}>Free</span> : formatPrice(shippingFee)}</span>
                </div>
                {shippingFee > 0 && (
                  <p className="cart-drawer__free-ship">
                    Add {formatPrice(50000 - total)} more for free delivery
                  </p>
                )}
                <div className="cart-summary-row cart-summary-row--total">
                  <span>Total</span><span>{formatPrice(total + shippingFee)}</span>
                </div>
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer__footer">
            <Link to="/checkout" className="btn btn-primary" style={{width:'100%'}} onClick={() => setIsOpen(false)}>
              Proceed to Checkout
            </Link>
            <Link to="/cart" className="btn btn-outline" style={{width:'100%',marginTop:'8px'}} onClick={() => setIsOpen(false)}>
              View Full Cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
