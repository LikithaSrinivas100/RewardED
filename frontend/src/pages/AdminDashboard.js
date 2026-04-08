import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

const AdminDashboard = () => {
  const [students, setStudents] = useState([]);
  const [events, setEvents] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Assign points state
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedEvent, setSelectedEvent] = useState('');
  const [assigning, setAssigning] = useState(false);

  // New Event state
  const [newEvent, setNewEvent] = useState({ title: '', pointsValue: '' });
  const [creatingEvent, setCreatingEvent] = useState(false);

  const [activeTab, setActiveTab] = useState('assign'); // assign, vendors, events

  const fetchData = async () => {
    try {
      const [studentsRes, eventsRes, vendorsRes] = await Promise.all([
        api.get('/admin/students'),
        api.get('/admin/events'),
        api.get('/admin/vendors')
      ]);
      setStudents(studentsRes.data.data);
      setEvents(eventsRes.data.data);
      setVendors(vendorsRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAssignPoints = async (e) => {
    e.preventDefault();
    if (!selectedStudent || !selectedEvent) return alert('Select both student and event');
    setAssigning(true);
    try {
      await api.post('/admin/assign-points', { studentId: selectedStudent, eventId: selectedEvent });
      alert('Points assigned successfully!');
      setSelectedStudent('');
      setSelectedEvent('');
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to assign points');
    } finally {
      setAssigning(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setCreatingEvent(true);
    try {
      await api.post('/admin/events', { ...newEvent, pointsValue: Number(newEvent.pointsValue) });
      setNewEvent({ title: '', pointsValue: '' });
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create event');
    } finally {
      setCreatingEvent(false);
    }
  };

  const handleApproveVendor = async (vendorId) => {
    try {
      await api.put(`/admin/approve-vendor/${vendorId}`);
      fetchData();
    } catch (err) {
      alert('Failed to approve vendor');
    }
  };

  const handleRevokeVendor = async (vendorId) => {
    if (window.confirm("Are you sure you want to suspend this vendor? They will no longer be able to log in or operate.")) {
      try {
        await api.put(`/admin/revoke-vendor/${vendorId}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to suspend vendor');
      }
    }
  };

  const handleRestoreVendor = async (vendorId) => {
    if (window.confirm("Are you sure you want to restore this vendor? They will be able to log in and operate again.")) {
      try {
        await api.put(`/admin/restore-vendor/${vendorId}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to restore vendor');
      }
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (window.confirm("Are you sure you want to delete this event? This action will remove it from the website.")) {
      try {
        await api.delete(`/admin/events/${eventId}`);
        fetchData();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete event');
      }
    }
  };

  if (loading) return <><Navbar /><div style={{padding: '4rem', textAlign: 'center', color: 'var(--text-muted)'}}>Loading Admin Panel...</div></>;

  const pendingVendors = vendors.filter(v => !v.isApproved);
  const totalTransactions = students.reduce((sum, s) => sum + (s.totalPoints || 0), 0); // Simplified metric proxy

  return (
    <>
      <Navbar />
      <div className="page-wrapper">
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '2rem' }}>Admin Control Center</h2>
          <p style={{ color: 'var(--text-muted)' }}>Oversee the campus reward ecosystem</p>
        </div>

        {error && <div style={{ color: '#fff', padding: '1rem', background: 'var(--accent-coral)', borderRadius: '12px', marginBottom: '2rem' }}>{error}</div>}

        {/* 4 Stat Cards */}
        <div className="grid-4" style={{ marginBottom: '3rem' }}>
          <div className="stat-card stat-card-admin">
            <h3>Total Students</h3>
            <div className="val" style={{ color: 'var(--accent-indigo)' }}>{students.length}</div>
          </div>
          <div className="stat-card stat-card-admin" style={{ position: 'relative' }}>
            <h3>Total Vendors</h3>
            <div className="val" style={{ color: 'var(--accent-emerald)' }}>{vendors.length}</div>
            {pendingVendors.length > 0 && (
              <span className="badge badge-coral" style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>{pendingVendors.length} Pending</span>
            )}
          </div>
          <div className="stat-card stat-card-admin">
            <h3>Total Events</h3>
            <div className="val" style={{ color: 'var(--accent-coral)' }}>{events.length}</div>
          </div>
          <div className="stat-card stat-card-admin">
            <h3>Distributed Points</h3>
            <div className="val" style={{ color: 'var(--accent-amber)' }}>{totalTransactions}</div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid var(--input-bg)', paddingBottom: '1rem' }}>
          <button onClick={() => setActiveTab('assign')} style={{ fontWeight: 700, fontSize: '1rem', background: 'none', border: 'none', color: activeTab === 'assign' ? 'var(--accent-amber)' : 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}>Points Assignment</button>
          <button onClick={() => setActiveTab('vendors')} style={{ fontWeight: 700, fontSize: '1rem', background: 'none', border: 'none', color: activeTab === 'vendors' ? 'var(--accent-amber)' : 'var(--text-muted)', cursor: 'pointer', outline: 'none', position: 'relative' }}>
            Vendor Approvals {pendingVendors.length > 0 && <span style={{ background: 'var(--accent-coral)', color: '#fff', borderRadius: '50%', padding: '0 6px', fontSize: '0.7rem', marginLeft: '4px' }}>{pendingVendors.length}</span>}
          </button>
          <button onClick={() => setActiveTab('events')} style={{ fontWeight: 700, fontSize: '1rem', background: 'none', border: 'none', color: activeTab === 'events' ? 'var(--accent-amber)' : 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}>Event Management</button>
        </div>

        {/* Main Content Areas */}
        
        {/* 1. Assign Points */}
        {activeTab === 'assign' && (
          <div className="card" style={{ maxWidth: '600px' }}>
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Award Points</h3>
            <form onSubmit={handleAssignPoints}>
              <div className="form-group">
                <label className="form-label">Select Student</label>
                <select className="form-input" value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} required>
                  <option value="">-- Choose a student --</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Select Campus Event</label>
                <select className="form-input" value={selectedEvent} onChange={(e) => setSelectedEvent(e.target.value)} required>
                  <option value="">-- Choose an event --</option>
                  {events.map(ev => <option key={ev._id} value={ev._id}>{ev.title} (+{ev.pointsValue} pts)</option>)}
                </select>
              </div>
              
              <button type="submit" className="btn btn-amber" disabled={assigning} style={{ width: '100%', marginTop: '1rem' }}>
                {assigning ? 'Processing...' : 'Confirm Assignment'}
              </button>
            </form>
          </div>
        )}

        {/* 2. Vendor Approvals */}
        {activeTab === 'vendors' && (
          <div className="list-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead style={{ background: 'var(--input-bg)' }}>
                <tr>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>VENDOR NAME</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>EMAIL</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>STATUS</th>
                  <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v._id} style={{ borderBottom: '1px solid var(--input-bg)' }}>
                    <td style={{ padding: '1rem 1.5rem', fontWeight: 700 }}>{v.name}</td>
                    <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{v.email}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      {v.isActive === false ? (
                        <span className="badge badge-coral">Suspended</span>
                      ) : v.isApproved ? (
                        <span className="badge badge-emerald">Approved</span>
                      ) : (
                        <span className="badge badge-coral">Pending</span>
                      )}
                    </td>
                    <td style={{ padding: '1rem 1.5rem', display: 'flex', gap: '0.5rem' }}>
                      {!v.isApproved ? (
                        <button onClick={() => handleApproveVendor(v._id)} className="btn btn-emerald" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>Approve</button>
                      ) : v.isActive === false ? (
                        <button onClick={() => handleRestoreVendor(v._id)} className="btn btn-emerald" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: 'var(--accent-emerald)', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 700 }}>Restore</button>
                      ) : (
                        <button onClick={() => handleRevokeVendor(v._id)} className="btn btn-coral" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: 'var(--accent-coral)', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 700 }}>Suspend</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. Event Management */}
        {activeTab === 'events' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
            <div className="card" style={{ height: 'fit-content' }}>
              <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Create Event</h3>
              <form onSubmit={handleCreateEvent}>
                <div className="form-group">
                  <label className="form-label">Event Title</label>
                  <input type="text" className="form-input" value={newEvent.title} onChange={(e) => setNewEvent({...newEvent, title: e.target.value})} required placeholder="e.g. Campus Cleanup" />
                </div>
                <div className="form-group">
                  <label className="form-label">Points Value</label>
                  <input type="number" className="form-input" value={newEvent.pointsValue} onChange={(e) => setNewEvent({...newEvent, pointsValue: e.target.value})} min="1" required placeholder="e.g. 100" />
                </div>
                <button type="submit" className="btn btn-amber" disabled={creatingEvent} style={{ width: '100%' }}>
                  {creatingEvent ? 'Creating...' : 'Create Event'}
                </button>
              </form>
            </div>

            <div className="list-card" style={{ padding: 0, overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead style={{ background: 'var(--input-bg)' }}>
                  <tr>
                    <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>EVENT TITLE</th>
                    <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>POINTS</th>
                    <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>CREATED</th>
                    <th style={{ padding: '1rem 1.5rem', fontWeight: 700, fontSize: '0.85rem', color: 'var(--text-muted)' }}>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {events.length === 0 && <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No events active.</td></tr>}
                  {events.map((ev) => (
                    <tr key={ev._id} style={{ borderBottom: '1px solid var(--input-bg)' }}>
                      <td style={{ padding: '1rem 1.5rem', fontWeight: 700 }}>{ev.title}</td>
                      <td style={{ padding: '1rem 1.5rem' }}><span className="badge badge-amber">+{ev.pointsValue} PTS</span></td>
                      <td style={{ padding: '1rem 1.5rem', color: 'var(--text-muted)' }}>{new Date(ev.createdAt).toLocaleDateString()}</td>
                      <td style={{ padding: '1rem 1.5rem' }}>
                        <button onClick={() => handleDeleteEvent(ev._id)} style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', background: 'var(--accent-coral)', border: 'none', color: '#fff', cursor: 'pointer', borderRadius: '8px', fontWeight: 700 }}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </>
  );
};

export default AdminDashboard;
