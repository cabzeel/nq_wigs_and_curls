import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import SEOHead from '../components/layout/SEOHead';
import './Shop.css';

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const currentCategory = searchParams.get('category') || '';
  const currentSort = searchParams.get('sort') || 'newest';
  const currentPage = Number(searchParams.get('page') || 1);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams(searchParams);
      params.set('limit', '12');
      const { data } = await api.get(`/products?${params}`);
      setProducts(data.products);
      setPagination(data.pagination);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [searchParams]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
  }, []);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value); else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    updateFilter('search', search);
  };

  return (
    <>
      <SEOHead title="Shop — Premium Wigs & Luxury Bags" description="Browse our full collection of premium wigs, lace fronts, and luxury bags in Cameroon." />

      <div className="shop-hero">
        <div className="container">
          <h1 className="shop-hero__title">The Collection</h1>
          <p className="shop-hero__subtitle">Premium wigs & luxury bags, curated for you</p>
        </div>
      </div>

      <div className="container shop-layout">
        {/* Sidebar */}
        <aside className="shop-sidebar">
          {/* Search */}
          <form onSubmit={handleSearch} className="shop-search">
            <input
              type="text" placeholder="Search products..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="form-control"
            />
            <button type="submit" className="btn btn-primary" style={{width:'100%',marginTop:'8px'}}>Search</button>
          </form>

          {/* Categories */}
          <div className="filter-group">
            <h4 className="filter-group__title">Categories</h4>
            <ul className="filter-list">
              <li>
                <button
                  className={`filter-item ${!currentCategory ? 'filter-item--active' : ''}`}
                  onClick={() => updateFilter('category', '')}
                >All</button>
              </li>
              {categories.map(cat => (
                <li key={cat._id}>
                  <button
                    className={`filter-item ${currentCategory === cat._id ? 'filter-item--active' : ''}`}
                    onClick={() => updateFilter('category', cat._id)}
                  >{cat.name}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Sort */}
          <div className="filter-group">
            <h4 className="filter-group__title">Sort By</h4>
            <ul className="filter-list">
              {[
                ['newest', 'Newest'],
                ['popular', 'Most Popular'],
                ['price-asc', 'Price: Low to High'],
                ['price-desc', 'Price: High to Low'],
                ['rating', 'Top Rated'],
              ].map(([val, label]) => (
                <li key={val}>
                  <button
                    className={`filter-item ${currentSort === val ? 'filter-item--active' : ''}`}
                    onClick={() => updateFilter('sort', val)}
                  >{label}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick filters */}
          <div className="filter-group">
            <h4 className="filter-group__title">Filter</h4>
            <div style={{display:'flex',flexDirection:'column',gap:'8px'}}>
              <label className="checkbox-label">
                <input type="checkbox" checked={searchParams.get('isNew')==='true'}
                  onChange={e => updateFilter('isNew', e.target.checked ? 'true' : '')} />
                New Arrivals
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={searchParams.get('featured')==='true'}
                  onChange={e => updateFilter('featured', e.target.checked ? 'true' : '')} />
                Best Sellers
              </label>
            </div>
          </div>
        </aside>

        {/* Products */}
        <div className="shop-products">
          <div className="shop-products__header">
            <span className="shop-products__count">
              {pagination.total || 0} products
            </span>
          </div>

          {loading ? (
            <div className="products-grid">
              {[...Array(8)].map((_, i) => <div key={i} className="skeleton" style={{height:'380px'}} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="shop-empty">
              <p>No products found. Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="products-grid">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="pagination">
              {[...Array(pagination.pages)].map((_, i) => (
                <button
                  key={i+1}
                  className={`page-btn ${currentPage === i+1 ? 'page-btn--active' : ''}`}
                  onClick={() => updateFilter('page', String(i+1))}
                >{i+1}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
