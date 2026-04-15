import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Lock, AlertCircle, CheckCircle, ShoppingBag, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import './Login.css';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const forced = searchParams.get('forced') === 'true';
  const queryToken = searchParams.get('token'); // for a future email link flow
  
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const token = forced ? localStorage.getItem('token') : queryToken;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }

    setMessage('');
    setError('');
    setLoading(true);

    try {
      const authToken = localStorage.getItem('token'); // Used for forced password reset
      
      const res = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}` 
        },
        body: JSON.stringify({ newPassword: formData.password })
      });

      const data = await res.json();
      if (res.ok) {
        setMessage('Password updated successfully! Redirecting...');
        // Update user state manually if needed, but easier to just redirect to store
        setTimeout(() => navigate('/'), 2000);
      } else {
        setError(data.error || 'Reset failed.');
      }
    } catch (err) {
      setError('Connection error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-overlay"></div>
      
      <div className="login-card glass-panel animate-slide-up">
        <div className="login-header">
          <div className="logo-badge">
            <ShoppingBag size={32} />
          </div>
          <h1>Create New Password</h1>
          <p>Please enter your new secure password</p>
        </div>

        {message && (
          <div className="success-banner animate-fade-in" style={{
            background: 'rgba(34, 197, 94, 0.1)',
            border: '1px solid var(--accent-success)',
            color: 'var(--accent-success)',
            padding: '0.75rem 1rem',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
            fontSize: '0.875rem'
          }}>
            <CheckCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        {error && (
          <div className="error-banner animate-fade-in">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="password">New Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                className="input-base with-toggle"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex="-1"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-wrapper">
              <Lock className="input-icon" size={20} />
              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                required
                className="input-base with-toggle"
                placeholder="••••••••"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex="-1"
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary login-btn" 
            disabled={loading || !token}
          >
            {loading ? <span className="loader-sm"></span> : 'Reset Password'}
          </button>
        </form>

        {!token && (
          <div className="error-banner" style={{ marginTop: '1rem' }}>
            <AlertCircle size={18} />
            <span>Invalid or missing reset token.</span>
          </div>
        )}

        <div className="login-footer">
          <Link to="/login" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', color: 'var(--text-secondary)'
          }}>
            <ArrowLeft size={16} />
            Back to Sign In
          </Link>
        </div>
      </div>

      <div className="login-decoration">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
    </div>
  );
};

export default ResetPassword;
