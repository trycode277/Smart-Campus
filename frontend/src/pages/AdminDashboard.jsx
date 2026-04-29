import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [bookings, setBookings] = useState([]);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add resource form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newResource, setNewResource] = useState({ name: '', type: 'classroom', capacity: '' });
  const [addMsg, setAddMsg] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [bookingsRes, resourcesRes] = await Promise.all([
        fetch('http://localhost:5000/api/bookings'),
        fetch('http://localhost:5000/api/resources'),
      ]);
      const bookingsData = await bookingsRes.json();
      const resourcesData = await resourcesRes.json();

      if (bookingsData.success) setBookings(bookingsData.bookings);
      if (resourcesData.success) setResources(resourcesData.resources);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const handleAddResource = async (e) => {
    e.preventDefault();
    setAddMsg('');
    try {
      const res = await fetch('http://localhost:5000/api/addResource', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newResource, capacity: Number(newResource.capacity) }),
      });
      const data = await res.json();
      if (data.success) {
        setAddMsg('✅ Resource added!');
        setNewResource({ name: '', type: 'classroom', capacity: '' });
        fetchData();
        setTimeout(() => setShowAddForm(false), 1200);
      } else {
        setAddMsg('❌ ' + data.error);
      }
    } catch {
      setAddMsg('❌ Failed to add resource');
    }
  };

  const totalBookings = bookings.length;
  const totalResources = resources.length;
  const underutilized = bookings.filter((b) => b.utilization === 'underutilized').length;
  const conflicts = 0; // Conflicts are rejected by the API, so existing bookings have no conflicts

  return (
    <div className="dash-page">
      {/* Nav */}
      <nav className="dash-nav">
        <div className="dash-nav__brand">
          <div className="dash-nav__brand-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </div>
          <span className="dash-nav__brand-name">Smart Campus</span>
          <span className="role-badge role-badge--admin">Admin</span>
        </div>
        <div className="dash-nav__right">
          <span className="dash-nav__user">{user.email}</span>
          <button className="dash-logout" id="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="admin-main">
        {/* Header */}
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Analytics Dashboard</h1>
            <p className="admin-subtitle">Campus resource overview & bookings management</p>
          </div>
          <button className="admin-add-btn" onClick={() => setShowAddForm(!showAddForm)} id="add-resource-toggle">
            {showAddForm ? '✕ Close' : '+ Add Resource'}
          </button>
        </div>

        {/* Add Resource Form */}
        {showAddForm && (
          <div className="admin-add-form" id="add-resource-form">
            <h3>Add New Resource</h3>
            <form onSubmit={handleAddResource}>
              <div className="admin-add-form__row">
                <input
                  type="text"
                  placeholder="Resource name"
                  value={newResource.name}
                  onChange={(e) => setNewResource({ ...newResource, name: e.target.value })}
                  required
                  id="resource-name-input"
                />
                <select
                  value={newResource.type}
                  onChange={(e) => setNewResource({ ...newResource, type: e.target.value })}
                  id="resource-type-select"
                >
                  <option value="classroom">Classroom</option>
                  <option value="lab">Lab</option>
                  <option value="hall">Hall</option>
                </select>
                <input
                  type="number"
                  placeholder="Capacity"
                  min="1"
                  value={newResource.capacity}
                  onChange={(e) => setNewResource({ ...newResource, capacity: e.target.value })}
                  required
                  id="resource-capacity-input"
                />
                <button type="submit" className="admin-add-form__submit">Add</button>
              </div>
              {addMsg && <p className="admin-add-form__msg">{addMsg}</p>}
            </form>
          </div>
        )}

        {/* Stats Cards */}
        <div className="admin-stats">
          <div className="admin-stat-card">
            <div className="admin-stat-card__icon admin-stat-card__icon--blue">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2m-16 0H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div className="admin-stat-card__info">
              <span className="admin-stat-card__value" id="stat-resources">{totalResources}</span>
              <span className="admin-stat-card__label">Total Resources</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-card__icon admin-stat-card__icon--green">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div className="admin-stat-card__info">
              <span className="admin-stat-card__value" id="stat-bookings">{totalBookings}</span>
              <span className="admin-stat-card__label">Total Bookings</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-card__icon admin-stat-card__icon--amber">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M12 9v2m0 4h.01M5.07 19h13.86c1.1 0 1.8-1.19 1.24-2.14l-6.93-12a1.38 1.38 0 00-2.48 0l-6.93 12C3.27 17.81 3.97 19 5.07 19z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div className="admin-stat-card__info">
              <span className="admin-stat-card__value" id="stat-underutilized">{underutilized}</span>
              <span className="admin-stat-card__label">Underutilized</span>
            </div>
          </div>
          <div className="admin-stat-card">
            <div className="admin-stat-card__icon admin-stat-card__icon--red">
              <svg width="24" height="24" fill="none" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4m0 4h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div className="admin-stat-card__info">
              <span className="admin-stat-card__value" id="stat-conflicts">{conflicts}</span>
              <span className="admin-stat-card__label">Conflicts Blocked</span>
            </div>
          </div>
        </div>

        {/* Resources List */}
        <div className="admin-section">
          <h2 className="admin-section__title">Resources</h2>
          {resources.length === 0 ? (
            <p className="admin-empty">No resources added yet. Use the "Add Resource" button above.</p>
          ) : (
            <div className="admin-resources-grid">
              {resources.map((r) => (
                <div key={r._id} className="admin-resource-chip">
                  <span className={`admin-resource-chip__type admin-resource-chip__type--${r.type}`}>
                    {r.type === 'classroom' ? '📚' : r.type === 'lab' ? '🔬' : '🏛️'}
                  </span>
                  <div>
                    <strong>{r.name}</strong>
                    <small>{r.type} · {r.capacity} seats</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bookings Table */}
        <div className="admin-section">
          <h2 className="admin-section__title">All Bookings</h2>
          {loading ? (
            <p className="admin-empty">Loading...</p>
          ) : bookings.length === 0 ? (
            <p className="admin-empty">No bookings yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table" id="bookings-table">
                <thead>
                  <tr>
                    <th>Resource</th>
                    <th>Type</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Users</th>
                    <th>Booked By</th>
                    <th>Utilization</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td>{b.resource?.name || '—'}</td>
                      <td>
                        <span className={`type-badge type-badge--${b.resource?.type}`}>
                          {b.resource?.type || '—'}
                        </span>
                      </td>
                      <td>{b.date}</td>
                      <td>{b.time}</td>
                      <td>{b.users}/{b.resource?.capacity || '?'}</td>
                      <td>{b.bookedBy?.email || '—'}</td>
                      <td>
                        <span className={`util-badge util-badge--${b.utilization}`}>
                          {b.utilization === 'underutilized' ? '⚠ Underutilized' : '✓ Optimal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <footer className="dash-footer">
        Smart Campus v1.0 &bull; Admin Analytics Panel
      </footer>
    </div>
  );
}
