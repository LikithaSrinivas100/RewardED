import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/student/dashboard');
        setData(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--text-muted)'}}>Loading dashboard...</div></>;
  if (error) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--accent-coral)'}}>{error}</div></>;

  const getPointsToNext = () => {
    if (data.level === 'Bronze') return { next: 'Silver', req: 100, progress: (data.totalPoints / 100) * 100 };
    if (data.level === 'Silver') return { next: 'Gold', req: 300, progress: (data.totalPoints / 300) * 100 };
    return { next: 'Max', req: data.totalPoints, progress: 100 };
  };

  const nextLvl = getPointsToNext();

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <h2 style={{ marginBottom: '2rem', fontSize: '2rem' }}>Welcome back, {data.name}! 👋</h2>

        {/* 3 Column Grid */}
        <div className="grid-3" style={{ gap: '1.5rem', marginBottom: '2.5rem' }}>
          
          <div style={{ background: '#fff', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-soft)', borderTop: '4px solid var(--accent-indigo)' }}>
            <div style={{ background: '#F3F4F6', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '1.5rem' }}>
              ⭐️
            </div>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Total Points</h3>
            <div style={{ fontSize: '2.8rem', fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: 'var(--accent-indigo)', lineHeight: '1', letterSpacing: '-1px', marginBottom: '0.5rem' }}>
              {data.totalPoints}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>+50 this week</p>
          </div>

          <div style={{ background: '#fff', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-soft)', borderTop: '4px solid var(--accent-emerald)' }}>
            <div style={{ background: '#D1FAE5', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '1.5rem' }}>
              🥇
            </div>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Current Level</h3>
            <div style={{ fontSize: '2.8rem', fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: 'var(--accent-emerald)', lineHeight: '1', letterSpacing: '-1px', marginBottom: '0.5rem' }}>
              {data.level}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{nextLvl.next !== 'Max' ? `${nextLvl.req - data.totalPoints} pts to ${nextLvl.next}` : 'Max level reached'}</p>
          </div>

          <div style={{ background: '#fff', borderRadius: '16px', padding: '1.5rem', boxShadow: 'var(--shadow-soft)', borderTop: '4px solid var(--accent-amber)' }}>
            <div style={{ background: '#FEF3C7', width: '40px', height: '40px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', marginBottom: '1.5rem' }}>
              🗓️
            </div>
            <h3 style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>Events Attended</h3>
            <div style={{ fontSize: '2.8rem', fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: 'var(--accent-amber)', lineHeight: '1', letterSpacing: '-1px', marginBottom: '0.5rem' }}>
              {data.recentTransactions.length}
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Across this semester</p>
          </div>

        </div>

        {/* 2 Column Layout - Timeline & Level Card */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem' }}>
          
          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-soft)' }}>
            <h3 style={{ marginBottom: '2rem', fontSize: '1.2rem', fontFamily: 'Syne' }}>Recent Activity</h3>
            {data.recentTransactions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No recent activity found.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {data.recentTransactions.map((txn, index) => (
                  <div key={txn._id} style={{ display: 'flex', gap: '1rem', alignItems: 'center', paddingBottom: index !== data.recentTransactions.length - 1 ? '1.5rem' : '0', borderBottom: index !== data.recentTransactions.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                    <div style={{ background: '#F3F4F6', width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
                      ⭐
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>{txn.event?.title || 'Event Participation'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                         {new Date(txn.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    <div style={{ fontWeight: 800, color: 'var(--accent-indigo)', fontSize: '1rem' }}>
                      +{txn.pointsEarned} pts
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ background: '#fff', borderRadius: '16px', padding: '2rem', boxShadow: 'var(--shadow-soft)', height: 'fit-content' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.2rem', fontFamily: 'Syne' }}>Level Progress</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 700, fontSize: '0.9rem' }}>
              <span>{data.level}</span>
              <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>{nextLvl.next !== 'Max' ? nextLvl.next : ''}</span>
            </div>
            
            <div style={{ height: '10px', background: '#F3F4F6', borderRadius: '6px', overflow: 'hidden', marginBottom: '0.5rem' }}>
              <div style={{ height: '100%', width: `${Math.min(nextLvl.progress, 100)}%`, background: 'linear-gradient(90deg, #4F46E5, #8B5CF6)', borderRadius: '6px' }}></div>
            </div>
            
            {nextLvl.next !== 'Max' && (
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
                {nextLvl.req - data.totalPoints} more points to reach {nextLvl.next}
              </p>
            )}

            <h4 style={{ marginBottom: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px' }}>Earned Badges</h4>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span style={{ background: '#EEF2FF', color: 'var(--text-main)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>🥉 First Step</span>
              <span style={{ background: '#FEF3C7', color: 'var(--text-main)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>🔥 Hot Streak</span>
              <span style={{ background: '#F3F4F6', color: 'var(--text-main)', padding: '0.4rem 0.8rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>🎨 Event Hawk</span>
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default StudentDashboard;
