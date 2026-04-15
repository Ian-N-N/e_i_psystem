import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { Package, Archive, ShoppingCart, LogOut, BarChart3, User, Image, ShieldAlert, PieChart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './AdminLayout.css';

const AdminLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [activeShift, setActiveShift] = React.useState(null);

  React.useEffect(() => {
    if (user) fetchActiveShift();
  }, [user]);

  const fetchActiveShift = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/shifts/current', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setActiveShift(data);
      }
    } catch (err) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleEndShift = async () => {
    if (!activeShift) {
      alert("No active shift found to close.");
      return;
    }

    const actual = prompt(`Closing Shift #${activeShift.id}\nExpected Cash: Ksh ${(activeShift.expected_cash / 100).toFixed(2)}\n\nPlease enter total ACTUAL cash found in drawer:`, "0");
    if (actual === null) return;

    try {
      const res = await fetch(`http://localhost:5000/api/shifts/${activeShift.id}/end`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ actual_cash: parseFloat(actual) * 100 })
      });
      if (res.ok) {
        const data = await res.json();
        const variance = (data.actual_cash - data.expected_cash) / 100;
        alert(`Shift Closed!\nExpected: Ksh ${(data.expected_cash/100).toFixed(2)}\nActual: Ksh ${(data.actual_cash/100).toFixed(2)}\nVariance: Ksh ${variance.toFixed(2)}`);
        setActiveShift(null);
        navigate('/');
      }
    } catch(err) {
      alert("Error closing shift.");
    }
  };

  return (
    <div className="admin-container">
      <aside className="admin-sidebar glass-panel">
        <div className="sidebar-header">
          <h2>DevicedenPOS</h2>
        </div>
        
        <nav className="sidebar-nav">
          <NavLink to="/admin/pos" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <ShoppingCart size={20} />
            <span>Point of Sale</span>
          </NavLink>

          <NavLink to="/admin/sales" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
            <BarChart3 size={20} />
            <span>Sales History</span>
          </NavLink>

          {isAdmin() && (
            <>
              <div className="nav-label">Management</div>
              <NavLink to="/admin/products" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Package size={20} />
                <span>Products</span>
              </NavLink>
              <NavLink to="/admin/inventory" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Archive size={20} />
                <span>Inventory</span>
              </NavLink>
              <NavLink to="/admin/analytics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <PieChart size={20} />
                <span>Analytics</span>
              </NavLink>
              <NavLink to="/admin/shifts" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <ShieldAlert size={20} />
                <span>Shift History</span>
              </NavLink>
              <NavLink to="/admin/ads" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <Image size={20} />
                <span>Advertisements</span>
              </NavLink>
              <NavLink to="/admin/requests" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
                <ShieldAlert size={20} />
                <span>Client Requests</span>
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
           <button className="logout-btn" onClick={handleEndShift} style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308' }}>
             <Archive size={18} />
             <span>Close Shift</span>
           </button>
           <button className="logout-btn" onClick={handleLogout}>
             <LogOut size={18} />
             <span>Log Out</span>
           </button>
        </div>
      </aside>
      
      <main className="admin-main">
        <header className="admin-header glass-panel">
          <div className="header-search">
            <input type="text" placeholder="Search orders..." className="input-base" />
          </div>
          <div className="header-profile">
            <div className="user-info">
              <span className="user-name">{user?.username}</span>
              <span className="user-role">{user?.role}</span>
            </div>
            <div className="avatar">
              <User size={18} />
            </div>
            <button 
              className="icon-btn logout-header-btn" 
              onClick={handleLogout} 
              title="Log Out"
              style={{ marginLeft: '1rem', color: '#ef4444' }}
            >
              <LogOut size={20} />
            </button>
          </div>
        </header>
        
        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
