import React, { useState } from 'react';

export default function Dashboard({ leaves, loading, error, onApprovalChange }) {
  const [searchTerm, setSearchTerm] = useState('');

  // Format datetime into readable string
  const formatDateTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch (e) {
      return isoString;
    }
  };

  // Filter leaves based on search query
  const filteredLeaves = leaves.filter(l => 
    l.Drivers.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.unavailability.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Approve leave handler
  const handleApprove = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/driver_leave_availability/${id}/approve`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.success) {
        if (onApprovalChange) onApprovalChange();
      } else {
        alert(data.message || 'Failed to approve request.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error. Failed to approve request.');
    }
  };

  // Reject leave handler
  const handleReject = async (id) => {
    try {
      const res = await fetch(`http://localhost:5000/api/driver_leave_availability/${id}/reject`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.success) {
        if (onApprovalChange) onApprovalChange();
      } else {
        alert(data.message || 'Failed to reject request.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error. Failed to reject request.');
    }
  };

  return (
    <div className="glass-card">
      <div className="table-header">
        <h2 className="card-title" style={{ margin: 0 }}>Driver Leave & Availability Dashboard</h2>
        <input
          type="text"
          className="form-control search-box"
          placeholder="Search by driver or reason..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Syncing data registry with SQLite database...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <div className="empty-state-icon">⚠️</div>
          <p>Connection Error: Failed to sync logs.</p>
        </div>
      ) : filteredLeaves.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">📁</div>
          <p>{searchTerm ? 'No search results match your criteria.' : 'No driver leave records found in the system registry.'}</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Driver Name</th>
                <th>Planned Start</th>
                <th>Planned End</th>
                <th>Reason</th>
                <th>Status</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeaves.map((l) => (
                <tr key={l.id}>
                  <td className="driver-name">{l.Drivers}</td>
                  <td className="date-mono">{formatDateTime(l.planned)}</td>
                  <td className="date-mono">{formatDateTime(l.leaves)}</td>
                  <td>{l.unavailability}</td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: 'flex-start' }}>
                      <span className={`status-badge ${l.status.toLowerCase()}`}>
                        {l.status}
                      </span>
                      {l.status.toLowerCase() === 'pending' && (
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <button
                            className="btn"
                            style={{
                              padding: '0.2rem 0.4rem',
                              fontSize: '0.72rem',
                              background: '#dcfce7',
                              color: '#15803d',
                              border: '1px solid #bbf7d0',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontWeight: '700'
                            }}
                            onClick={() => handleApprove(l.id)}
                          >
                            Approve
                          </button>
                          <button
                            className="btn"
                            style={{
                              padding: '0.2rem 0.4rem',
                              fontSize: '0.72rem',
                              background: '#fee2e2',
                              color: '#b91c1c',
                              border: '1px solid #fca5a5',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontWeight: '700'
                            }}
                            onClick={() => handleReject(l.id)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    {l.admin || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
