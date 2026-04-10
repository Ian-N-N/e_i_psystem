import React, { useState, useEffect } from 'react';
import { Archive, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import './Products.css';

const InventoryLogs = () => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetch('http://localhost:5000/api/inventory')
      .then(res => res.json())
      .then(data => setLogs(data))
      .catch(err => console.error('Failed to fetch:', err));
  }, []);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory Logs</h1>
          <p className="page-subtitle">Track stock movements and adjustments</p>
        </div>
        <button className="btn btn-primary">
          <Archive size={18} />
          Adjust Stock
        </button>
      </div>

      <div className="table-container glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Product</th>
              <th>Type</th>
              <th>Change</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td className="text-secondary">{new Date(log.created_at).toLocaleString()}</td>
                <td className="font-medium text-primary">{log.product_name}</td>
                <td>
                  <span className={`badge ${log.change_amount > 0 ? '' : 'low'}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    {log.change_amount > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {log.change_amount > 0 ? 'IN' : 'OUT'}
                  </span>
                </td>
                <td>
                  <span className={`stock-indicator ${log.change_amount > 0 ? 'good' : 'low'}`}>
                    {log.change_amount > 0 ? '+' : ''}{log.change_amount}
                  </span>
                </td>
                <td className="text-secondary">{log.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InventoryLogs;
