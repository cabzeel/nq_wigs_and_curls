import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import SEOHead from '../components/layout/SEOHead';
import toast from 'react-hot-toast';
import './ProductDetail.css';

export default function ProductDetail() {
  const { slug } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${slug}`)
      .then(({ data }) => { setProduct(data.product); setLoading(false); })
      .catch(() => setLoading(false));
  }, [slug]);

  const formatPrice = (p) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  const handleAddToCart = () => {
    if (product.variants?.length && !selectedVariant) {
      toast.error('Please select a variant'); return;
    }
    addToCart(product, quantity, selectedVariant);
    toast.success('Added to cart!');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to review'); return; }
    setSubmittingReview(true);
    try {
      await api.post(`/products/${product._id}/review`, review);
      toast.success('Review submitted!');
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally { setSubmittingReview(false); }
  };

  if (loading) return (
    <div className="container" style={{ padding: '60px 24px' }}>
      <div className="skeleton" style={{ height: '500px', borderRadius: 0 }} />
    </div>
  );

  if (!product) return (
    <div style={{ textAlign: 'center', padding: '80px 24px' }}>
      <h2>Product not found</h2>
      <Link to="/shop" className="btn btn-gold" style={{ marginTop: '20px' }}>Back to Shop</Link>
    </div>
  );

  const currentPrice = selectedVariant
    ? product.variants.find(v => v.label === selectedVariant)?.price || product.price
    : product.price;

  return (
    <>
      <SEOHead
        title={product.metaTitle || product.name}
        description={product.metaDescription || product.shortDescription || product.description.slice(0, 160)}
        image={product.shareImage || product.images?.[0]?.url}
        type="product"
        product={product}
      />

      {/* Breadcrumb */}
      <div className="breadcrumb">
        <div className="container breadcrumb__inner">
          <Link to="/">Home</Link> <span>/</span>
          <Link to="/shop">Shop</Link> <span>/</span>
          {product.category && <><Link to={`/shop?category=${product.category._id}`}>{product.category.name}</Link> <span>/</span></>}
          <span>{product.name}</span>
        </div>
      </div>

      <div className="container pd-layout">
        {/* Gallery */}
        <div className="pd-gallery">
          <div className="pd-gallery__main">
            {product.images?.[selectedImage] ? (
              <img src={product.images[selectedImage].url} alt={product.images[selectedImage].alt || product.name} />
            ) : (
              <div className="pd-gallery__placeholder">No Image</div>
            )}
            {product.discountPercent > 0 && (
              <span className="badge badge-sale pd-gallery__badge">-{product.discountPercent}%</span>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="pd-gallery__thumbs">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  className={`pd-thumb ${i === selectedImage ? 'pd-thumb--active' : ''}`}
                  onClick={() => setSelectedImage(i)}
                >
                  <img src={img.url} alt={img.alt || product.name} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="pd-info">
          {product.category && (
            <Link to={`/shop?category=${product.category._id}`} className="pd-category">
              {product.category.name}
            </Link>
          )}
          <h1 className="pd-title">{product.name}</h1>

          {product.numReviews > 0 && (
            <div className="pd-rating">
              <span className="stars">{'★'.repeat(Math.round(product.rating))}{'☆'.repeat(5 - Math.round(product.rating))}</span>
              <span className="pd-rating__count">({product.numReviews} reviews)</span>
            </div>
          )}

          <div className="pd-price">
            <span className="pd-price__current">{formatPrice(currentPrice)}</span>
            {product.compareAtPrice && (
              <span className="pd-price__compare">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>

          {product.shortDescription && <p className="pd-short-desc">{product.shortDescription}</p>}

          {/* Variants */}
          {product.variants?.length > 0 && (
            <div className="pd-variants">
              <p className="pd-label">Select Option: {selectedVariant && <strong>{selectedVariant}</strong>}</p>
              <div className="pd-variants__grid">
                {product.variants.map(v => (
                  <button
                    key={v.label}
                    className={`variant-btn ${selectedVariant === v.label ? 'variant-btn--active' : ''} ${v.stock === 0 ? 'variant-btn--oos' : ''}`}
                    onClick={() => setSelectedVariant(v.label)}
                    disabled={v.stock === 0}
                  >
                    {v.label}
                    {v.stock === 0 && <span> (OOS)</span>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="pd-quantity">
            <p className="pd-label">Quantity</p>
            <div className="pd-qty-ctrl">
              <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}>+</button>
            </div>
            <span className="pd-stock">
              {product.stock > 10 ? 'In Stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of Stock'}
            </span>
          </div>

          {/* CTA */}
          <div className="pd-cta">
            <button
              className="btn btn-gold pd-cta__main"
              onClick={handleAddToCart}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <a
              href={`https://wa.me/${import.meta.env.VITE_WHATSAPP || '237653344368'}?text=Hi! I'm interested in ${encodeURIComponent(product.name)}`}
              target="_blank" rel="noopener noreferrer"
              className="btn btn-outline pd-cta__whatsapp"
            >
              💬 Ask on WhatsApp
            </a>
          </div>

          {/* Trust signals */}
          <div className="pd-trust">
            <div className="trust-item">📱 Pay with MTN MoMo</div>
            <div className="trust-item">🚚 Delivered across Cameroon</div>
            <div className="trust-item">✅ Authentic product guaranteed</div>
          </div>

          {/* Description */}
          <div className="pd-description">
            <h3>Description</h3>
            <p>{product.description}</p>
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="pd-tags">
              {product.tags.map(tag => (
                <Link key={tag} to={`/shop?tag=${tag}`} className="pd-tag">#{tag}</Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews */}
      <section className="container pd-reviews">
        <h2 className="pd-reviews__title">Customer Reviews</h2>

        {product.reviews?.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No reviews yet. Be the first!</p>}

        <div className="reviews-list">
          {product.reviews?.map((r, i) => (
            <div key={i} className="review-card">
              <div className="review-card__header">
                <strong>{r.name}</strong>
                <span className="review-stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
              <p>{r.comment}</p>
            </div>
          ))}
        </div>

        {user && (
          <form onSubmit={handleReviewSubmit} className="review-form">
            <h3>Leave a Review</h3>
            <div className="form-group">
              <label>Rating</label>
              <select
                className="form-control"
                value={review.rating}
                onChange={e => setReview(r => ({ ...r, rating: Number(e.target.value) }))}
              >
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} {'★'.repeat(n)}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                className="form-control" rows={4}
                value={review.comment}
                onChange={e => setReview(r => ({ ...r, comment: e.target.value }))}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </section>
    </>
  );
}
