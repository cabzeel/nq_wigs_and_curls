import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import SEOHead from '../components/layout/SEOHead';
import toast from 'react-hot-toast';
import './Auth.css';

export default function Register() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try {
      await register(form.name, form.email, form.password, form.phone);
      toast.success('Account created! Welcome to NQ Wigs & Curls.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  return (
    <>
      <SEOHead title="Create Account" noIndex />
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <Link to="/" className="auth-logo">nq</Link>
            <h1>Create Account</h1>
            <p>Join the NQ Wigs & Curls</p>
          </div>
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" className="form-control" value={form.name} onChange={set('name')} placeholder="Your full name" required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" className="form-control" value={form.email} onChange={set('email')} placeholder="your@email.com" required />
            </div>
            <div className="form-group">
              <label>Phone (optional)</label>
              <input type="tel" className="form-control" value={form.phone} onChange={set('phone')} placeholder="6XX XXX XXX" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" className="form-control" value={form.password} onChange={set('password')} placeholder="Min 6 characters" required />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input type="password" className="form-control" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" required />
            </div>
            <button type="submit" className="btn btn-gold auth-btn" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          <div className="auth-footer">
            <p>Already have an account? <Link to="/login">Sign in</Link></p>
          </div>
        </div>
      </div>
    </>
  );
}
