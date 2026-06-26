import React, { useState, useEffect } from 'react';
import API_BASE_URL from '../config';

export default function Profile({ user, token, drivers, fetchDrivers, showNotification }) {
  const isAdmin = user && user.role === 'Admin';
  
  const [username, setUsername] = useState(user ? user.username : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [license, setLicense] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize fields
  useEffect(() => {
    if (user) {
      setUsername(user.username);
    }
    
    // If driver, load their DL and vehicle preference from the drivers prop
    if (!isAdmin && drivers && drivers.length > 0) {
      const selfDriver = drivers[0]; // For drivers, the API returns only their own profile
      if (selfDriver) {
        setLicense(selfDriver.planned || '');
        setVehicle(selfDriver.leaves || '');
      }
    }
  }, [user, drivers, isAdmin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password && password !== confirmPassword) {
      showNotification('error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    const endpoint = isAdmin ? `${API_BASE_URL}/api/admin/settings` : `${API_BASE_URL}/api/driver/profile`;
    const payload = isAdmin 
      ? { username, password }
      : { username, password, license, vehicle };

    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        showNotification('success', 'Profile updated successfully.');
        setPassword('');
        setConfirmPassword('');
        
        // Refresh session if username changed
        if (username !== user.username) {
          const updatedUser = { ...user, username };
          localStorage.setItem('authUser', JSON.stringify(updatedUser));
          // Note: In a full app we might refresh page or update global state.
        }
        
        fetchDrivers(); // Refresh staff info
      } else {
        showNotification('error', data.message || 'Failed to update profile.');
      }
    } catch (err) {
      console.error(err);
      showNotification('error', 'Network error. Failed to save profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2 className="card-title">{isAdmin ? 'Admin Portal Settings' : 'My Driver Profile'}</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2.5rem' }}>
        {isAdmin 
          ? 'Manage your system administration login credentials.' 
          : 'Keep your driver details, contact licenses, vehicle preferences, and portal login updated.'}
      </p>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          {/* Driver Registry Read-only Details (Driver only) */}
          {!isAdmin && drivers && drivers.length > 0 && (
            <div style={{
              background: '#f1f5f9',
              padding: '1rem',
              borderRadius: '8px',
              fontSize: '0.9rem',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-color)',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.5rem'
            }}>
              <div><strong>Driver Name:</strong> {drivers[0].Drivers}</div>
              <div><strong>Registration Status:</strong> {drivers[0].status}</div>
            </div>
          )}

          <div className="form-group">
            <label htmlFor="profile-username">Username</label>
            <input
              id="profile-username"
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label htmlFor="profile-password">New Password (Optional)</label>
              <input
                id="profile-password"
                type="password"
                className="form-control"
                placeholder="Leave blank to keep current"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-confirm">Confirm Password</label>
              <input
                id="profile-confirm"
                type="password"
                className="form-control"
                placeholder="Leave blank to keep current"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {!isAdmin && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label htmlFor="profile-license">License Number (DL)</label>
                <input
                  id="profile-license"
                  type="text"
                  className="form-control"
                  value={license}
                  onChange={(e) => setLicense(e.target.value)}
                  placeholder="e.g. DL-112202634"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-vehicle">Vehicle Preference</label>
                <input
                  id="profile-vehicle"
                  type="text"
                  className="form-control"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="e.g. Sedan, SUV"
                  disabled={loading}
                />
              </div>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <span className="submit-spinner"></span>
                  Saving Updates...
                </>
              ) : 'Save Profile Details'}
            </button>
          </div>

        </div>
      </form>
    </div>
  );
}
