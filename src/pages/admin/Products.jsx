import React, { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const EMPTY_FORM = {
  name: '', description: '', shortDescription: '', price: '', compareAtPrice: '',
  stock: '', sku: '', brand: '', category: '', tags: '',
  isFeatured: false, isNewArrival: true, isActive: true,
  metaTitle: '', metaDescription: '', metaKeywords: '',
  images: [],
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get('/products/admin/all'),
        api.get('/categories'),
      ]);
      setProducts(prodRes.data.products);
      setCategories(catRes.data.categories);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setModal(true); };

  const openEdit = (product) => {
    setEditing(product._id);
    setForm({
      name: product.name, description: product.description,
      shortDescription: product.shortDescription || '',
      price: product.price, compareAtPrice: product.compareAtPrice || '',
      stock: product.stock, sku: product.sku || '', brand: product.brand || '',
      category: product.category?._id || '',
      tags: product.tags?.join(', ') || '',
      isFeatured: product.isFeatured, isNewArrival: product.isNewArrival, isActive: product.isActive,
      metaTitle: product.metaTitle || '', metaDescription: product.metaDescription || '',
      metaKeywords: product.metaKeywords?.join(', ') || '',
      images: product.images || [],
    });
    setModal(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(f => ({ ...f, images: [...f.images, { url: data.url, publicId: data.publicId, alt: form.name }] }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error('Upload failed');
    } finally { setUploading(false); }
  };

  const removeImage = (index) => {
    setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
      stock: Number(form.stock),
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      metaKeywords: form.metaKeywords ? form.metaKeywords.split(',').map(k => k.trim()).filter(Boolean) : [],
    };
    try {
      if (editing) {
        await api.put(`/products/${editing}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setModal(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const toggleActive = async (id, current) => {
    try {
      await api.put(`/products/${id}`, { isActive: !current });
      fetchProducts();
    } catch { toast.error('Failed'); }
  };

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [key]: value }));
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const formatPrice = (p) => new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(p);

  return (
    <AdminLayout title="Products">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
        <input
          type="text" className="admin-form-control" placeholder="Search products..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: '300px' }}
        />
        <button className="admin-btn admin-btn-gold" onClick={openCreate}>+ Add Product</button>
      </div>

      <div className="admin-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--admin-muted)' }}>Loading...</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(product => (
                  <tr key={product._id}>
                    <td>
                      {product.images?.[0] ? (
                        <img src={product.images[0].url} alt={product.name} style={{ width: '44px', height: '54px', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '44px', height: '54px', background: 'var(--admin-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem', color: 'var(--admin-muted)' }}>No img</div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{product.name}</div>
                      {product.sku && <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)' }}>SKU: {product.sku}</div>}
                    </td>
                    <td style={{ color: 'var(--admin-muted)' }}>{product.category?.name || '—'}</td>
                    <td>
                      <div style={{ fontWeight: 500 }}>{formatPrice(product.price)}</div>
                      {product.compareAtPrice && <div style={{ fontSize: '0.72rem', color: 'var(--admin-muted)', textDecoration: 'line-through' }}>{formatPrice(product.compareAtPrice)}</div>}
                    </td>
                    <td>
                      <span style={{ color: product.stock <= 5 ? '#E74C3C' : product.stock <= 10 ? '#F39C12' : 'var(--admin-success)', fontWeight: 600 }}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActive(product._id, product.isActive)}
                        className={`badge-status ${product.isActive ? 'badge-delivered' : 'badge-cancelled'}`}
                        style={{ border: 'none', cursor: 'pointer' }}
                      >
                        {product.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>{product.isFeatured ? '⭐' : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button className="admin-btn admin-btn-ghost" onClick={() => openEdit(product)}>Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {modal && (
        <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="admin-modal" style={{ maxWidth: '740px' }}>
            <div className="admin-modal__header">
              <h3>{editing ? 'Edit Product' : 'New Product'}</h3>
              <button className="admin-modal__close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal__body">
                <div className="admin-form-grid">
                  {/* Basic Info */}
                  <div className="admin-form-group admin-form-full">
                    <label>Product Name *</label>
                    <input className="admin-form-control" value={form.name} onChange={set('name')} required />
                  </div>
                  <div className="admin-form-group admin-form-full">
                    <label>Short Description</label>
                    <input className="admin-form-control" value={form.shortDescription} onChange={set('shortDescription')} placeholder="One-line product summary" />
                  </div>
                  <div className="admin-form-group admin-form-full">
                    <label>Description *</label>
                    <textarea className="admin-form-control" rows={4} value={form.description} onChange={set('description')} required />
                  </div>
                  <div className="admin-form-group">
                    <label>Price (XAF) *</label>
                    <input type="number" className="admin-form-control" value={form.price} onChange={set('price')} required min="0" />
                  </div>
                  <div className="admin-form-group">
                    <label>Compare At Price (XAF)</label>
                    <input type="number" className="admin-form-control" value={form.compareAtPrice} onChange={set('compareAtPrice')} min="0" placeholder="Original price" />
                  </div>
                  <div className="admin-form-group">
                    <label>Stock *</label>
                    <input type="number" className="admin-form-control" value={form.stock} onChange={set('stock')} required min="0" />
                  </div>
                  <div className="admin-form-group">
                    <label>SKU</label>
                    <input className="admin-form-control" value={form.sku} onChange={set('sku')} />
                  </div>
                  <div className="admin-form-group">
                    <label>Category *</label>
                    <select className="admin-form-control" value={form.category} onChange={set('category')} required>
                      <option value="">Select category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="admin-form-group">
                    <label>Brand</label>
                    <input className="admin-form-control" value={form.brand} onChange={set('brand')} />
                  </div>
                  <div className="admin-form-group admin-form-full">
                    <label>Tags (comma separated)</label>
                    <input className="admin-form-control" value={form.tags} onChange={set('tags')} placeholder="lace-front, 20inch, natural-black" />
                  </div>

                  {/* Toggles */}
                  <div className="admin-form-full" style={{ display: 'flex', gap: '24px' }}>
                    {[['isFeatured', '⭐ Featured'], ['isNewArrival', '🆕 New Arrival'], ['isActive', '✅ Active']].map(([key, label]) => (
                      <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={form[key]} onChange={set(key)} style={{ accentColor: 'var(--gold)' }} />
                        {label}
                      </label>
                    ))}
                  </div>

                  {/* Images */}
                  <div className="admin-form-group admin-form-full">
                    <label>Images</label>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
                      {form.images.map((img, i) => (
                        <div key={i} style={{ position: 'relative', width: '80px', height: '100px' }}>
                          <img src={img.url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <button type="button" onClick={() => removeImage(i)}
                            style={{ position: 'absolute', top: '-6px', right: '-6px', background: '#E74C3C', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '0.7rem' }}>
                            ✕
                          </button>
                        </div>
                      ))}
                      <label style={{ width: '80px', height: '100px', border: '2px dashed var(--admin-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexDirection: 'column', gap: '4px', fontSize: '0.65rem', color: 'var(--admin-muted)' }}>
                        {uploading ? '...' : <><span style={{ fontSize: '1.2rem' }}>+</span>Upload</>}
                        <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} disabled={uploading} />
                      </label>
                    </div>
                  </div>

                  {/* SEO */}
                  <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--admin-border)', paddingTop: '16px', marginTop: '8px' }}>
                    <div style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '12px' }}>SEO Settings</div>
                    <div className="admin-form-grid">
                      <div className="admin-form-group admin-form-full">
                        <label>Meta Title</label>
                        <input className="admin-form-control" value={form.metaTitle} onChange={set('metaTitle')} placeholder="Defaults to product name" />
                      </div>
                      <div className="admin-form-group admin-form-full">
                        <label>Meta Description</label>
                        <textarea className="admin-form-control" rows={2} value={form.metaDescription} onChange={set('metaDescription')} placeholder="150-160 characters" />
                      </div>
                      <div className="admin-form-group admin-form-full">
                        <label>Meta Keywords (comma separated)</label>
                        <input className="admin-form-control" value={form.metaKeywords} onChange={set('metaKeywords')} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="admin-modal__footer">
                <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-gold" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
