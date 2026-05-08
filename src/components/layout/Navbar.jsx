import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const { count, setIsOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      {/* Announcement Bar */}
      <div className="navbar__announcement">
        <span>Free delivery on orders over 50,000 XAF &nbsp;|&nbsp; Pay with MTN MoMo</span>
      </div>

      <div className="navbar__main">
        <div className="container navbar__inner">
          {/* Mobile menu toggle */}
          <button className="navbar__hamburger hide-desktop" onClick={() => setMenuOpen(!menuOpen)}>
            <span></span><span></span><span></span>
          </button>

          {/* Logo */}
          <Link to="/" className="navbar__logo">
            <span className="navbar__logo-text">nq</span>
            <span className="navbar__logo-sub">COLLECTION</span>
          </Link>

          {/* Nav Links */}
          <nav className={`navbar__nav ${menuOpen ? 'navbar__nav--open' : ''}`}>
            <NavLink to="/" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>Home</NavLink>
            <NavLink to="/shop" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'} onClick={() => setMenuOpen(false)}>Shop</NavLink>
            <NavLink to="/shop?category=wigs" className="nav-link" onClick={() => setMenuOpen(false)}>Wigs</NavLink>
            <NavLink to="/shop?category=bags" className="nav-link" onClick={() => setMenuOpen(false)}>Bags</NavLink>
            <NavLink to="/track" className="nav-link" onClick={() => setMenuOpen(false)}>Track Order</NavLink>
          </nav>

          {/* Actions */}
          <div className="navbar__actions">
            {user ? (
              <div className="navbar__account">
                <Link to={isAdmin ? '/admin' : '/account'} className="navbar__icon-btn" title={user.name}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                </Link>
                <button onClick={handleLogout} className="navbar__icon-btn navbar__logout">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16,17 21,12 16,7"/><line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                </button>
              </div>
            ) : (
              <Link to="/login" className="navbar__icon-btn">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
              </Link>
            )}

            <button className="navbar__cart-btn" onClick={() => setIsOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              {count > 0 && <span className="navbar__cart-badge">{count}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
