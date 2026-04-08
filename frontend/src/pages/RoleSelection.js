import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const RoleSelection = () => {
  const navigate = useNavigate();
  const [showTos, setShowTos] = useState(false);
  const [acceptedTos, setAcceptedTos] = useState(false);
  const [tosError, setTosError] = useState(false);

  const handleNavigation = (path) => {
    if (!acceptedTos) {
      setTosError(true);
      setTimeout(() => setTosError(false), 2000);
      return;
    }
    navigate(path);
  };

  return (
    <div className="landing-container">
      {/* Decorative Blobs */}
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>
      <div className="bg-blob blob-3"></div>

      {/* Left Side: Branding & Stats */}
      <div className="landing-content">
        
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(79, 70, 229, 0.1)', padding: '6px 14px', borderRadius: '20px', fontSize: '0.70rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent-indigo)', marginBottom: '1.5rem', width: 'fit-content' }}>
          <div style={{ width: 6, height: 6, backgroundColor: 'var(--accent-indigo)', borderRadius: '50%' }}></div>
          CAMPUS REWARD PLATFORM
        </div>

        <h1 className="brand-logo-large">
          Reward<span className="ed">ED</span>
        </h1>
        
        <div style={{ fontFamily: 'Syne', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '4px', color: 'var(--text-muted)', marginBottom: '2rem' }}>
          GAMIFIED CAMPUS SYSTEM
        </div>

        <p className="landing-tagline" style={{ maxWidth: '480px', fontSize: '1.15rem' }}>
          Turn campus participation into <strong>real rewards</strong>. Earn points, unlock badges, and redeem exclusive vendor discounts.
        </p>

        <div className="landing-stat-row" style={{ marginTop: '2rem', marginBottom: '3rem', gap: '2.5rem' }}>
          <div className="landing-stat">
            <h3 style={{ color: 'var(--accent-indigo)', fontFamily: 'Syne', fontSize: '1.8rem' }}>3x</h3>
            <p>MORE ENGAGEMENT</p>
          </div>
          <div style={{ width: 1, backgroundColor: 'rgba(0,0,0,0.1)' }}></div>
          <div className="landing-stat">
            <h3 style={{ color: 'var(--accent-emerald)', fontFamily: 'Syne', fontSize: '1.8rem' }}>500+</h3>
            <p>POINTS AVAILABLE</p>
          </div>
          <div style={{ width: 1, backgroundColor: 'rgba(0,0,0,0.1)' }}></div>
          <div className="landing-stat">
            <h3 style={{ color: 'var(--accent-coral)', fontFamily: 'Syne', fontSize: '1.8rem' }}>Live</h3>
            <p>ON CAMPUS</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <span className="badge badge-indigo">🏆 Leaderboard</span>
          <span className="badge badge-emerald">🏅 Badges & Levels</span>
          <span className="badge badge-amber">🛍️ Vendor Rewards</span>
          <span className="badge badge-coral">⚡ Instant Redemption</span>
        </div>
      </div>

      {/* Right Side: Role Selection Frame */}
      <div className="landing-cards">
        <div className="role-card-wrapper">
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem', fontFamily: 'Syne' }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>Select your role to continue</p>

          <div className="role-button rb-student" onClick={() => handleNavigation('/login/student')} style={{ padding: '1rem 1.25rem', borderLeftWidth: '0px', background: 'var(--input-bg)', opacity: acceptedTos ? 1 : 0.7 }}>
            <div className="rb-icon" style={{ background: '#E0E7FF', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginRight: '1rem' }}>🎓</div>
            <div className="rb-content" style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.95rem' }}>Student</h4>
              <p style={{ fontSize: '0.75rem' }}>Earn points, redeem rewards & climb the leaderboard</p>
            </div>
            <div style={{ color: 'var(--text-muted)' }}>→</div>
          </div>

          <div className="role-button rb-vendor" onClick={() => handleNavigation('/login/vendor')} style={{ padding: '1rem 1.25rem', borderLeftWidth: '0px', background: 'var(--input-bg)', opacity: acceptedTos ? 1 : 0.7 }}>
            <div className="rb-icon" style={{ background: '#D1FAE5', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginRight: '1rem' }}>🏪</div>
            <div className="rb-content" style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.95rem' }}>Vendor</h4>
              <p style={{ fontSize: '0.75rem' }}>Post discount offers and track student redemptions</p>
            </div>
            <div style={{ color: 'var(--text-muted)' }}>→</div>
          </div>

          <div className="role-button rb-admin" onClick={() => handleNavigation('/login/admin')} style={{ padding: '1rem 1.25rem', borderLeftWidth: '0px', background: 'var(--input-bg)', opacity: acceptedTos ? 1 : 0.7 }}>
            <div className="rb-icon" style={{ background: '#FEF3C7', width: '40px', height: '40px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginRight: '1rem' }}>⚙️</div>
            <div className="rb-content" style={{ flex: 1 }}>
              <h4 style={{ fontSize: '0.95rem' }}>Admin</h4>
              <p style={{ fontSize: '0.75rem' }}>Manage events, assign points and approve vendors</p>
            </div>
            <div style={{ color: 'var(--text-muted)' }}>→</div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '2rem', padding: '0.5rem' }}>
            <input 
              type="checkbox" 
              id="tos-check" 
              checked={acceptedTos}
              onChange={(e) => setAcceptedTos(e.target.checked)}
              style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--accent-indigo)' }}
            />
            <label 
              htmlFor="tos-check" 
              style={{ fontSize: '0.75rem', color: tosError ? 'var(--accent-coral)' : 'var(--text-muted)', cursor: 'pointer', transition: 'color 0.2s' }}
            >
              I accept the <strong onClick={(e) => { e.preventDefault(); setShowTos(true); }} style={{ color: 'var(--accent-indigo)', cursor: 'pointer', textDecoration: 'underline' }}>Terms & Conditions</strong>
            </label>
          </div>
        </div>
      </div>

      {/* TOS Modal */}
      {showTos && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
          <div style={{ background: '#fff', padding: '2.5rem', borderRadius: '16px', maxWidth: '500px', width: '100%', boxShadow: '0 20px 40px rgba(0,0,0,0.2)', position: 'relative' }}>
            <h2 style={{ fontFamily: 'Syne', marginBottom: '1rem', fontSize: '1.8rem' }}>Terms of Service</h2>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: '1.6', maxHeight: '50vh', overflowY: 'auto', marginBottom: '2rem', paddingRight: '0.5rem' }}>
              <p style={{ marginBottom: '1rem' }}>By checking the "I accept the terms & conditions" box, you agree to the following conditions regarding the use of the RewardED platform:</p>
              <ul style={{ paddingLeft: '1.5rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <li><strong>Account Usage:</strong> Accounts are non-transferable. You must use your dedicated student or vendor portal.</li>
                <li><strong>Points Integrity:</strong> Exploiting the points system, claiming false event attendances, or duplicating redemptions will result in immediate account suspension.</li>
                <li><strong>Vendor Agreements:</strong> Vendors reserve the right to modify or withdraw offers at any point depending on stock availability. Points spent on withdrawn items may not be refunded.</li>
                <li><strong>Data Privacy:</strong> RewardED tracks your event participation securely within the campus to issue points appropriately. Your data is not sold to external marketing bodies.</li>
              </ul>
              <p>Failure to comply with these terms will invoke campus-level disciplinary action. Keep learning, keep earning, and play fair!</p>
            </div>
            <button 
              onClick={() => { setShowTos(false); setAcceptedTos(true); setTosError(false); }}
              style={{ width: '100%', padding: '0.85rem', background: 'var(--accent-indigo)', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              I Understand & Accept
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoleSelection;
