import React, { useState } from 'react';
import { LocationIcon, BanIcon } from './Icons';
import API_BASE_URL from '../config';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await response.json();

      if (data.success) {
        const { token, user } = data.data;
        localStorage.setItem('authToken', token);
        localStorage.setItem('authUser', JSON.stringify(user));
        onLoginSuccess(token, user);
      } else {
        setError(data.message || 'Invalid username or password.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Connection refused. Is the backend server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-glass-card">
        <div className="login-header">
          <div className="login-logo" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}>
            <LocationIcon style={{ width: '28px', height: '28px', color: 'var(--primary-blue)' }} />
            <span>Manivtha Portal</span>
          </div>
          <h2>Sign In</h2>
          <p>Enter your credentials to access the Leave Management Portal</p>
        </div>

        {error && (
          <div className="login-error">
            <BanIcon style={{ width: '16px', height: '16px', display: 'inline-flex' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login-username">Username</label>
            <input
              id="login-username"
              type="text"
              className="form-control"
              placeholder="e.g. admin, bhanu, spoorthi"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="submit-spinner"></span>
                Signing In...
              </>
            ) : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <h4>Reviewer Demo Logins:</h4>
          <ul>
            <li><strong>Admin:</strong> admin / admin123</li>
            <li><strong>Driver:</strong> spoorthi / driver123</li>
            <li><strong>Driver:</strong> bhanu / driver123</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
