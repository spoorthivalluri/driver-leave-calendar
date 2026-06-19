import React from 'react';
import { 
  DashboardIcon, 
  ClockIcon, 
  CheckIcon, 
  CloseIcon, 
  BanIcon, 
  UsersIcon, 
  ChartIcon, 
  LogsIcon, 
  SettingsIcon, 
  UserIcon, 
  ApplyIcon, 
  LogOutIcon,
  LocationIcon
} from './Icons';

export default function Sidebar({ user, currentView, onViewChange, onLogout }) {
  const isAdmin = user && user.role === 'Admin';

  const adminMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'pending', label: 'Pending Requests', icon: <ClockIcon /> },
    { id: 'approved', label: 'Approved Requests', icon: <CheckIcon /> },
    { id: 'rejected', label: 'Rejected Requests', icon: <CloseIcon /> },
    { id: 'cancelled', label: 'Cancelled Requests', icon: <BanIcon /> },
    { id: 'drivers', label: 'Driver Management', icon: <UsersIcon /> },
    { id: 'reports', label: 'Reports & Analytics', icon: <ChartIcon /> },
    { id: 'logs', label: 'Audit Logs', icon: <LogsIcon /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon /> }
  ];

  const driverMenu = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
    { id: 'apply', label: 'Apply Leave', icon: <ApplyIcon /> },
    { id: 'my-requests', label: 'My Requests', icon: <ClockIcon /> },
    { id: 'history', label: 'Leave History', icon: <ClockIcon style={{ transform: 'scaleX(-1)' }} /> },
    { id: 'profile', label: 'My Profile', icon: <UserIcon /> }
  ];

  const menuItems = isAdmin ? adminMenu : driverMenu;

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-logo" style={{ display: 'inline-flex', color: 'var(--primary-blue)' }}><LocationIcon style={{ width: '24px', height: '24px' }} /></span>
        <div className="brand-info">
          <h3>Manivtha</h3>
          <p>Tours & Travels</p>
        </div>
      </div>

      <div className="sidebar-profile">
        <div className="profile-avatar">
          {user && user.username ? user.username.slice(0, 2).toUpperCase() : 'U'}
        </div>
        <div className="profile-details">
          <h4>{user ? user.driver_name || user.username : 'User'}</h4>
          <span className={`role-badge ${isAdmin ? 'admin' : 'driver'}`}>
            {user ? user.role : 'Guest'}
          </span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id}>
              <button
                className={`nav-link ${currentView === item.id ? 'active' : ''}`}
                onClick={() => onViewChange(item.id)}
              >
                <span className="nav-icon" style={{ display: 'inline-flex', alignItems: 'center' }}>{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button className="btn-logout" onClick={onLogout}>
          <span className="logout-icon" style={{ display: 'inline-flex', alignItems: 'center' }}><LogOutIcon /></span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
