import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', icon: '⊞', label: 'Dashboard' },
  { to: '/search', icon: '🔍', label: 'Find Jobs' },
  { to: '/companies', icon: '🏢', label: 'Companies' },
  { to: '/jobs', icon: '💼', label: 'My Applications' },
  { to: '/saved', icon: '❤️', label: 'Saved Jobs' },
  { to: '/resume', icon: '📄', label: 'Resume' },
  { to: '/profile', icon: '👤', label: 'Profile' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={{
      width: 220, background: '#fff', borderRight: '1px solid #ede9fe',
      padding: '20px 12px', display: 'flex', flexDirection: 'column',
      position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50,
      boxShadow: '2px 0 12px rgba(83,74,183,0.06)', overflowY: 'auto'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 8px', marginBottom: 24 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#667eea,#764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎯</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#1e1b4b' }}>SmartHire</div>
          <div style={{ fontSize: 10, color: '#9ca3af' }}>2.0</div>
        </div>
      </div>

      <div style={{ fontSize: 11, color: '#9ca3af', padding: '0 8px 8px', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase' }}>Menu</div>

      {navItems.map(item => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'} style={({ isActive }) => ({
          display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px',
          borderRadius: 10, fontSize: 13, textDecoration: 'none', transition: 'all .15s',
          marginBottom: 2,
          background: isActive ? '#ede9fe' : 'transparent',
          color: isActive ? '#4338ca' : '#6b7280',
          fontWeight: isActive ? 700 : 400,
          borderLeft: isActive ? '3px solid #534AB7' : '3px solid transparent',
        })}>
          <span style={{ fontSize: 16 }}>{item.icon}</span>
          {item.label}
        </NavLink>
      ))}

      <div style={{ flex: 1 }} />

      <div style={{ borderTop: '1px solid #ede9fe', paddingTop: 12, marginTop: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px' }}>
          <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800 }}>
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#1e1b4b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
            <div style={{ fontSize: 11, color: '#9ca3af' }}>Free plan</div>
          </div>
          <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: '#9ca3af', padding: 4 }}>⏏</button>
        </div>
      </div>
    </div>
  );
}