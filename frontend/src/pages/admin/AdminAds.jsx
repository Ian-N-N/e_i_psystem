import React, { useState, useEffect } from 'react';
import { Image, Plus, Trash2, Power } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../Products.css';

const AdminAds = () => {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', image_url: '', link_url: '' });

  const { user } = useAuth(); // Assume token from localStorage is used

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/advertisements/all', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setAds(data);
      } else {
        setError('Failed to fetch advertisements');
      }
    } catch (err) {
      setError('Connection Error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAd = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/advertisements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({ title: '', image_url: '', link_url: '' });
        fetchAds();
      } else {
        alert('Failed to create advertisement');
      }
    } catch (err) {
      alert('Connection error');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/advertisements/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ is_active: !currentStatus })
      });
      if (res.ok) {
        fetchAds();
      }
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const deleteAd = async (id) => {
    if (!window.confirm("Are you sure you want to delete this advertisement?")) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`http://localhost:5000/api/advertisements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchAds();
      }
    } catch (err) {
      alert('Failed to delete advertisement');
    }
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Advertisements</h1>
          <p className="page-subtitle">Manage storefront website banners</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} /> Add New Banner
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <div className="product-grid" style={{ marginTop: '2rem' }}>
        {loading ? (
          <div>Loading...</div>
        ) : ads.length === 0 ? (
          <div className="glass-panel" style={{ padding: '2rem', gridColumn: '1 / -1' }}>No advertisements found. Create one above!</div>
        ) : (
          ads.map(ad => (
            <div key={ad.id} className="product-card glass-panel" style={{ opacity: ad.is_active ? 1 : 0.6 }}>
              <div className="product-image" style={{ height: '160px' }}>
                <img src={ad.image_url} alt={ad.title} onError={(e) => e.target.src = 'https://via.placeholder.com/400x200?text=Invalid+Image+URL'} />
                {ad.is_active && ads.findIndex(a => a.is_active) === ads.indexOf(ad) && (
                  <span className="badge" style={{ background: 'var(--accent-primary)', color: 'white' }}>LIVE HERO</span>
                )}
                {!ad.is_active && <span className="badge out-of-stock">INACTIVE</span>}
              </div>
              <div className="product-info">
                <h3 className="product-name">{ad.title}</h3>
                <p className="product-desc" style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>Link: {ad.link_url || 'None'}</p>
                <div className="product-bottom" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
                  <button className="btn btn-outline btn-sm" onClick={() => toggleStatus(ad.id, ad.is_active)}>
                    <Power size={14} /> {ad.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <button className="btn btn-outline btn-sm" style={{ color: '#ef4444', borderColor: '#fee2e2' }} onClick={() => deleteAd(ad.id)}>
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay animate-fade-in">
          <div className="modal-content glass-panel animate-slide-up" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Add New Banner</h2>
            </div>
            
            <div className="modal-body" style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="form-group">
                <label>Banner Title</label>
                <input 
                  type="text" 
                  className="input-base" 
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g. Summer Sale 50% Off!"
                />
              </div>
              <div className="form-group">
                <label>Image URL (Absolute Path)</label>
                <input 
                  type="text" 
                  className="input-base" 
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="https://..."
                />
                <small style={{ color: 'var(--text-muted)', marginTop: '0.25rem', display: 'block' }}>Since we aren't supporting image uploads for ads yet, use a URL to any image hosted online.</small>
              </div>
              <div className="form-group">
                <label>Destination Link (Optional)</label>
                <input 
                  type="text" 
                  className="input-base" 
                  value={formData.link_url}
                  onChange={(e) => setFormData({...formData, link_url: e.target.value})}
                  placeholder="/products/123"
                />
              </div>
            </div>

            <div className="modal-actions" style={{ marginTop: '2rem' }}>
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button 
                className="btn btn-primary" 
                onClick={handleCreateAd}
                disabled={!formData.title || !formData.image_url}
              >
                Create Banner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminAds;
