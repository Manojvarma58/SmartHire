import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await api.post('/api/auth/register', form);
      login(res.data); navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 50%, #fda085 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 64, height: 64, background: '#fff', borderRadius: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 16px', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>🎯</div>
          <h1 style={{ color: '#fff', fontSize: 28, fontWeight: 800, margin: 0 }}>SmartHire</h1>
          <p style={{ color: 'rgba(255,255,255,0.85)', marginTop: 6, fontSize: 15 }}>Start your smart job search today</p>
        </div>

        <div style={{ background: '#fff', borderRadius: 24, padding: 36, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1e1b4b', marginBottom: 6 }}>Create your account</h2>
          <p style={{ color: '#9ca3af', fontSize: 14, marginBottom: 28 }}>Free forever. No credit card needed.</p>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626', padding: '12px 16px', borderRadius: 12, fontSize: 14, marginBottom: 20 }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {[
              { key: 'name', label: 'Full name', type: 'text', ph: 'John Doe' },
              { key: 'email', label: 'Email address', type: 'email', ph: 'you@example.com' },
              { key: 'password', label: 'Password', type: 'password', ph: '••••••••' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{f.label}</label>
                <input
                  type={f.type} placeholder={f.ph} required
                  value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })}
                  style={{ width: '100%', padding: '12px 16px', border: '2px solid #e5e7eb', borderRadius: 12, fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border .2s' }}
                  onFocus={e => e.target.style.borderColor = '#f5576c'}
                  onBlur={e => e.target.style.borderColor = '#e5e7eb'}
                />
              </div>
            ))}
            <button type="submit" disabled={loading} style={{
              width: '100%', padding: '13px', marginTop: 8,
              background: loading ? '#9ca3af' : 'linear-gradient(135deg, #f093fb, #f5576c)',
              color: '#fff', border: 'none', borderRadius: 12, fontSize: 15, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer', boxShadow: '0 4px 15px rgba(245,87,108,0.4)'
            }}>
              {loading ? '⏳ Creating account...' : '✨ Create free account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: 14, color: '#9ca3af', marginTop: 24 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#f5576c', fontWeight: 700, textDecoration: 'none' }}>Sign in →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}