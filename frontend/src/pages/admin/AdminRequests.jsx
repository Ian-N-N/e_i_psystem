import React, { useState, useEffect } from 'react';
import { ShieldAlert, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../Products.css'; // Reusing general admin layout styles

const AdminRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tempPasswordModal, setTempPasswordModal] = useState({ isOpen: false, requestId: null, customerName: '', tempPass: '' });
  const { user } = useAuth(); // Assume token from localStorage is used for fetch

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/admin/password-resets', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRequests(data);
      } else {
        setError('Failed to fetch requests');
      }
    } catch (err) {
      setError('Connection Error');
    } finally {
      setLoading(false);
    }
  };

  const generateRandomPassword = () => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
    let p = '';
    for (let i = 0; i < 8; i++) p += chars[Math.floor(Math.random() * chars.length)];
    return p;
  };

  const openResolveModal = (req) => {
    setTempPasswordModal({
      isOpen: true,
      requestId: req.id,
      customerName: `${req.first_name || ''} ${req.last_name || ''}`.trim() || req.email,
      tempPass: generateRandomPassword()
    });
  };

  const handleResolve = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/admin/password-resets/${tempPasswordModal.requestId}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ temporaryPassword: tempPasswordModal.tempPass })
      });
      if (res.ok) {
        alert(`Success! Tell the customer their temporary password is: ${tempPasswordModal.tempPass}`);
        setTempPasswordModal({ isOpen: false, requestId: null, customerName: '', tempPass: '' });
        fetchRequests(); // Refresh list
      } else {
        alert('Failed to resolve request');
      }
    } catch (err) {
      alert('Connection error');
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header">
        <h1 className="page-title">Client Requests</h1>
        <p className="page-subtitle">Manage customer password resets securely</p>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="products-table-container glass-panel">
        <table className="products-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Status</th>
              <th>Requested On</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>Loading...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No pending requests.</td></tr>
            ) : (
              requests.map(req => (
                <tr key={req.id}>
                  <td>#{req.id}</td>
                  <td>{req.first_name} {req.last_name}</td>
                  <td>{req.email}</td>
                  <td>
                    <span className="stock-badge" style={{ background: 'rgba(234, 179, 8, 0.2)', color: '#ca8a04' }}>
                      <Clock size={12} style={{marginRight: '4px'}}/> Pending
                    </span>
                  </td>
                  <td>{new Date(req.created_at).toLocaleString()}</td>
                  <td>
                    <button className="btn btn-primary btn-sm" onClick={() => openResolveModal(req)}>
                      <ShieldAlert size={14} style={{marginRight: '4px'}}/> Resolve
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {tempPasswordModal.isOpen && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass-panel animate-slide-up" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>Resolve Password Reset</h2>
            </div>
            
            <div className="modal-body" style={{ marginTop: '1rem' }}>
              <p>Generate a temporary password for <strong>{tempPasswordModal.customerName}</strong>. The user will be forced to change this password exactly upon their next login.</p>
              
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Temporary Password</label>
                <input 
                  type="text" 
                  className="input-base" 
                  value={tempPasswordModal.tempPass}
                  onChange={(e) => setTempPasswordModal({...tempPasswordModal, tempPass: e.target.value})}
                />
              </div>
            </div>

            <div className="modal-actions" style={{ marginTop: '2rem' }}>
              <button 
                className="btn btn-outline"
                onClick={() => setTempPasswordModal({...tempPasswordModal, isOpen: false})}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleResolve}>
                <CheckCircle size={18} /> Confirm & Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRequests;
