import React, { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, LogIn, Search, User, ShoppingBag, Sun, Moon, MapPin, Phone, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './CustomerLayout.css'; // Make sure to create this CSS file

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [isDark, setIsDark] = useState(true);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  // Apply theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
      setIsDark(false);
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.removeAttribute('data-theme');
      setIsDark(true);
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'light');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  return (
    <div className="customer-layout">
      {/* Global Header / Navigation */}
      <nav className="store-nav glass-panel" style={{ borderLeft: 'none', borderRight: 'none', borderTop: 'none', borderRadius: 0 }}>
        <Link to="/" className="nav-brand" style={{ cursor: 'pointer' }}>
          <ShoppingBag size={28} className="brand-icon" />
          <span>DeviceDen</span>
        </Link>
        
        <div className="nav-search">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search for products..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="nav-actions">
          <button onClick={toggleTheme} className="btn icon-btn" style={{ padding: '0.5rem', color: 'var(--text-secondary)' }} aria-label="Toggle Theme">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="cart-btn">
            <ShoppingCart size={24} />
            <span className="cart-badge">0</span>
          </div>
          
          {user && user.role === 'customer' ? (
            <div className="user-menu">
              <div className="user-info">
                <User size={20} />
                <span>Hi, {user.email.split('@')[0]}</span>
              </div>
              <button className="btn btn-outline" onClick={handleLogout} style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Logout</button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <LogIn size={18} />
              Login / Register
            </Link>
          )}
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="customer-main-content">
        <Outlet context={{ search }} />
      </div>

      {/* Global Footer */}
      <footer className="customer-footer">
        <div className="footer-container">
          <div className="footer-grid">
            
            {/* Brand Section */}
            <div className="footer-col">
              <div className="nav-brand" style={{ marginBottom: '1rem' }}>
                <ShoppingBag size={24} className="brand-icon" />
                <span>DeviceDen</span>
              </div>
              <p className="footer-desc">
                Your premium destination for the latest electronics, mobile accessories, and computing devices in Kenya.
              </p>
            </div>

            {/* Quick Links */}
            <div className="footer-col" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h3 className="footer-title">Quick Links</h3>
              <Link to="/">Home</Link>
              <Link to="/">Shop Products</Link>
              <Link to="/login">Customer Login</Link>
              <Link to="/staff-login" style={{ color: 'var(--text-muted)' }}>Staff Portal</Link>
            </div>

            {/* Customer Service */}
            <div className="footer-col" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <h3 className="footer-title">Customer Service</h3>
              <Link to="/">Track Order</Link>
              <Link to="/">Return Policy</Link>
              <Link to="/">FAQ & Help</Link>
            </div>

            {/* Contact Information (User Requested) */}
            <div className="footer-col">
              <h3 className="footer-title">Visit Us</h3>
              <ul className="contact-list" style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <MapPin size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0, marginTop: '2px' }} />
                  <span>Nuru Shopping Centre<br/>Opposite JKUAT Main Gate, Behind Unitas Bank<br/>Juja, Kiambu County<br/>Kenya</span>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <Phone size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span>0710125246</span>
                </li>
                <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                  <Mail size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
                  <span>support@deviceden.co.ke</span>
                </li>
              </ul>
            </div>

          </div>
          <div className="footer-bottom">
            <p>&copy; {new Date().getFullYear()} DeviceDen POS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CustomerLayout;
