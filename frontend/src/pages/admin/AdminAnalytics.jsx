import React, { useState, useEffect } from 'react';
import { DollarSign, ShoppingCart, TrendingUp, Download, PieChart as PieChartIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import '../Products.css';

const AdminAnalytics = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const { user } = useAuth(); // Assume token from localStorage is used

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('http://localhost:5000/api/orders', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Assuming data contains an array of order objects
        setOrders(data);
      } else {
        setError('Failed to fetch analytics data');
      }
    } catch (err) {
      setError('Connection Error');
    } finally {
      setLoading(false);
    }
  };

  const calculateMetrics = () => {
    const validOrders = orders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded');
    const totalRevenue = validOrders.reduce((sum, o) => sum + parseInt(o.total_amount), 0);
    const totalOrders = validOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    // Group by payment method
    const byMpesa = validOrders.filter(o => o.payment_method === 'mpesa').length;
    const byCash = validOrders.filter(o => o.payment_method === 'cash').length;
    const byCard = validOrders.filter(o => o.payment_method === 'card').length;

    return { totalRevenue, totalOrders, averageOrderValue, validOrders, byMpesa, byCash, byCard };
  };

  const metrics = calculateMetrics();
  
  const formatPrice = (cents) => {
    return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(cents / 100);
  };

  const salesTrendData = orders
    .filter(o => o.status === 'completed')
    .slice(0, 10)
    .reverse()
    .map(o => parseInt(o.total_amount));

  const handleDownloadReport = () => {
    // Generate a simple CSV for now
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "ID,Type,Status,Payment Method,Total (Cents),Date\n";
    
    orders.forEach((o) => {
      let row = `${o.id},${o.order_type},${o.status},${o.payment_method},${o.total_amount},${new Date(o.created_at).toISOString().split('T')[0]}`;
      csvContent += row + "\rn";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="page-container animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">Analytics Dashboard</h1>
          <p className="page-subtitle">Track your business performance and revenue</p>
        </div>
        <button className="btn btn-outline" onClick={handleDownloadReport}>
          <Download size={18} /> Export CSV Report
        </button>
      </div>

      {error && <div className="error-banner">{error}</div>}

      {loading ? (
        <div style={{ padding: '2rem', textAlign: 'center' }}>Loading metrics...</div>
      ) : (
        <>
          <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            
            <div className="stat-card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div className="stat-icon" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)', padding: '1rem', borderRadius: '50%' }}>
                <DollarSign size={28} />
              </div>
              <div className="stat-details">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Total Revenue</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{formatPrice(metrics.totalRevenue)}</h3>
              </div>
            </div>

            <div className="stat-card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div className="stat-icon" style={{ background: 'rgba(34, 197, 94, 0.1)', color: '#22c55e', padding: '1rem', borderRadius: '50%' }}>
                <ShoppingCart size={28} />
              </div>
              <div className="stat-details">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Total Orders</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{metrics.totalOrders}</h3>
              </div>
            </div>

            <div className="stat-card glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div className="stat-icon" style={{ background: 'rgba(234, 179, 8, 0.1)', color: '#eab308', padding: '1rem', borderRadius: '50%' }}>
                <TrendingUp size={28} />
              </div>
              <div className="stat-details">
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.25rem' }}>Average Order Value</p>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>{formatPrice(metrics.averageOrderValue)}</h3>
              </div>
            </div>
            
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '1.5rem' }}>
            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><PieChartIcon size={20}/> Sales Trend (Last 10)</h3>
              <div style={{ height: '100px', width: '100%', marginBottom: '1.5rem' }}>
                <svg width="100%" height="100%" viewBox="0 0 100 40" preserveAspectRatio="none">
                  <path
                    d={`M 0 40 ${salesTrendData.map((val, i) => 
                      `L ${(i / (salesTrendData.length - 1)) * 100} ${40 - (val / Math.max(...salesTrendData)) * 35}`
                    ).join(' ')} L 100 40 Z`}
                    fill="url(#trendGradient)"
                    opacity="0.3"
                  />
                  <path
                    d={`M 0 ${40 - (salesTrendData[0] / Math.max(...salesTrendData)) * 35} ${salesTrendData.map((val, i) => 
                      `L ${(i / (salesTrendData.length - 1)) * 100} ${40 - (val / Math.max(...salesTrendData)) * 35}`
                    ).join(' ')}`}
                    fill="none"
                    stroke="var(--accent-primary)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <defs>
                    <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-primary)" />
                      <stop offset="100%" stopColor="transparent" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>Payment Methods</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Cash</span>
                  <span style={{ fontWeight: 'bold' }}>{metrics.byCash}</span>
                </div>
                <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                   <div style={{ width: metrics.totalOrders ? `${(metrics.byCash/metrics.totalOrders)*100}%` : '0%', background: '#22c55e', height: '100%' }}></div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                  <span>M-Pesa</span>
                  <span style={{ fontWeight: 'bold' }}>{metrics.byMpesa}</span>
                </div>
                <div style={{ background: 'var(--bg-secondary)', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
                   <div style={{ width: metrics.totalOrders ? `${(metrics.byMpesa/metrics.totalOrders)*100}%` : '0%', background: 'var(--accent-primary)', height: '100%' }}></div>
                </div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Recent Order Performance</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="products-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Type</th>
                      <th>Status</th>
                      <th>Amount</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 8).map(o => (
                      <tr key={o.id}>
                        <td>#{o.id}</td>
                        <td>{o.order_type.toUpperCase()}</td>
                        <td>
                           <span className="stock-badge" style={{
                              background: o.status === 'completed' ? 'rgba(34, 197, 94, 0.2)' : o.status === 'refunded' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(234, 179, 8, 0.2)',
                              color: o.status === 'completed' ? '#22c55e' : o.status === 'refunded' ? '#ef4444' : '#eab308'
                           }}>
                             {o.status}
                           </span>
                        </td>
                        <td style={{ fontWeight: 'bold' }}>{formatPrice(o.total_amount)}</td>
                        <td>{new Date(o.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAnalytics;
