import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import SEOHead from '../components/layout/SEOHead';
import { Icon } from '../components/ui/Icons';
import './Home.css';

const TESTIMONIALS = [
  { text: "I ordered a lace front from NQ and it arrived the next day in Douala. The quality is stunning — exactly what I saw on Instagram. I'm completely obsessed.", name: "Christelle M.", location: "Douala, Cameroon", initial: "C" },
  { text: "Paid with MTN MoMo and my bag was delivered same day. The customer service on WhatsApp is so responsive. This is my go-to boutique now.", name: "Nathalie B.", location: "Yaoundé, Cameroon", initial: "N" },
  { text: "Finally a Cameroonian shop with truly premium wigs. I've been buying from NQ for 6 months and every piece has been perfect.", name: "Sandra K.", location: "Bafoussam, Cameroon", initial: "S" },
];

const TRUST = [
  { icon: <Icon.Truck size={20} />, title: 'Free Delivery', desc: 'Orders over 50,000 XAF', href: '#' },
  { icon: <Icon.Phone size={20} />, title: 'MTN MoMo', desc: 'Safe mobile payments', href: '#' },
  { icon: <Icon.MessageCircle size={20} />, title: 'WhatsApp Support', desc: 'Chat anytime, fast replies', href: `https://wa.me/${import.meta?.env?.VITE_WHATSAPP || '237653344368'}` },
  { icon: <Icon.Award size={20} />, title: 'Premium Quality', desc: 'True-to-description items', href: '#' },
];

const VALUE_PROPS = [
  { icon: <Icon.Truck size={28} />, title: 'Free Delivery', desc: 'On all orders over 50,000 XAF across Cameroon' },
  { icon: <Icon.QrCode size={28} />, title: 'MTN MoMo', desc: 'Scan, pay, upload proof — fast & secure' },
  { icon: <Icon.Sparkles size={28} />, title: 'Premium Quality', desc: 'Carefully sourced, true-to-description products' },
  { icon: <Icon.MessageCircle size={28} />, title: 'Live Support', desc: 'Chat with us anytime for order updates' },
];

const CAT_DESCS = [
  'Lace fronts, straight, curly & more',
  'Designer-inspired handbags & totes',
  'Hair care, clips & styling tools',
];

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals]           = useState([]);
  const [categories, setCategories]             = useState([]);
  const [loading, setLoading]                   = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('utm_source')) {
      sessionStorage.setItem('utm_source', params.get('utm_source'));
      sessionStorage.setItem('utm_medium', params.get('utm_medium') || '');
      sessionStorage.setItem('utm_campaign', params.get('utm_campaign') || '');
    }
  }, []);

  useEffect(() => {
    Promise.all([api.get('/products/featured'), api.get('/products/new-arrivals'), api.get('/categories')])
      .then(([p, na, c]) => {
        setFeaturedProducts(p.data.products);
        setNewArrivals(na.data.products);
        setCategories(c.data.categories);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <SEOHead />

      {/* ── Hero ── */}
      <section className="hero">
        <div className="hero__bg" />
        <div className="container hero__content">
          <div className="hero__text">
            <div className="hero__eyebrow">
              <div className="hero__eyebrow-line" />
              <span className="section-subtitle" style={{ marginBottom: 0 }}>New Arrivals 2025</span>
            </div>
            <h1 className="hero__headline">Wear Your<br /><em>Confidence.</em></h1>
            <div className="gold-divider" />
            <p className="hero__description">
              Premium wigs &amp; luxury bags crafted for the bold African woman.
              Delivered to your door across Cameroon — fast, secure, and effortlessly elegant.
            </p>
            <div className="hero__actions">
              <Link to="/shop" className="btn btn-gold">Shop Collection</Link>
              <Link to="/shop?category=wigs" className="btn btn-outline-ivory">Explore Wigs</Link>
            </div>
            <div className="hero__stats">
              <div><span className="hero__stat-number">500+</span><span className="hero__stat-label">Happy Clients</span></div>
              <div><span className="hero__stat-number">48h</span><span className="hero__stat-label">Max Delivery</span></div>
              <div><span className="hero__stat-number">100%</span><span className="hero__stat-label">Authentic Quality</span></div>
            </div>
          </div>
        </div>
        <div className="hero__scroll">
          <span>Scroll</span>
          <div className="hero__scroll-line" />
        </div>
      </section>

      {/* ── Trust Strip ── */}
      <div className="trust-strip">
        <div className="trust-strip__inner">
          {TRUST.map(v => (
            <a key={v.title} href={v.href} className="trust-item" target={v.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
              <span className="trust-item__icon">{v.icon}</span>
              <div className="trust-item__text">
                <div className="trust-item__title">{v.title}</div>
                <div className="trust-item__desc">{v.desc}</div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* ── Categories ── */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Browse by Category</span>
            <h2 className="section-title">Shop the Collection</h2>
            <div className="gold-divider" />
          </div>
          <div className="categories-grid">
            {(categories.length > 0 ? categories.slice(0,3) : ['Wigs','Bags','Accessories'].map((n,i) => ({ _id: i, name: n }))).map((cat, i) => (
              <Link key={cat._id} to={`/shop?category=${cat._id}`} className="cat-card">
                <span className="cat-card__number">0{i+1}</span>
                <div className="cat-card__label">Category</div>
                <div className="cat-card__name">{cat.name}</div>
                <div className="cat-card__desc">{CAT_DESCS[i] || 'Explore our curated selection'}</div>
                <div className="cat-card__cta">Shop Now <Icon.ArrowRight size={14} /></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ── */}
      <section className="featured-section">
        <div className="container">
          <div className="section-header">
            <span className="section-subtitle">Handpicked for you</span>
            <h2 className="section-title">Featured Pieces</h2>
            <div className="gold-divider" />
          </div>
          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_,i) => <div key={i} className="skeleton" style={{ height: '420px' }} />)}
            </div>
          ) : (
            <div className="products-grid">
              {featuredProducts.slice(0,8).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '48px' }}>
            <Link to="/shop" className="btn btn-outline">View All Products</Link>
          </div>
        </div>
      </section>

      {/* ── New Arrivals ── */}
      {(newArrivals.length > 0 || loading) && (
        <section className="new-arrivals-section">
          <div className="new-arrivals-section__glow" />
          <div className="container">
            <div className="new-arrivals-section__header">
              <div className="new-arrivals-badge">
                <span className="new-arrivals-badge__dot" />
                Just Arrived
              </div>
              <h2 className="section-title new-arrivals-section__title">Fresh From the Collection</h2>
              <p className="new-arrivals-section__sub">
                The newest wigs &amp; bags, just landed — be the first to get them.
              </p>
              <div className="gold-divider" style={{ margin: '20px 0' }} />
            </div>

            {loading ? (
              <div className="products-grid">
                {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: '420px' }} />)}
              </div>
            ) : (
              <>
                <div className="products-grid new-arrivals-grid">
                  {newArrivals.slice(0, 4).map(p => (
                    <div key={p._id} className="new-arrival-card-wrap">
                      <span className="new-arrival-card-wrap__tag">New</span>
                      <ProductCard product={p} />
                    </div>
                  ))}
                </div>
                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                  <Link to="/shop?isNew=true" className="btn btn-gold">
                    <Icon.Sparkles size={15} style={{ marginRight: 6 }} />
                    See All New Arrivals
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>
      )}

      {/* ── Testimonials ── */}
      <section className="testimonials">
        <div className="container">
          <div className="section-header" style={{ textAlign: 'center' }}>
            <span className="section-subtitle" style={{ display: 'block', textAlign: 'center' }}>Client Stories</span>
            <h2 className="section-title">What They're Saying</h2>
            <div className="gold-divider" style={{ margin: '16px auto' }} />
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="testimonial-card">
                <div className="testimonial-stars">
                  {[...Array(5)].map((_,i) => <Icon.Star key={i} size={13} style={{ fill: 'var(--gold)', stroke: 'none' }} />)}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.initial}</div>
                  <div>
                    <div className="testimonial-name">{t.name}</div>
                    <div className="testimonial-location">{t.location}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Value Props ── */}
      <section className="value-props">
        <div className="container">
          <div className="value-grid">
            {VALUE_PROPS.map(v => (
              <div key={v.title} className="value-item">
                <span className="value-item__icon">{v.icon}</span>
                <h4>{v.title}</h4>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Social Banner ── */}
      <section className="social-banner">
        <div className="container">
          <div className="social-banner__content">
            <span className="section-subtitle" style={{ display: 'block', textAlign: 'center' }}>Seen on TikTok &amp; Instagram?</span>
            <h2>Find the Exact Look.</h2>
            <p>Spotted something beautiful on social media? We carry it. Order directly — secure checkout, fast delivery, straight to your door.</p>
            <div className="social-banner__actions">
              <Link to="/shop" className="btn btn-gold">Shop the Look</Link>
              <a href={`https://wa.me/${import.meta?.env?.VITE_WHATSAPP || '237653344368'}?text=Hi! I saw something on social media I'd like to order.`}
                target="_blank" rel="noreferrer" className="btn btn-outline-ivory">
                <Icon.MessageCircle size={16} /> Ask on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
