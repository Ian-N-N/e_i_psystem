import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, User, ShieldCheck, ArrowRight } from 'lucide-react';
import './Login.css';

const LoginSelection = () => {
  return (
    <div className="login-container selection-screen">
      <div className="login-overlay"></div>
      
      <div className="selection-content animate-slide-up">
        <div className="selection-header">
          <div className="logo-badge">
            <ShoppingBag size={32} />
          </div>
          <h1>Welcome to DeviceDen</h1>
          <p>Please select your login portal to continue</p>
        </div>

        <div className="selection-grid">
          {/* Customer Portal Card */}
          <Link to="/customer-login" className="selection-card glass-panel">
            <div className="role-icon customer">
              <User size={32} />
            </div>
            <div className="role-info">
              <h3>Customer Portal</h3>
              <p>Shop the latest devices, track orders, and manage your profile.</p>
            </div>
            <div className="arrow-hint">
              <ArrowRight size={20} />
            </div>
          </Link>

          {/* Staff Portal Card */}
          <Link to="/staff-login" className="selection-card glass-panel">
            <div className="role-icon staff">
              <ShieldCheck size={32} />
            </div>
            <div className="role-info">
              <h3>Staff Portal</h3>
              <p>Direct access for **Admin & Cashier** to manage POS, inventory, and analytics.</p>
            </div>
            <div className="arrow-hint">
              <ArrowRight size={20} />
            </div>
          </Link>
        </div>

        <div className="selection-footer">
          <p>Don't have an account? <Link to="/register">Register here</Link></p>
        </div>
      </div>

      <div className="login-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
    </div>
  );
};

export default LoginSelection;
