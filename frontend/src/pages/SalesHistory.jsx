import React, { useState, useEffect } from 'react';
import { ShoppingBag, Calendar, User, DollarSign, ExternalLink, X } from 'lucide-react';
import './Products.css';

const SalesHistory = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetails, setOrderDetails] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/orders');
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      console.error('Failed to fetch orders:', err);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const viewDetails = async (order) => {
    setSelectedOrder(order);
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${order.id}`);
      const data = await res.json();
      setOrderDetails(data);
    } catch (err) {
      console.error('Failed to fetch details:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-subtitle">Track every transaction in your store</p>
        </div>
      </div>

      <div className="table-container glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Date</th>
              <th>Processed By</th>
              <th>Total Amount</th>
              <th>Type</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order.id}>
                <td className="font-medium text-primary">#{order.id.toString().padStart(5, '0')}</td>
                <td className="text-secondary">{new Date(order.created_at).toLocaleString()}</td>
                <td>
                  <div className="flex items-center gap-2">
                    <User size={14} className="text-secondary" />
                    <span>{order.processed_by || 'Unknown'}</span>
                  </div>
                </td>
                <td className="font-bold text-primary">Ksh {(order.total_amount / 100).toFixed(2)}</td>
                <td>
                  <span className={`badge ${order.order_type === 'pos' ? '' : 'low'}`}>
                    {order.order_type.toUpperCase()}
                  </span>
                </td>
                <td>
                   <span className="stock-badge" style={{
                      background: order.status === 'completed' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: order.status === 'completed' ? '#22c55e' : '#ef4444'
                   }}>
                     {order.status.toUpperCase()}
                   </span>
                </td>
                <td>
                  <button className="icon-btn" onClick={() => viewDetails(order)}>
                    <ExternalLink size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No sales records found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedOrder && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Order Details #{selectedOrder.id.toString().padStart(5, '0')}</h2>
              <button className="icon-btn" onClick={() => setSelectedOrder(null)}><X size={24} /></button>
            </div>
            
            <div className="modal-body">
              <div className="order-summary-grid">
                <div className="summary-item">
                  <label>Date</label>
                  <span>{new Date(selectedOrder.created_at).toLocaleString()}</span>
                </div>
                <div className="summary-item">
                  <label>Processed By</label>
                  <span>{selectedOrder.processed_by}</span>
                </div>
                <div className="summary-item">
                  <label>Total Amount</label>
                  <span className="font-bold text-accent">Ksh {(selectedOrder.total_amount / 100).toFixed(2)}</span>
                </div>
              </div>

              <div className="details-list">
                <h3>Items Purchased</h3>
                <div className="details-table-wrapper">
                  <table className="mini-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr><td colSpan="4">Loading details...</td></tr>
                      ) : (
                        orderDetails.map(item => (
                          <tr key={item.id}>
                            <td>{item.product_name}</td>
                            <td>{item.quantity}</td>
                            <td>Ksh {(item.unit_price / 100).toFixed(2)}</td>
                            <td>Ksh {(item.subtotal / 100).toFixed(2)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              {selectedOrder.status === 'completed' && (
                <button 
                  className="btn btn-outline" 
                  style={{ color: '#ef4444', borderColor: '#fee2e2' }}
                  onClick={async () => {
                    if(!window.confirm('Process refund for this order? Inventory will be restored.')) return;
                    try {
                      const token = localStorage.getItem('token');
                      const res = await fetch(`http://localhost:5000/api/orders/${selectedOrder.id}/refund`, {
                        method: 'POST',
                        headers: { 'Authorization': `Bearer ${token}` }
                      });
                      if (res.ok) {
                        alert('Order refunded successfully');
                        setSelectedOrder(null);
                        fetchOrders();
                      } else {
                        alert('Failed to refund order');
                      }
                    } catch (err) {
                      alert('Connection error');
                    }
                  }}
                >
                  Process Refund
                </button>
              )}
              <button className="btn btn-primary" onClick={() => setSelectedOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesHistory;
