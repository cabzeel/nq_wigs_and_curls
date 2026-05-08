import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../ui/Icons';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="container footer__grid">
          <div className="footer__brand">
            <div className="footer__logo">nq</div>
            <div className="footer__logo-sub">COLLECTION</div>
            <p className="footer__tagline">
              Elevating your look with premium wigs and luxury bags, curated for the modern African woman.
            </p>
            <div className="footer__socials">
              <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="social-link">TikTok</a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">Instagram</a>
              <a href={`https://wa.me/${import.meta.env.VITE_WHATSAPP || '237653344368'}`} target="_blank" rel="noopener noreferrer" className="social-link">WhatsApp</a>
            </div>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">Shop</h4>
            <ul>
              <li><Link to="/shop">All Products</Link></li>
              <li><Link to="/shop?category=wigs">Wigs</Link></li>
              <li><Link to="/shop?category=bags">Bags</Link></li>
              <li><Link to="/shop?isNew=true">New Arrivals</Link></li>
              <li><Link to="/shop?featured=true">Best Sellers</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">Help</h4>
            <ul>
              <li><Link to="/track">Track My Order</Link></li>
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/returns">Returns Policy</Link></li>
              <li><Link to="/contact">Contact Us</Link></li>
            </ul>
          </div>

          <div className="footer__col">
            <h4 className="footer__col-title">Contact</h4>
            <div className="footer__contact-item">
              <Icon.Phone size={14} />
              <span>MTN MoMo Accepted</span>
            </div>
            <div className="footer__contact-item">
              <Icon.Truck size={14} />
              <span>Delivered across Cameroon</span>
            </div>
            <div className="footer__contact-item">
              <Icon.MessageCircle size={14} />
              <span>WhatsApp: +237 653 344 368</span>
            </div>
            <div className="footer__payment-note">
              <span>Secure Payment via</span>
              <strong>MTN MoMo</strong>
            </div>
          </div>
        </div>
      </div>
      <div className="footer__bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} NQ Wigs &amp; Curls. All rights reserved.</p>
          <div className="footer__links">
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
