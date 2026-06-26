import React, { useState, useEffect } from 'react';
import LeaveForm from './components/LeaveForm';
import Dashboard from './components/Dashboard';
import DriverManagement from './components/DriverManagement';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import DashboardAnalytics from './components/DashboardAnalytics';
import AuditLogs from './components/AuditLogs';
import Reports from './components/Reports';
import Profile from './components/Profile';
import { SunIcon, MoonIcon, AlertIcon, CheckIcon } from './components/Icons';
import API_BASE_URL from './config';

export default function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [currentView, setCurrentView] = useState('dashboard');
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [drivers, setDrivers] = useState([]);
  const [loadingDrivers, setLoadingDrivers] = useState(false);
  const [notification, setNotification] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');

  // Handle setting body theme class and persistence
  useEffect(() => {
    localStorage.setItem('theme', theme);
    if (theme === 'dark') {
      document.body.classList.add('dark-theme');
    } else {
      document.body.classList.remove('dark-theme');
    }
  }, [theme]);

  // Helper to trigger toast notifications
  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Attempt auto-login
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('authUser');
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Fetch data only when authenticated
  useEffect(() => {
    if (token) {
      fetchLeaves();
      fetchDrivers();
    }
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setToken(null);
    setUser(null);
    setCurrentView('dashboard');
    setLeaves([]);
    setDrivers([]);
  };

  const handleLoginSuccess = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setCurrentView('dashboard');
  };

  // Fetch all leaves (filtered by role on backend)
  const fetchLeaves = () => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/api/driver_leave_availability`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(resData => {
        if (resData.success) {
          setLeaves(resData.data);
          setError(false);
        } else {
          setError(true);
          showNotification('error', resData.message || 'Failed to sync leaves.');
        }
      })
      .catch(err => {
        console.error('Error fetching leaves:', err);
        setError(true);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  // Fetch drivers (filtered by role on backend)
  const fetchDrivers = () => {
    if (!token) return;
    setLoadingDrivers(true);
    fetch(`${API_BASE_URL}/api/staff_members`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized');
        return res.json();
      })
      .then(resData => {
        if (resData.success) {
          setDrivers(resData.data);
        } else {
          showNotification('error', resData.message || 'Failed to fetch driver profiles.');
        }
      })
      .catch(err => {
        console.error('Error loading drivers:', err);
        showNotification('error', 'Unable to connect to the backend server API.');
      })
      .finally(() => {
        setLoadingDrivers(false);
      });
  };

  // If not logged in, render the login view
  if (!token || !user) {
    return (
      <div className="login-page-container">
        <Login onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  // Render correct content panel depending on view state
  const renderContent = () => {
    const isAdmin = user.role === 'Admin';
    
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="view-container">
            <DashboardAnalytics 
              user={user} 
              drivers={drivers} 
              leaves={leaves} 
              loading={loading} 
              loadingDrivers={loadingDrivers} 
            />
            <div style={{ marginTop: '2.5rem' }}>
              <Dashboard 
                leaves={leaves} 
                loading={loading} 
                error={error} 
                onApprovalChange={fetchLeaves}
                drivers={drivers}
                user={user}
                token={token}
              />
            </div>
          </div>
        );
      case 'pending':
        return (
          <div className="view-container">
            <h2 className="view-title">Pending Leave Requests</h2>
            <Dashboard 
              leaves={leaves.filter(l => l.status.toLowerCase() === 'pending')} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      case 'approved':
        return (
          <div className="view-container">
            <h2 className="view-title">Approved Leave Requests</h2>
            <Dashboard 
              leaves={leaves.filter(l => l.status.toLowerCase() === 'approved')} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      case 'rejected':
        return (
          <div className="view-container">
            <h2 className="view-title">Rejected Leave Requests</h2>
            <Dashboard 
              leaves={leaves.filter(l => l.status.toLowerCase() === 'rejected')} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      case 'cancelled':
        return (
          <div className="view-container">
            <h2 className="view-title">Cancelled Leave Requests</h2>
            <Dashboard 
              leaves={leaves.filter(l => l.status.toLowerCase() === 'cancelled')} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      case 'drivers':
        if (!isAdmin) return <div className="glass-card">Access Denied</div>;
        return (
          <div className="view-container">
            <h2 className="view-title">Driver Profile Registry</h2>
            <DriverManagement
              drivers={drivers}
              loadingDrivers={loadingDrivers}
              fetchDrivers={fetchDrivers}
              showNotification={showNotification}
              token={token}
            />
          </div>
        );
      case 'reports':
        if (!isAdmin) return <div className="glass-card">Access Denied</div>;
        return (
          <div className="view-container">
            <h2 className="view-title">Reports & Analytics</h2>
            <Reports 
              leaves={leaves}
              drivers={drivers}
              token={token}
              showNotification={showNotification}
            />
          </div>
        );
      case 'logs':
        if (!isAdmin) return <div className="glass-card">Access Denied</div>;
        return (
          <div className="view-container">
            <h2 className="view-title">Audit Trails</h2>
            <AuditLogs 
              token={token}
              showNotification={showNotification}
            />
          </div>
        );
      case 'settings':
      case 'profile':
        return (
          <div className="view-container">
            <h2 className="view-title">{isAdmin ? 'Settings' : 'My Account Profile'}</h2>
            <Profile 
              user={user}
              token={token}
              drivers={drivers}
              fetchDrivers={fetchDrivers}
              showNotification={showNotification}
            />
          </div>
        );
      case 'apply':
        return (
          <div className="view-container" style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h2 className="view-title">Apply for Leave</h2>
            <LeaveForm 
              onSubmissionSuccess={fetchLeaves} 
              showNotification={showNotification}
              drivers={drivers}
              loadingDrivers={loadingDrivers}
              leaves={leaves}
              user={user}
              token={token}
            />
          </div>
        );
      case 'my-requests':
        return (
          <div className="view-container">
            <h2 className="view-title">My Leave Log</h2>
            <Dashboard 
              leaves={leaves} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      case 'history':
        return (
          <div className="view-container">
            <h2 className="view-title">My Leave History</h2>
            <Dashboard 
              leaves={leaves.filter(l => l.status.toLowerCase() !== 'pending')} 
              loading={loading} 
              error={error} 
              onApprovalChange={fetchLeaves}
              drivers={drivers}
              user={user}
              token={token}
            />
          </div>
        );
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="portal-layout">
      {/* Toast Notification */}
      {notification && (
        <div className={`notification ${notification.type}`}>
          <span style={{ display: 'inline-flex', alignItems: 'center', opacity: 0.9 }}>
            {notification.type === 'success' ? (
              <CheckIcon style={{ width: '18px', height: '18px' }} />
            ) : (
              <AlertIcon style={{ width: '18px', height: '18px' }} />
            )}
          </span>
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main Grid Portal */}
      <Sidebar 
        user={user} 
        currentView={currentView} 
        onViewChange={setCurrentView} 
        onLogout={handleLogout} 
      />

      <main className="portal-content">
        <header className="portal-header">
          <div className="header-left-title">
            <span className="badge-review-premium">Enterprise Edition</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
              aria-label="Toggle Theme"
            >
              {theme === 'light' ? <MoonIcon style={{ width: '18px', height: '18px' }} /> : <SunIcon style={{ width: '18px', height: '18px' }} />}
            </button>
            <div className="header-right-user">
              <span>Logged in as: <strong>{user.driver_name || user.username}</strong> ({user.role})</span>
            </div>
          </div>
        </header>

        <div className="portal-body">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
