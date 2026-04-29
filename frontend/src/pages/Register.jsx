import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('student');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      // Auto-login after registration
      localStorage.setItem('user', JSON.stringify(data.user));

      // Role-based redirect
      if (data.user.role === 'admin') {
        navigate('/admin-dashboard');
      } else {
        navigate('/booking-dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const EyeOpen = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );

  const EyeClosed = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

  return (
    <div className="auth-page">
      {/* Header Bar */}
      <header className="sv-header">
        <div className="sv-header__icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <span className="sv-header__title">Smart Campus</span>
      </header>

      {/* Form Area */}
      <div className="auth-container">
        <div className="auth-card__header">
          <h1>Create Account</h1>
          <p>Join the Smart Campus portal.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} id="register-form">
          {error && <div className="auth-error" id="register-error">{error}</div>}

          <div className="auth-field">
            <div className="auth-field__label-row">
              <label htmlFor="register-email">Email Address</label>
            </div>
            <div className="auth-field__input-wrap">
              <input
                id="register-email"
                type="email"
                placeholder="name@campus.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>
          </div>

          {/* Role Selector */}
          <div className="auth-field">
            <div className="auth-field__label-row">
              <label>Select Role</label>
            </div>
            <div className="role-selector" id="role-selector">
              {['student', 'faculty', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`role-selector__btn${role === r ? ' role-selector__btn--active' : ''}`}
                  onClick={() => setRole(r)}
                  id={`role-${r}`}
                >
                  <span className="role-selector__icon">
                    {r === 'student' && '🎓'}
                    {r === 'faculty' && '👨‍🏫'}
                    {r === 'admin' && '🔑'}
                  </span>
                  <span className="role-selector__label">{r.charAt(0).toUpperCase() + r.slice(1)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="auth-field">
            <div className="auth-field__label-row">
              <label htmlFor="register-password">Password</label>
            </div>
            <div className="auth-field__input-wrap">
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-field__toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                id="register-toggle-password"
              >
                {showPassword ? <EyeClosed /> : <EyeOpen />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <div className="auth-field__label-row">
              <label htmlFor="register-confirm">Confirm Password</label>
            </div>
            <div className="auth-field__input-wrap">
              <input
                id="register-confirm"
                type={showConfirm ? 'text' : 'password'}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-field__toggle"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label="Toggle confirm password visibility"
                id="register-toggle-confirm"
              >
                {showConfirm ? <EyeClosed /> : <EyeOpen />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-btn"
            id="register-submit"
            disabled={loading}
          >
            {loading ? <span className="auth-spinner" /> : 'Create Account'}
          </button>
        </form>

        {/* Switch link */}
        <p className="auth-switch" style={{ marginTop: '28px' }}>
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>

      {/* Footer */}
      <footer className="auth-footer">
        Smart Campus v1.0 &bull; Resource Management System
      </footer>
    </div>
  );
}
