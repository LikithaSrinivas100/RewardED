import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import { useAuth } from '../AuthContext';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth(); // for highlighting current user

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await api.get('/student/leaderboard');
        setLeaderboard(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--text-muted)'}}>Loading leaderboard...</div></>;
  if (error) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--accent-coral)'}}>{error}</div></>;

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  // Pad top3 if less than 3 people
  const first = top3.find(u => u.rank === 1);
  const second = top3.find(u => u.rank === 2);
  const third = top3.find(u => u.rank === 3);

  return (
    <>
      <Navbar />
      <div className="page-wrapper" style={{ maxWidth: '700px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontFamily: 'Syne' }}>Campus Leaderboard</h2>
          <p style={{ color: 'var(--text-muted)' }}>Top students ranked by total points earned</p>
        </div>

        {/* Podium for Top 3 */}
        {leaderboard.length >= 1 && (
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '1.5rem', marginBottom: '3rem', marginTop: '1rem' }}>
            {/* Rank 2 */}
            {second && (
              <div style={{ background: '#fff', borderRadius: '16px', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: '120px', boxShadow: 'var(--shadow-soft)', border: '2px solid #E5E7EB' }}>
                <div style={{ position: 'absolute', top: '-15px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🥈</div>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#F3F4F6', color: 'var(--text-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem', marginBottom: '0.75rem' }}>{second.name?.charAt(0)}</div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.2, color: 'var(--text-main)' }}>{second.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{second.totalPoints} pts</div>
              </div>
            )}
            
            {/* Rank 1 */}
            {first && (
              <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: '135px', boxShadow: '0 10px 25px rgba(245, 158, 11, 0.15)', border: '2px solid var(--accent-amber)', transform: 'translateY(-10px)' }}>
                <div style={{ position: 'absolute', top: '-15px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem' }}>🥇</div>
                <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: '#FEF3C7', color: 'var(--accent-amber)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '800', fontSize: '1.5rem', marginBottom: '0.75rem' }}>{first.name?.charAt(0)}</div>
                <div style={{ fontWeight: 800, fontSize: '0.95rem', textAlign: 'center', lineHeight: 1.2, color: 'var(--text-main)' }}>{first.name}</div>
                <div style={{ color: 'var(--accent-amber)', fontWeight: 800, fontSize: '0.9rem', marginTop: '0.2rem' }}>{first.totalPoints} pts</div>
              </div>
            )}

            {/* Rank 3 */}
            {third && (
              <div style={{ background: '#fff', borderRadius: '16px', padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', width: '120px', boxShadow: 'var(--shadow-soft)', border: '2px solid #F3F4F6' }}>
                <div style={{ position: 'absolute', top: '-15px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🥉</div>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FEF2F2', color: 'var(--accent-coral)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.25rem', marginBottom: '0.75rem' }}>{third.name?.charAt(0)}</div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', textAlign: 'center', lineHeight: 1.2, color: 'var(--text-main)' }}>{third.name}</div>
                <div style={{ color: 'var(--accent-coral)', fontSize: '0.75rem', marginTop: '0.2rem' }}>{third.totalPoints} pts</div>
              </div>
            )}
          </div>
        )}

        {/* Ranked List */}
        <div style={{ background: '#fff', borderRadius: '16px', boxShadow: 'var(--shadow-soft)', overflow: 'hidden', marginTop: '2rem' }}>
          {leaderboard.map((entry) => {
            const isCurrentUser = user && user.email === entry.email;

             // Avatar Colors based on mock
             let avBg = '#EEF2FF'; let avColor = '#4F46E5';
             if (entry.rank === 1) { avBg = '#FEF3C7'; avColor = '#F59E0B'; }
             else if (entry.rank === 2) { avBg = '#F3F4F6'; avColor = '#6B7280'; }
             else if (entry.rank === 3) { avBg = '#D1FAE5'; avColor = '#10B981'; }
             
             if (isCurrentUser) { avBg = 'var(--accent-indigo)'; avColor = '#fff'; }

             // Badge logic for list
             let badgeBg = '#F3F4F6'; let badgeText = '#9CA3AF';
             if (entry.level === 'Gold') { badgeBg = '#FEF3C7'; badgeText = '#B45309'; }
             if (entry.level === 'Bronze') { badgeBg = '#FFEDD5'; badgeText = '#9A3412'; }

            return (
              <div key={entry.rank} style={{ display: 'flex', alignItems: 'center', padding: '1rem 2rem', borderBottom: '1px solid #F3F4F6', background: isCurrentUser ? 'rgba(79, 70, 229, 0.05)' : '#fff' }}>
                <div style={{ width: '40px', fontWeight: 700, color: '#9CA3AF', fontSize: '0.9rem' }}>{entry.rank}</div>
                <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: avBg, color: avColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: '1.5rem', fontSize: '0.9rem' }}>
                  {entry.name?.charAt(0)}
                </div>
                <div style={{ flex: 1, fontWeight: isCurrentUser ? 800 : 600, color: isCurrentUser ? 'var(--accent-indigo)' : 'var(--text-main)', fontSize: '0.95rem' }}>
                  {entry.name} {isCurrentUser && <span style={{ fontSize: '0.75rem', marginLeft: '0.5rem', opacity: 0.8 }}>YOU</span>}
                </div>
                <div style={{ width: '100px' }}>
                  <span style={{ background: badgeBg, color: badgeText, padding: '0.2rem 0.6rem', borderRadius: '15px', fontSize: '0.65rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}>{entry.level}</span>
                </div>
                <div style={{ width: '80px', textAlign: 'right', fontWeight: 800, color: 'var(--text-main)', fontSize: '0.95rem' }}>{entry.totalPoints} pts</div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Leaderboard;
