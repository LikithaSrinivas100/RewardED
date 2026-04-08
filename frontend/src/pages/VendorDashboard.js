import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

const VendorDashboard = () => {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', pointsRequired: '', discount: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchOffers = async () => {
    try {
      const res = await api.get('/vendor/dashboard');
      setOffers(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOffers(); }, []);

  const handleFormChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/vendor/offers', {
        ...formData,
        pointsRequired: Number(formData.pointsRequired)
      });
      setFormData({ title: '', description: '', pointsRequired: '', discount: '' });
      setShowForm(false);
      fetchOffers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create offer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (offerId) => {
    if (!window.confirm('Toggle this offer status?')) return;
    try {
      // Assuming delete means deactivate
      await api.delete(`/vendor/offers/${offerId}`);
      fetchOffers();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update offer');
    }
  };

  const totalRedemptions = offers.reduce((sum, offer) => sum + (offer.redemptionCount || 0), 0);
  const mostPopular = offers.reduce((prev, curr) => ((curr.redemptionCount || 0) > (prev.redemptionCount || 0) ? curr : prev), offers[0] || null);

  if (loading) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--text-muted)'}}>Loading Vendor Hub...</div></>;

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '2rem' }}>Vendor Dashboard</h2>
            <p style={{ color: 'var(--text-muted)' }}>Manage your offers and redemptions</p>
          </div>
          <button className="btn btn-emerald" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel Creation' : '+ Create New Offer'}
          </button>
        </div>

        {error && <div style={{ color: 'var(--accent-coral)', padding: '1rem', background: 'rgba(249, 115, 22, 0.1)', borderRadius: '12px', marginBottom: '2rem' }}>{error}</div>}

        {/* 3 Stat Cards */}
        <div className="grid-3" style={{ marginBottom: '3rem' }}>
          <div className="stat-card stat-card-vendor">
            <h3>Total Offers</h3>
            <div className="val" style={{ color: 'var(--text-main)' }}>{offers.length}</div>
          </div>
          <div className="stat-card stat-card-vendor">
            <h3>Total Redemptions</h3>
            <div className="val" style={{ color: 'var(--accent-emerald)' }}>{totalRedemptions}</div>
          </div>
          <div className="stat-card stat-card-vendor">
            <h3>Most Popular Offer</h3>
            <div className="val" style={{ fontSize: '1.25rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{mostPopular ? mostPopular.title : 'None yet'}</div>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card" style={{ marginBottom: '3rem', borderTop: '4px solid var(--accent-emerald)' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Create New Offer</h3>
            <form onSubmit={handleCreateOffer}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="form-group">
                  <label className="form-label">Offer Title</label>
                  <input type="text" name="title" className="form-input" placeholder="e.g. Free Cold Coffee" value={formData.title} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Points Required</label>
                  <input type="number" name="pointsRequired" className="form-input" placeholder="e.g. 50" value={formData.pointsRequired} onChange={handleFormChange} min="1" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Discount Value</label>
                  <input type="text" name="discount" className="form-input" placeholder="e.g. 100% OFF" value={formData.discount} onChange={handleFormChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <input type="text" name="description" className="form-input" placeholder="Details about the offer" value={formData.description} onChange={handleFormChange} />
                </div>
              </div>
              <button type="submit" className="btn btn-emerald" style={{ marginTop: '1rem', padding: '0.8rem 2.5rem' }} disabled={submitting}>
                {submitting ? 'Creating...' : 'Post Offer'}
              </button>
            </form>
          </div>
        )}

        {/* Offers Table */}
        <div className="list-card" style={{ padding: 0, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: 'var(--input-bg)' }}>
              <tr>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>OFFER NAME</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>PRICE</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>DISCOUNT</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>REDEMPTIONS</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>STATUS</th>
                <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {offers.length === 0 && (
                <tr><td colSpan={6} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No offers published yet.</td></tr>
              )}
              {offers.map((offer) => (
                <tr key={offer._id} style={{ borderBottom: '1px solid var(--input-bg)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 700 }}>{offer.title}</td>
                  <td style={{ padding: '1rem 1.5rem' }}><span className="badge badge-emerald">{offer.pointsRequired} PTS</span></td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{offer.discount}</td>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: 700 }}>{offer.redemptionCount}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    {offer.isActive ? (
                      <span className="badge" style={{ background: '#ecfdf5', color: '#047857' }}>Active</span>
                    ) : (
                      <span className="badge" style={{ background: '#fef2f2', color: '#b91c1c' }}>Inactive</span>
                    )}
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    {offer.isActive && (
                      <button onClick={() => handleDeactivate(offer._id)} style={{ background: 'none', border: 'none', color: '#b91c1c', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}>
                        Deactivate
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </>
  );
};

export default VendorDashboard;
