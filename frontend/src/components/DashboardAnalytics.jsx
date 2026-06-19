import React from 'react';
import { 
  UsersIcon, 
  ClockIcon, 
  CheckIcon, 
  CloseIcon, 
  BanIcon, 
  ChartIcon
} from './Icons';

export default function DashboardAnalytics({ user, drivers, leaves, loading, loadingDrivers }) {
  const isAdmin = user && user.role === 'Admin';
  const now = new Date();

  // 1. Admin KPI Calculations
  const totalDriversCount = drivers.length;
  const activeDriversCount = drivers.filter(d => d.status === 'Active').length;
  const driversOnLeaveCount = leaves.filter(l => {
    if (l.status.toLowerCase() !== 'approved') return false;
    const start = new Date(l.planned);
    const end = new Date(l.leaves);
    return start <= now && end >= now;
  }).length;

  const pendingCount = leaves.filter(l => l.status.toLowerCase() === 'pending').length;
  const approvedCount = leaves.filter(l => l.status.toLowerCase() === 'approved').length;
  const rejectedCount = leaves.filter(l => l.status.toLowerCase() === 'rejected').length;
  const cancelledCount = leaves.filter(l => l.status.toLowerCase() === 'cancelled').length;

  const availabilityRate = activeDriversCount > 0 
    ? Math.round(((activeDriversCount - driversOnLeaveCount) / activeDriversCount) * 100) 
    : 100;

  // 2. Driver KPI Calculations
  const myLeaves = leaves.filter(l => l.Drivers === (user?.driver_name || ''));
  const myTotalApplied = myLeaves.filter(l => l.status.toLowerCase() !== 'cancelled').length;
  const myApprovedCount = myLeaves.filter(l => l.status.toLowerCase() === 'approved').length;
  const myRejectedCount = myLeaves.filter(l => l.status.toLowerCase() === 'rejected').length;
  const myPendingCount = myLeaves.filter(l => l.status.toLowerCase() === 'pending').length;

  const stats = isAdmin
    ? [
        { title: 'Total Drivers', value: loadingDrivers ? '...' : totalDriversCount, desc: 'Registered in fleet', icon: <UsersIcon />, color: '#2563eb' },
        { title: 'Active Drivers', value: loadingDrivers ? '...' : activeDriversCount, desc: 'Available for dispatch', icon: <UsersIcon style={{ stroke: '#10b981' }} />, color: '#10b981' },
        { title: 'Drivers On Leave', value: loading ? '...' : driversOnLeaveCount, desc: 'Currently out of service', icon: <ClockIcon />, color: '#f59e0b' },
        { title: 'Pending Requests', value: loading ? '...' : pendingCount, desc: 'Awaiting review', icon: <ClockIcon />, color: '#eab308' },
        { title: 'Approved Requests', value: loading ? '...' : approvedCount, desc: 'Scheduled absences', icon: <CheckIcon />, color: '#10b981' },
        { title: 'Rejected Requests', value: loading ? '...' : rejectedCount, desc: 'Declined leave logs', icon: <CloseIcon />, color: '#ef4444' },
        { title: 'Cancelled Requests', value: loading ? '...' : cancelledCount, desc: 'Cancelled by staff', icon: <BanIcon />, color: '#64748b' },
        { title: 'Driver Availability', value: loading || loadingDrivers ? '...' : `${availabilityRate}%`, desc: 'Fleet coverage rate', icon: <ChartIcon />, color: '#6366f1' }
      ]
    : [
        { title: 'Leaves Applied', value: loading ? '...' : myTotalApplied, desc: 'Total request history', icon: <ClockIcon />, color: '#2563eb' },
        { title: 'Approved Requests', value: loading ? '...' : myApprovedCount, desc: 'Scheduled out-of-office', icon: <CheckIcon />, color: '#10b981' },
        { title: 'Rejected Requests', value: loading ? '...' : myRejectedCount, desc: 'Declined leave logs', icon: <CloseIcon />, color: '#ef4444' },
        { title: 'Pending Requests', value: loading ? '...' : myPendingCount, desc: 'Awaiting dispatch review', icon: <ClockIcon />, color: '#eab308' }
      ];

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const greetingName = user?.driver_name || user?.username || 'User';
  const roleLabel = isAdmin ? 'Operations Administrator' : 'Licensed Driver Partner';

  let summaryMessage = '';
  if (isAdmin) {
    summaryMessage = `You have ${pendingCount} pending leave request${pendingCount === 1 ? '' : 's'} awaiting decision. Currently, ${driversOnLeaveCount} out of ${activeDriversCount} active drivers are unavailable, yielding a ${availabilityRate}% fleet coverage rate.`;
  } else {
    summaryMessage = `Welcome. You have ${myPendingCount} leave request${myPendingCount === 1 ? '' : 's'} under review. Your approved scheduled absences total ${myApprovedCount} logs.`;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="dashboard-hero">
        <div className="hero-content">
          <h1>{getGreeting()}, {greetingName}</h1>
          <span className={`role-badge ${isAdmin ? 'admin' : 'driver'}`} style={{ marginTop: '0.25rem', marginBottom: '0.5rem' }}>
            {roleLabel}
          </span>
          <p className="hero-summary">{summaryMessage}</p>
        </div>
      </div>

      <div className="analytics-grid">
        {stats.map((stat, idx) => (
          <div key={idx} className="analytics-card" style={{ borderLeft: `4px solid ${stat.color}` }}>
            <div className="analytics-card-content">
              <span className="analytics-card-title">{stat.title}</span>
              <span className="analytics-card-value">{stat.value}</span>
              <span className="analytics-card-subtitle">{stat.desc}</span>
            </div>
            <span className="analytics-card-icon" style={{ backgroundColor: `${stat.color}0c`, color: stat.color }}>
              {stat.icon}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
