import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown';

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
          <span className="dash-nav__brand-name">Secure Vault</span>
        </div>
        <button className="dash-logout" id="logout-btn" onClick={handleLogout}>
          Sign Out
        </button>
      </nav>

      {/* Main */}
      <main className="dash-main">
        <div className="dash-welcome-card">
          <div className="dash-avatar" id="user-avatar">
            {user.email ? user.email.charAt(0).toUpperCase() : '?'}
          </div>
          <h1 id="dash-greeting">Welcome back! 👋</h1>
          <p className="dash-email" id="user-email">{user.email || 'Unknown'}</p>
          <div className="dash-meta">
            <div className="dash-meta__item">
              <span className="dash-meta__label">Member Since</span>
              <span className="dash-meta__value" id="user-since">{memberSince}</span>
            </div>
            <div className="dash-meta__item">
              <span className="dash-meta__label">User ID</span>
              <span className="dash-meta__value dash-meta__value--mono" id="user-id">
                {user.id ? user.id.slice(-8) : '—'}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="dash-stats">
          <div className="dash-stat-card">
            <div className="dash-stat-card__icon dash-stat-card__icon--purple">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span className="dash-stat-card__value">1</span>
            <span className="dash-stat-card__label">Active Sessions</span>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-card__icon dash-stat-card__icon--blue">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span className="dash-stat-card__value">Secured</span>
            <span className="dash-stat-card__label">Account Status</span>
          </div>
          <div className="dash-stat-card">
            <div className="dash-stat-card__icon dash-stat-card__icon--green">
              <svg width="22" height="22" fill="none" viewBox="0 0 24 24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M22 4L12 14.01l-3-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <span className="dash-stat-card__value">Verified</span>
            <span className="dash-stat-card__label">Email Status</span>
          </div>
        </div>
      </main>

      <footer className="dash-footer">
        Secure Vault v4.2.0 &bull; Institutional Grade Security
      </footer>
    </div>
  );
}
