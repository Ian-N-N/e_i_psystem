import React, { useState, useEffect } from 'react';
import { Shield, Clock, DollarSign, AlertTriangle, CheckCircle2 } from 'lucide-react';
import '../../pages/Products.css';

const ShiftHistory = () => {
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchShifts();
  }, []);

  const fetchShifts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/shifts', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setShifts(data);
      }
    } catch (err) {
      console.error('Error fetching shifts:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (cents) => {
    return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(cents / 100);
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Shift Audit Log</h1>
        <p className="page-subtitle">Monitor cashier performance and register reconciliations</p>
      </div>

      <div className="glass-panel" style={{ padding: '0' }}>
        <table className="products-table">
          <thead>
            <tr>
              <th>Shift ID</th>
              <th>Cashier</th>
              <th>Period</th>
              <th>Expected Cash</th>
              <th>Actual Cash</th>
              <th>Variance</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>Loading logs...</td></tr>
            ) : shifts.length === 0 ? (
              <tr><td colSpan="7" style={{ textAlign: 'center', padding: '2rem' }}>No shift logs available.</td></tr>
            ) : (
              shifts.map(shift => {
                const variance = shift.status === 'closed' ? (shift.actual_cash - shift.expected_cash) : 0;
                return (
                  <tr key={shift.id}>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Clock size={16} /> #{shift.id}</div></td>
                    <td><div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Shield size={16} /> {shift.cashier_name || 'System'}</div></td>
                    <td>
                      <div style={{ fontSize: '0.8rem' }}>{new Date(shift.start_time).toLocaleString()}</div>
                      {shift.end_time && <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>to {new Date(shift.end_time).toLocaleString()}</div>}
                    </td>
                    <td>{formatPrice(shift.expected_cash)}</td>
                    <td>{shift.status === 'closed' ? formatPrice(shift.actual_cash) : '---'}</td>
                    <td>
                      {shift.status === 'closed' ? (
                        <span style={{ 
                          color: variance === 0 ? '#22c55e' : variance > 0 ? '#3b82f6' : '#ef4444',
                          fontWeight: 'bold'
                        }}>
                          {variance === 0 ? 'Perfect' : (variance > 0 ? '+' : '') + formatPrice(variance)}
                        </span>
                      ) : 'Active'}
                    </td>
                    <td>
                      <span className="stock-badge" style={{
                        background: shift.status === 'closed' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                        color: shift.status === 'closed' ? '#22c55e' : '#eab308'
                      }}>
                        {shift.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ShiftHistory;
