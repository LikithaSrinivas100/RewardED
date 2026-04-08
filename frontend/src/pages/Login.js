import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import api from '../api';

const Login = () => {
  const { role } = useParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Validate role
    if (!['student', 'vendor', 'admin'].includes(role)) {
      navigate('/login', { replace: true });
    }
  }, [role, navigate]);

  const roleTitle = role ? role.charAt(0).toUpperCase() + role.slice(1) : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password, role });
      const { token, user } = response.data.data;
      login(token, user);
      
      if (role === 'student') navigate('/dashboard');
      else if (role === 'vendor') navigate('/vendor');
      else if (role === 'admin') navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const portalContent = {
    student: {
      signText: "Welcome back — your rewards are waiting",
      tintClass: "info-tint-student",
      badgeClass: "badge-indigo", 
      btnClass: "btn-grad-student",
      hugeText: ["Earn.", "Redeem.", "Repeat."],
      desc: "Participate in campus events, collect activity points, and unlock real discounts from campus vendors.",
      iconDot: "var(--accent-indigo)",
      features: [
        { icon: "🏆", title: "Leaderboard & badges", text: "rise through Bronze, Silver, Gold" },
        { icon: "🛍️", title: "Rewards marketplace", text: "redeem points at campus vendors" },
        { icon: "📊", title: "Activity history", text: "track every point you've earned" }
      ],
      demoText: "student1@college.com / DevDemo@2026!",
      portalSuffix: "Portal"
    },
    vendor: {
      signText: "Manage your storefront and track redemptions",
      tintClass: "info-tint-vendor",
      badgeClass: "badge-emerald",
      btnClass: "btn-grad-vendor",
      hugeText: ["Post.", "Track.", "Grow."],
      desc: "Create discount offers, attract student footfall, and track every redemption in real time.",
      iconDot: "var(--accent-emerald)",
      features: [
        { icon: "🏷️", title: "Create offers", text: "set point costs and discount values" },
        { icon: "📈", title: "Redemption tracking", text: "see which offers perform best" },
        { icon: "👥", title: "Student reach", text: "tap into the entire campus network" }
      ],
      demoText: "canteen@college.com / DevDemo@2026!",
      portalSuffix: "Hub"
    },
    admin: {
      signText: "Full system access — handle with care",
      tintClass: "info-tint-admin",
      badgeClass: "badge-amber",
      btnClass: "btn-grad-admin",
      hugeText: ["Manage.", "Approve.", "Control."],
      desc: "Oversee the entire RewardED ecosystem — events, students, vendor approvals, and point assignments.",
      iconDot: "var(--accent-amber)",
      features: [
        { icon: "📅", title: "Event management", text: "create events and assign point values" },
        { icon: "✅", title: "Vendor approvals", text: "review and approve vendor accounts" },
        { icon: "⭐", title: "Points assignment", text: "award points to students per event" }
      ],
      demoText: "admin@college.com / DevDemo@2026!",
      systemText: "Admin accounts are provisioned by the system.",
      portalSuffix: "Dashboard"
    }
  };

  const content = portalContent[role] || portalContent.student;

  return (
    <div className="login-split-page" style={{ position: 'relative' }}>
      
      {/* Top Navbar for quick role switching */}
      <div style={{ position: 'absolute', top: '2rem', left: '2rem', display: 'flex', gap: '0.75rem', zIndex: 10 }}>
        <div 
          onClick={() => navigate('/login/student')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', background: role === 'student' ? 'rgba(79, 70, 229, 0.1)' : 'var(--input-bg)', color: role === 'student' ? 'var(--accent-indigo)' : 'var(--text-muted)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}
        >
          <span>🎓</span> Student Portal
        </div>
        <div 
          onClick={() => navigate('/login/vendor')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', background: role === 'vendor' ? 'rgba(16, 185, 129, 0.1)' : 'var(--input-bg)', color: role === 'vendor' ? 'var(--accent-emerald)' : 'var(--text-muted)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}
        >
          <span>🏪</span> Vendor Hub
        </div>
        <div 
          onClick={() => navigate('/login/admin')}
          style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', background: role === 'admin' ? 'rgba(245, 158, 11, 0.1)' : 'var(--input-bg)', color: role === 'admin' ? 'var(--accent-amber)' : 'var(--text-muted)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 700 }}
        >
          <span>⚙️</span> Admin Dashboard
        </div>
      </div>

      {/* Left Side: Login Form Card */}
      <div className="login-form-container" style={{ paddingTop: '6rem' }}>
        <div className="login-form-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <span 
              onClick={() => navigate('/login')} 
              style={{ color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}
            >
              ← Back to role selection
            </span>
            <span className={`badge ${content.badgeClass}`}>
              • {role.toUpperCase()} ACCESS
            </span>
          </div>

          <h2 style={{ fontSize: '2.5rem', fontFamily: 'Syne', marginBottom: '0.25rem' }}>Sign in</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem' }}>{content.signText}</p>

          <form onSubmit={handleSubmit}>
            {error && <div style={{ color: 'var(--accent-coral)', marginBottom: '1rem', fontWeight: 700, fontSize: '0.9rem' }}>{error}</div>}

            <div className="form-group">
              <label htmlFor="email" className="form-label" style={{ textTransform: 'uppercase' }}>Email Address</label>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder={content.demoText.split(' / ')[0]}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginTop: '1.5rem' }}>
              <label htmlFor="password" className="form-label" style={{ textTransform: 'uppercase' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="form-input"
                  placeholder="**********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  style={{ paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.2rem',
                    color: 'var(--text-muted)',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-block ${content.btnClass}`}
              disabled={loading}
              style={{ width: '100%', marginTop: '2rem', padding: '1rem', fontSize: '1.05rem' }}
            >
              {loading ? 'Signing in...' : `Sign in to ${roleTitle} ${content.portalSuffix} →`}
            </button>
          </form>

          <div style={{ marginTop: '2.5rem', padding: '1rem', background: 'var(--input-bg)', borderRadius: '12px', textAlign: 'center' }}>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.5px' }}>DEMO CREDENTIALS</p>
            <p style={{ fontFamily: 'monospace', fontSize: '0.85rem', marginTop: '0.5rem', color: 'var(--text-main)' }}>{content.demoText}</p>
          </div>
          
          {content.systemText && (
            <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1.5rem' }}>
              {content.systemText}
            </p>
          )}
        </div>
      </div>

      {/* Right Side: Tinted Info Panel */}
      <div className={`login-info-container ${content.tintClass}`}>
        <div style={{ maxWidth: '440px', margin: '0 auto' }}>
          
          <div className="login-info-content" style={{ fontFamily: 'Syne' }}>
            {content.hugeText.map((word, index) => (
              <h2 key={index} style={{ fontSize: '4.5rem', lineHeight: '1', color: 'var(--text-main)', margin: '0 0 0.5rem 0'}}>{word}</h2>
            ))}
          </div>

          <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)', marginTop: '2rem', lineHeight: '1.6' }}>
            {content.desc}
          </p>

          <div className="login-info-features">
            {content.features.map((feat, index) => (
              <div key={index} className="feat-item">
                <div className="feat-icon">{feat.icon}</div>
                <div className="feat-text">
                  <strong>{feat.title}</strong> — {feat.text}
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
