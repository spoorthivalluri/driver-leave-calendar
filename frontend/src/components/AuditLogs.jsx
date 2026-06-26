import React, { useState, useEffect } from 'react';
import { LogsIcon } from './Icons';
import API_BASE_URL from '../config';

export default function AuditLogs({ token, showNotification }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('All');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/audit_logs`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (data.success) {
        setLogs(data.data);
      } else {
        showNotification('error', data.message || 'Failed to fetch audit logs.');
      }
    } catch (e) {
      console.error(e);
      showNotification('error', 'Network error fetching audit logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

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

  // Filter options
  const uniqueActions = ['All', ...new Set(logs.map(log => log.planned))];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.Drivers.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.leaves.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.planned.toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesAction = filterAction === 'All' || log.planned === filterAction;
    
    return matchesSearch && matchesAction;
  });

  return (
    <div className="glass-card">
      <div className="table-header">
        <h2 className="card-title" style={{ margin: 0 }}>System Audit Logs</h2>
        
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="form-control"
            style={{ width: '180px' }}
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
          >
            {uniqueActions.map((act, idx) => (
              <option key={idx} value={act}>{act}</option>
            ))}
          </select>
          
          <input
            type="text"
            className="form-control search-box"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading system logs from database...</p>
        </div>
      ) : filteredLogs.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ display: 'inline-flex', color: 'var(--text-light)' }}>
            <LogsIcon style={{ width: '36px', height: '36px' }} />
          </div>
          <p style={{ marginTop: '0.5rem' }}>No audit logs match the current filters.</p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="dashboard-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Subject/Driver</th>
                <th>Action</th>
                <th>Details</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id}>
                  <td className="date-mono" style={{ whiteSpace: 'nowrap' }}>
                    {formatDateTime(log.created_at)}
                  </td>
                  <td className="driver-name">{log.Drivers}</td>
                  <td style={{ fontWeight: '600' }}>{log.planned}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                    {log.leaves}
                  </td>
                  <td>
                    <span className={`status-badge ${
                      log.status.toLowerCase() === 'conflict' ? 'rejected' : 
                      log.status.toLowerCase() === 'info' ? 'approved' : 'pending'
                    }`}>
                      {log.status}
                    </span>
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
