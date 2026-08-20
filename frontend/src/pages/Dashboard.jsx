import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const statCards = [
  { key: 'totalApplications', label: 'Total', icon: '💼', bg: 'linear-gradient(135deg,#667eea,#764ba2)', shadow: 'rgba(102,126,234,0.4)' },
  { key: 'applied', label: 'Applied', icon: '📤', bg: 'linear-gradient(135deg,#4facfe,#00f2fe)', shadow: 'rgba(79,172,254,0.4)' },
  { key: 'interviews', label: 'Interviews', icon: '🎤', bg: 'linear-gradient(135deg,#f093fb,#f5576c)', shadow: 'rgba(240,147,251,0.4)' },
  { key: 'offers', label: 'Offers', icon: '🏆', bg: 'linear-gradient(135deg,#43e97b,#38f9d7)', shadow: 'rgba(67,233,123,0.4)' },
];

const tips = [
  { icon: '📝', text: 'Customize your resume for each role', color: '#667eea' },
  { icon: '🔗', text: 'Connect with hiring managers on LinkedIn', color: '#f5576c' },
  { icon: '⏰', text: 'Follow up within 5 business days', color: '#43e97b' },
  { icon: '🎯', text: 'Target roles with 70%+ match score', color: '#f093fb' },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/api/jobs/dashboard')
      .then(res => setStats(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
        <div style={{ color: '#6b7280', fontSize: 16 }}>Loading your dashboard...</div>
      </div>
    </div>
  );

  const avg = stats?.averageMatchScore ? Math.round(stats.averageMatchScore) : 0;
  const scoreColor = avg >= 80 ? '#43e97b' : avg >= 60 ? '#f093fb' : '#f5576c';

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: '#1e1b4b', margin: 0 }}>
          Good day, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: '#9ca3af', marginTop: 6, fontSize: 15 }}>Here's your job search overview</p>
      </div>

      {!stats?.hasResume && (
        <div style={{ background: 'linear-gradient(135deg,#fda085,#f5576c)', borderRadius: 16, padding: '16px 20px', marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontSize: 32 }}>📄</div>
          <div style={{ flex: 1 }}>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>Upload your resume to unlock AI matching!</div>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>Get personalized match scores for every job</div>
          </div>
          <Link to="/resume" style={{ background: '#fff', color: '#f5576c', padding: '8px 18px', borderRadius: 10, fontWeight: 700, fontSize: 13, textDecoration: 'none', whiteSpace: 'nowrap' }}>
            Upload now →
          </Link>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 28 }}>
        {statCards.map(s => (
          <div key={s.key} style={{ background: s.bg, borderRadius: 18, padding: '20px 18px', boxShadow: `0 8px 24px ${s.shadow}`, cursor: 'pointer', transition: 'transform .2s' }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{ fontSize: 28, marginBottom: 10 }}>{s.icon}</div>
            <div style={{ fontSize: 32, fontWeight: 800, color: '#fff', lineHeight: 1 }}>{stats?.[s.key] ?? 0}</div>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 4, fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 8 }}>
            📊 Application funnel
          </div>
          {[
            { label: 'Saved', val: stats?.totalApplications ?? 0, color: '#667eea' },
            { label: 'Applied', val: stats?.applied ?? 0, color: '#4facfe' },
            { label: 'Interview', val: stats?.interviews ?? 0, color: '#f093fb' },
            { label: 'Offer', val: stats?.offers ?? 0, color: '#43e97b' },
          ].map(row => {
            const max = stats?.totalApplications || 1;
            const pct = Math.round((row.val / max) * 100);
            return (
              <div key={row.label} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#6b7280', marginBottom: 5 }}>
                  <span>{row.label}</span><span style={{ fontWeight: 700, color: '#1e1b4b' }}>{row.val}</span>
                </div>
                <div style={{ height: 8, background: '#f3f4f6', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: row.color, borderRadius: 99, transition: 'width .8s ease' }} />
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 8 }}>
            🤖 AI match score
          </div>
          <div style={{ color: '#9ca3af', fontSize: 13, marginBottom: 20 }}>Average across all applications</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <div style={{ position: 'relative', width: 120, height: 120 }}>
              <svg width="120" height="120" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#f3f4f6" strokeWidth="10" />
                <circle cx="60" cy="60" r="50" fill="none" stroke={scoreColor} strokeWidth="10"
                  strokeDasharray={`${Math.round(314 * avg / 100)} 314`}
                  strokeLinecap="round" transform="rotate(-90 60 60)" style={{ transition: 'stroke-dasharray 1s ease' }} />
              </svg>
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#1e1b4b' }}>{avg}%</div>
              </div>
            </div>
          </div>
          <Link to="/jobs" style={{ display: 'block', textAlign: 'center', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', padding: '10px', borderRadius: 12, fontWeight: 700, fontSize: 13, textDecoration: 'none' }}>
            🎯 Improve scores →
          </Link>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe', marginBottom: 24 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
          ⚡ Quick actions
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
          {[
            { icon: '➕', label: 'Add job', to: '/jobs', bg: '#ede9fe', color: '#4338ca' },
            { icon: '📄', label: 'Upload resume', to: '/resume', bg: '#fce7f3', color: '#be185d' },
            { icon: '📊', label: 'View jobs', to: '/jobs', bg: '#dcfce7', color: '#16a34a' },
            { icon: '🎯', label: 'Match scores', to: '/jobs', bg: '#fef3c7', color: '#d97706' },
          ].map(a => (
            <Link key={a.label} to={a.to} style={{ background: a.bg, borderRadius: 14, padding: '16px 12px', textAlign: 'center', textDecoration: 'none', transition: 'transform .15s', display: 'block' }}
              onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseOut={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{a.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: a.color }}>{a.label}</div>
            </Link>
          ))}
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 20, padding: 24, boxShadow: '0 4px 20px rgba(83,74,183,0.08)', border: '1px solid #ede9fe' }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: '#1e1b4b', marginBottom: 16 }}>💡 Job search tips</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {tips.map(t => (
            <div key={t.text} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#f9fafb', borderRadius: 12, padding: '12px 14px' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: t.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{t.icon}</div>
              <div style={{ fontSize: 13, color: '#374151', fontWeight: 500 }}>{t.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}