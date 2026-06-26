import React from 'react';
import { ExportIcon, UsersIcon } from './Icons';
import API_BASE_URL from '../config';

export default function Reports({ leaves, drivers, token, showNotification }) {
  // 1. Leave Reason Breakdown
  const reasons = ['Personal Leave', 'Medical Leave', 'Vacation', 'Vehicle Maintenance', 'Other'];
  const reasonCounts = reasons.reduce((acc, curr) => {
    acc[curr] = leaves.filter(l => l.unavailability === curr && l.status !== 'Cancelled').length;
    return acc;
  }, {});

  const totalLeaves = Object.values(reasonCounts).reduce((a, b) => a + b, 0);

  // 2. Driver-wise leave request counts
  const driverCounts = drivers.map(d => {
    const count = leaves.filter(l => l.Drivers === d.Drivers && l.status !== 'Cancelled').length;
    return { name: d.Drivers, count };
  }).sort((a, b) => b.count - a.count);

  const handleExportLeaves = () => {
    fetch(`${API_BASE_URL}/api/driver_leave_availability/export`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized or server error');
        return res.blob();
      })
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `all_leaves_report_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showNotification('success', 'Leave records CSV exported successfully.');
      })
      .catch(err => {
        console.error(err);
        showNotification('error', 'Failed to export leave records CSV.');
      });
  };

  const handleExportDrivers = () => {
    fetch(`${API_BASE_URL}/api/staff_members/export`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error('Unauthorized or server error');
        return res.blob();
      })
      .then(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `driver_registry_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showNotification('success', 'Driver registry CSV exported successfully.');
      })
      .catch(err => {
        console.error(err);
        showNotification('error', 'Failed to export driver registry CSV.');
      });
  };

  const getReasonColor = (reason) => {
    switch (reason) {
      case 'Personal Leave': return 'var(--primary-blue)';
      case 'Medical Leave': return '#10b981';
      case 'Vacation': return '#6366f1';
      case 'Vehicle Maintenance': return '#f59e0b';
      default: return '#84cc16';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* CSV Export Area */}
      <div className="glass-card" style={{ padding: '1.5rem 2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '0.25rem' }}>Management Export Hub</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0 }}>
              Download system records directly in CSV format for offline reporting and spreadsheets
            </p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button className="btn btn-secondary btn-export-premium" onClick={handleExportLeaves}>
              <ExportIcon style={{ width: '14px', height: '14px', marginRight: '0.4rem' }} />
              Export All Leaves
            </button>
            <button className="btn btn-secondary btn-export-premium" onClick={handleExportDrivers}>
              <UsersIcon style={{ width: '14px', height: '14px', marginRight: '0.4rem' }} />
              Export Driver Registry
            </button>
          </div>
        </div>
      </div>

      {/* Visual Report Grid */}
      <div className="reports-grid">
        
        {/* Left Side: Reason Breakdown Chart */}
        <div className="glass-card">
          <h2 className="card-title">Leave Reason Distribution</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            A proportional breakdown of active and historical requests (excluding cancelled ones)
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {reasons.map((reason) => {
              const count = reasonCounts[reason] || 0;
              const percentage = totalLeaves > 0 ? Math.round((count / totalLeaves) * 100) : 0;
              const color = getReasonColor(reason);

              return (
                <div key={reason} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', fontWeight: '600' }}>
                    <span>{reason}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{count} requests ({percentage}%)</span>
                  </div>
                  <div style={{ width: '100%', height: '10px', background: '#f1f5f9', borderRadius: '5px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${percentage}%`,
                      height: '100%',
                      background: color,
                      borderRadius: '5px',
                      transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Top Drivers on Leave */}
        <div className="glass-card">
          <h2 className="card-title">Driver Absence Frequency</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
            Leaderboard ranking drivers by the total number of leave requests registered
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {driverCounts.slice(0, 5).map((dc, idx) => {
              const maxCount = driverCounts[0]?.count || 1;
              const barWidth = maxCount > 0 ? Math.round((dc.count / maxCount) * 100) : 0;

              return (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div className="profile-avatar" style={{
                    width: '36px', height: '36px', minWidth: '36px', fontSize: '0.85rem',
                    background: idx === 0 ? 'var(--primary-blue)' : '#f1f5f9',
                    color: idx === 0 ? '#ffffff' : 'var(--text-main)',
                    fontWeight: '800'
                  }}>
                    #{idx + 1}
                  </div>
                  <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', fontWeight: '600' }}>
                      <span>{dc.name}</span>
                      <span style={{ color: 'var(--text-muted)' }}>{dc.count} leaves</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{
                        width: `${barWidth}%`,
                        height: '100%',
                        background: idx === 0 ? 'var(--primary-blue)' : '#94a3b8',
                        borderRadius: '3px'
                      }}></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
