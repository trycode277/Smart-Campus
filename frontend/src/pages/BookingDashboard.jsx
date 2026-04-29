import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function BookingDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking form state
  const [selectedResource, setSelectedResource] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [users, setUsers] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [response, setResponse] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resourcesRes, bookingsRes] = await Promise.all([
        fetch('http://localhost:5000/api/resources'),
        fetch('http://localhost:5000/api/bookings'),
      ]);
      const resourcesData = await resourcesRes.json();
      const bookingsData = await bookingsRes.json();

      if (resourcesData.success) setResources(resourcesData.resources);
      if (bookingsData.success) {
        // Filter bookings to show only this user's bookings
        const myBookings = bookingsData.bookings.filter(
          (b) => b.bookedBy?._id === user.id || b.bookedBy?.email === user.email
        );
        setBookings(myBookings);
      }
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

  const handleBook = async (e) => {
    e.preventDefault();
    setResponse(null);
    setBookingLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resourceId: selectedResource,
          date,
          time,
          users: Number(users),
          userId: user.id,
        }),
      });
      const data = await res.json();

      if (data.success) {
        setResponse({
          type: 'success',
          message: `✅ ${data.message}: ${data.booking.resource} on ${data.booking.date} at ${data.booking.time}`,
          optimization: data.optimization,
        });
        // Reset form
        setSelectedResource('');
        setDate('');
        setTime('');
        setUsers('');
        // Refresh bookings
        fetchData();
      } else {
        setResponse({
          type: 'error',
          message: `❌ ${data.error}`,
        });
      }
    } catch {
      setResponse({
        type: 'error',
        message: '❌ Failed to create booking. Check your connection.',
      });
    } finally {
      setBookingLoading(false);
    }
  };

  const selectedRes = resources.find((r) => r._id === selectedResource);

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
          <span className={`role-badge role-badge--${user.role}`}>
            {user.role === 'student' ? '🎓' : '👨‍🏫'} {user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
          </span>
        </div>
        <div className="dash-nav__right">
          <span className="dash-nav__user">{user.email}</span>
          <button className="dash-logout" id="logout-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </nav>

      <main className="booking-main">
        {/* Header */}
        <div className="booking-header">
          <h1>Booking Dashboard</h1>
          <p>Browse resources and make reservations for your campus needs.</p>
        </div>

        <div className="booking-layout">
          {/* Left: Resources + My Bookings */}
          <div className="booking-left">
            {/* Available Resources */}
            <div className="booking-section">
              <h2 className="booking-section__title">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0H5m14 0h2m-16 0H3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                Available Resources
              </h2>
              {loading ? (
                <p className="booking-empty">Loading resources...</p>
              ) : resources.length === 0 ? (
                <p className="booking-empty">No resources available. Ask an admin to add resources.</p>
              ) : (
                <div className="resource-cards">
                  {resources.map((r) => (
                    <div
                      key={r._id}
                      className={`resource-card${selectedResource === r._id ? ' resource-card--selected' : ''}`}
                      onClick={() => setSelectedResource(r._id)}
                      id={`resource-${r._id}`}
                    >
                      <div className="resource-card__emoji">
                        {r.type === 'classroom' ? '📚' : r.type === 'lab' ? '🔬' : '🏛️'}
                      </div>
                      <div className="resource-card__info">
                        <strong>{r.name}</strong>
                        <span className={`type-badge type-badge--${r.type}`}>{r.type}</span>
                      </div>
                      <div className="resource-card__cap">
                        <span>{r.capacity}</span>
                        <small>seats</small>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* My Bookings */}
            <div className="booking-section">
              <h2 className="booking-section__title">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                My Bookings
              </h2>
              {bookings.length === 0 ? (
                <p className="booking-empty">No bookings yet. Use the form to book a resource.</p>
              ) : (
                <div className="my-bookings">
                  {bookings.map((b) => (
                    <div key={b._id} className="my-booking-card">
                      <div className="my-booking-card__left">
                        <strong>{b.resource?.name || 'Unknown'}</strong>
                        <span className={`type-badge type-badge--${b.resource?.type}`}>{b.resource?.type}</span>
                      </div>
                      <div className="my-booking-card__right">
                        <span>📅 {b.date}</span>
                        <span>🕐 {b.time}</span>
                        <span>👥 {b.users}</span>
                        <span className={`util-badge util-badge--${b.utilization}`}>
                          {b.utilization === 'underutilized' ? '⚠ Under' : '✓ OK'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Booking Form */}
          <div className="booking-right">
            <div className="booking-form-card">
              <h2>Book a Resource</h2>
              <form onSubmit={handleBook} id="booking-form">
                <div className="booking-form__field">
                  <label htmlFor="book-resource">Resource</label>
                  <select
                    id="book-resource"
                    value={selectedResource}
                    onChange={(e) => setSelectedResource(e.target.value)}
                    required
                  >
                    <option value="">Select a resource...</option>
                    {resources.map((r) => (
                      <option key={r._id} value={r._id}>
                        {r.name} ({r.type} · {r.capacity} seats)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="booking-form__field">
                  <label htmlFor="book-date">Date</label>
                  <input
                    id="book-date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>

                <div className="booking-form__field">
                  <label htmlFor="book-time">Time Slot</label>
                  <select
                    id="book-time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                  >
                    <option value="">Select time...</option>
                    <option value="08:00 - 09:00">08:00 - 09:00</option>
                    <option value="09:00 - 10:00">09:00 - 10:00</option>
                    <option value="10:00 - 11:00">10:00 - 11:00</option>
                    <option value="11:00 - 12:00">11:00 - 12:00</option>
                    <option value="12:00 - 13:00">12:00 - 13:00</option>
                    <option value="13:00 - 14:00">13:00 - 14:00</option>
                    <option value="14:00 - 15:00">14:00 - 15:00</option>
                    <option value="15:00 - 16:00">15:00 - 16:00</option>
                    <option value="16:00 - 17:00">16:00 - 17:00</option>
                  </select>
                </div>

                <div className="booking-form__field">
                  <label htmlFor="book-users">Number of Users</label>
                  <input
                    id="book-users"
                    type="number"
                    min="1"
                    max={selectedRes?.capacity || 999}
                    placeholder={selectedRes ? `Max ${selectedRes.capacity}` : 'Select resource first'}
                    value={users}
                    onChange={(e) => setUsers(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="auth-btn"
                  id="book-submit"
                  disabled={bookingLoading}
                >
                  {bookingLoading ? <span className="auth-spinner" /> : 'Confirm Booking'}
                </button>
              </form>

              {/* Response Messages */}
              {response && (
                <div className={`booking-response booking-response--${response.type}`} id="booking-response">
                  <p>{response.message}</p>
                  {response.optimization && (
                    <p className="booking-response__optimization">
                      ⚠️ {response.optimization}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="dash-footer">
        Smart Campus v1.0 &bull; Resource Booking System
      </footer>
    </div>
  );
}
