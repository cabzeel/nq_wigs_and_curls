import { Icon } from '../ui/Icons';
import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
    toast.success(`${product.name} added to cart`);
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(price);

  return (
    <Link to={`/product/${product.slug}`} className="product-card">
      <div className="product-card__image-wrap">
        {product.images?.[0] ? (
          <img src={product.images[0].url} alt={product.images[0].alt || product.name} className="product-card__image" loading="lazy" />
        ) : (
          <div className="product-card__placeholder">
            <span>No Image</span>
          </div>
        )}
        {product.isNewArrival && <span className="product-card__badge badge badge-gold">New</span>}
        {product.discountPercent > 0 && (
          <span className="product-card__badge product-card__badge--sale badge badge-sale">-{product.discountPercent}%</span>
        )}
        {product.stock === 0 && <div className="product-card__sold-out">Sold Out</div>}
        <button className="product-card__quick-add btn btn-primary" onClick={handleAddToCart} disabled={product.stock === 0}>
          Add to Cart
        </button>
      </div>
      <div className="product-card__info">
        {product.category?.name && (
          <span className="product-card__category">{product.category.name}</span>
        )}
        <h3 className="product-card__name">{product.name}</h3>
        <div className="product-card__pricing">
          <span className="product-card__price">{formatPrice(product.price)}</span>
          {product.compareAtPrice && (
            <span className="product-card__compare">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        {product.rating > 0 && (
          <div className="product-card__rating">
            {[...Array(5)].map((_, i) => (
              <Icon.Star
                key={i}
                size={11}
                style={{
                  fill: i < Math.round(product.rating) ? 'var(--gold)' : 'none',
                  stroke: 'var(--gold)',
                }}
              />
            ))}
            <span>({product.numReviews})</span>
          </div>
        )}
      </div>
    </Link>
  );
}