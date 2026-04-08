import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [points, setPoints] = useState(0);

  useEffect(() => {
    if (user && user.role === 'student') {
      api.get('/student/dashboard').then(res => setPoints(res.data.data.totalPoints)).catch(() => {});
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  const logoClass = user.role === 'student' ? '' : user.role === 'vendor' ? 'nav-logo-vendor' : 'nav-logo-admin';

  return (
    <nav className="dashboard-nav" style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', alignItems: 'center' }}>
      <div className={`nav-logo ${logoClass}`} style={{ gap: '0px' }}>
        Reward<span className="ed">ED</span>
      </div>

      <div className="nav-center" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        {user.role === 'student' && (
          <>
            <Link to="/dashboard" style={{ padding: '0.4rem 1.2rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, color: location.pathname === '/dashboard' ? 'var(--accent-indigo)' : 'var(--text-muted)', background: location.pathname === '/dashboard' ? 'rgba(79, 70, 229, 0.1)' : 'transparent' }}>Dashboard</Link>
            <Link to="/marketplace" style={{ padding: '0.4rem 1.2rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, color: location.pathname === '/marketplace' ? 'var(--accent-indigo)' : 'var(--text-muted)', background: location.pathname === '/marketplace' ? 'rgba(79, 70, 229, 0.1)' : 'transparent' }}>Marketplace</Link>
            <Link to="/leaderboard" style={{ padding: '0.4rem 1.2rem', borderRadius: '8px', fontSize: '0.85rem', fontWeight: 700, color: location.pathname === '/leaderboard' ? 'var(--accent-indigo)' : 'var(--text-muted)', background: location.pathname === '/leaderboard' ? 'rgba(79, 70, 229, 0.1)' : 'transparent' }}>Leaderboard</Link>
          </>
        )}
      </div>

      <div className="nav-right" style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifySelf: 'end' }}>
        {user.role === 'student' ? (
          <>
            <div style={{ background: 'rgba(79, 70, 229, 0.1)', color: 'var(--accent-indigo)', padding: '0.3rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 800 }}>
              {points} PTS
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-indigo)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span>{user.name}</span>
            </div>
          </>
        ) : (
           <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.9rem' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: user.role === 'vendor' ? 'var(--accent-emerald)' : 'var(--accent-amber)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ color: user.role === 'vendor' ? 'var(--accent-emerald)' : 'var(--accent-amber)' }}>{user.name}</span>
            </div>
        )}

        <button 
          onClick={handleLogout} 
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', marginLeft: '0.5rem' }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
