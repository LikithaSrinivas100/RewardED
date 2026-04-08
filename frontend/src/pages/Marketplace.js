import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

const Marketplace = () => {
  const [offers, setOffers] = useState([]);
  const [studentPoints, setStudentPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [redeemStatus, setRedeemStatus] = useState({});
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offersRes, dashRes] = await Promise.all([
          api.get('/student/offers'),
          api.get('/student/dashboard')
        ]);
        setOffers(offersRes.data.data);
        setStudentPoints(dashRes.data.data.totalPoints);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load marketplace');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleRedeem = async (offerId) => {
    setRedeemStatus((prev) => ({ ...prev, [offerId]: 'loading' }));
    try {
      const res = await api.post(`/student/redeem/${offerId}`);
      setStudentPoints(res.data.data.remainingPoints);
      setRedeemStatus((prev) => ({ ...prev, [offerId]: 'success' }));
      setTimeout(() => setRedeemStatus((prev) => ({ ...prev, [offerId]: '' })), 3000);
    } catch (err) {
      setRedeemStatus((prev) => ({
        ...prev,
        [offerId]: 'error:' + (err.response?.data?.message || 'Redemption failed')
      }));
      setTimeout(() => setRedeemStatus((prev) => ({ ...prev, [offerId]: '' })), 4000);
    }
  };

  if (loading) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--text-muted)'}}>Loading offers...</div></>;

  const filteredOffers = filter === 'All' ? offers : offers.filter(o => o.vendor?.name === filter);
  const uniqueVendors = ['All', ...new Set(offers.map(o => o.vendor?.name || 'Unknown'))];

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Syne' }}>Rewards Marketplace</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>Spend your hard-earned points on campus discounts.</p>

        {error && <div style={{ color: 'var(--accent-coral)', padding: '1rem', background: 'rgba(249, 115, 22, 0.1)', borderRadius: '12px', marginBottom: '2rem' }}>{error}</div>}

        <div className="market-filters" style={{ display: 'flex', gap: '0.75rem', marginBottom: '2.5rem' }}>
          {uniqueVendors.map((v, i) => (
            <div 
              key={i} 
              style={{ cursor: 'pointer', padding: '0.5rem 1.2rem', borderRadius: '25px', fontSize: '0.85rem', fontWeight: 700, transition: 'all 0.2s ease', background: filter === v ? 'var(--accent-indigo)' : 'transparent', color: filter === v ? '#fff' : 'var(--text-muted)', border: filter === v ? '1px solid var(--accent-indigo)' : '1px solid #E5E7EB' }}
              onClick={() => setFilter(v)}
            >
              {v === 'All' ? 'All Offers' : v}
            </div>
          ))}
        </div>

        {filteredOffers.length === 0 ? (
          <div style={{ textAlign: 'center', margin: '4rem 0', color: 'var(--text-muted)' }}>No offers available right now.</div>
        ) : (
          <div className="grid-3">
            {filteredOffers.map((offer) => {
              const canAfford = studentPoints >= offer.pointsRequired;
              const status = redeemStatus[offer._id] || '';
              const isLoading = status === 'loading';
              const isSuccess = status === 'success';
              const isError = status.startsWith('error:');

              return (
                <div key={offer._id} className="card card-hover offer-card" style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '0.2rem' }}>
                    {offer.vendor?.name || 'Campus Store'}
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontFamily: 'Syne', marginBottom: '0.25rem' }}>{offer.title}</h3>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem', lineHeight: '1.4' }}>{offer.description}</p>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', padding: '1rem', background: '#F9FAFB', borderRadius: '12px' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '0.2rem' }}>You Get</div>
                      <div style={{ color: 'var(--accent-emerald)', fontWeight: 800, fontSize: '0.95rem' }}>{offer.discount}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '0.2rem' }}>Costs</div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem', color: 'var(--text-main)' }}>⭐️ {offer.pointsRequired} pts</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 'auto' }}>
                    {isSuccess ? (
                      <div style={{ textAlign: 'center', color: 'var(--accent-emerald)', fontWeight: 700, padding: '0.75rem', background: '#D1FAE5', borderRadius: '12px' }}>✅ Successfully Redeemed!</div>
                    ) : isError ? (
                      <div style={{ textAlign: 'center', color: 'var(--accent-coral)', fontWeight: 700, padding: '0.75rem', background: '#FEE2E2', borderRadius: '12px' }}>{status.replace('error:', '')}</div>
                    ) : (
                      <button
                        className="btn"
                        onClick={() => handleRedeem(offer._id)}
                        disabled={!canAfford || isLoading}
                        style={{ 
                          width: '100%', 
                          background: canAfford ? 'var(--accent-indigo)' : '#F3F4F6',
                          color: canAfford ? '#fff' : 'var(--accent-amber)',
                          borderRadius: '12px',
                          fontWeight: 700,
                          padding: '0.85rem'
                        }}
                      >
                        {isLoading ? 'Processing...' : canAfford ? 'Redeem Now' : `🔒 Need ${offer.pointsRequired} pts`}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
};

export default Marketplace;
