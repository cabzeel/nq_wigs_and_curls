import React, { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';
import AdminLayout from '../../components/admin/AdminLayout';
import toast from 'react-hot-toast';

const EMPTY = { name: '', description: '', sortOrder: 0, isActive: true, metaTitle: '', metaDescription: '' };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };

  const openEdit = (cat) => {
    setEditing(cat._id);
    setForm({
      name: cat.name, description: cat.description || '',
      sortOrder: cat.sortOrder || 0, isActive: cat.isActive,
      metaTitle: cat.metaTitle || '', metaDescription: cat.metaDescription || '',
    });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.put(`/categories/${editing}`, form);
        toast.success('Category updated');
      } else {
        await api.post('/categories', form);
        toast.success('Category created');
      }
      setModal(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deactivated');
      fetchCategories();
    } catch { toast.error('Failed'); }
  };

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm(f => ({ ...f, [key]: value }));
  };

  return (
    <AdminLayout title="Categories">
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
        <button className="admin-btn admin-btn-gold" onClick={openCreate}>+ Add Category</button>
      </div>

      <div className="admin-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--admin-muted)' }}>Loading...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Sort Order</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat._id}>
                  <td style={{ fontWeight: 500 }}>{cat.name}</td>
                  <td style={{ color: 'var(--admin-muted)', fontSize: '0.82rem', maxWidth: '260px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.description || '—'}
                  </td>
                  <td style={{ textAlign: 'center' }}>{cat.sortOrder}</td>
                  <td>
                    <span className={`badge-status ${cat.isActive ? 'badge-delivered' : 'badge-cancelled'}`}>
                      {cat.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button className="admin-btn admin-btn-ghost" onClick={() => openEdit(cat)}>Edit</button>
                      <button className="admin-btn admin-btn-danger" onClick={() => handleDelete(cat._id)} style={{ fontSize: '0.7rem', padding: '6px 10px' }}>Deactivate</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="admin-modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="admin-modal">
            <div className="admin-modal__header">
              <h3>{editing ? 'Edit Category' : 'New Category'}</h3>
              <button className="admin-modal__close" onClick={() => setModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="admin-modal__body">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="admin-form-group">
                    <label>Category Name *</label>
                    <input className="admin-form-control" value={form.name} onChange={set('name')} required />
                  </div>
                  <div className="admin-form-group">
                    <label>Description</label>
                    <textarea className="admin-form-control" rows={3} value={form.description} onChange={set('description')} />
                  </div>
                  <div className="admin-form-group">
                    <label>Sort Order</label>
                    <input type="number" className="admin-form-control" value={form.sortOrder} onChange={set('sortOrder')} min="0" />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                    <input type="checkbox" checked={form.isActive} onChange={set('isActive')} style={{ accentColor: 'var(--gold)' }} />
                    Active
                  </label>
                  <div style={{ borderTop: '1px solid var(--admin-border)', paddingTop: '16px' }}>
                    <div style={{ fontSize: '0.65rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--admin-muted)', marginBottom: '12px' }}>SEO</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      <div className="admin-form-group">
                        <label>Meta Title</label>
                        <input className="admin-form-control" value={form.metaTitle} onChange={set('metaTitle')} />
                      </div>
                      <div className="admin-form-group">
                        <label>Meta Description</label>
                        <textarea className="admin-form-control" rows={2} value={form.metaDescription} onChange={set('metaDescription')} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="admin-modal__footer">
                <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-gold" disabled={saving}>
                  {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
