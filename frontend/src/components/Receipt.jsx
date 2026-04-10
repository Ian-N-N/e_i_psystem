import React, { forwardRef } from 'react';
import './Receipt.css';

const Receipt = forwardRef(({ order, items, user }, ref) => {
  if (!order) return null;

  const date = new Date(order.created_at || Date.now()).toLocaleString();

  return (
    <div className="receipt-container" ref={ref}>
      <div className="receipt-header">
        <h1>DeviceDen Electronics</h1>
        <p>123 Tech Avenue, Nairobi</p>
        <p>Tel: +254 700 000 000</p>
      </div>

      <div className="receipt-divider"></div>

      <div className="receipt-info">
        <p><span>Order #:</span> <strong>{order.id?.toString().padStart(5, '0') || 'DRAFT'}</strong></p>
        <p><span>Date:</span> {date}</p>
        <p><span>Cashier:</span> {user?.username || 'System'}</p>
      </div>

      <div className="receipt-divider"></div>

      <table className="receipt-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, index) => (
            <tr key={index}>
              <td>{item.name}</td>
              <td>{item.quantity}</td>
              <td style={{ textAlign: 'right' }}>{(item.subtotal / 100).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-divider"></div>

      <div className="receipt-totals">
        <div className="total-row">
          <span>Subtotal</span>
          <span>Ksh {(order.total_amount / 100).toFixed(2)}</span>
        </div>
        <div className="total-row main-total">
          <span>TOTAL</span>
          <span>Ksh {(order.total_amount / 100).toFixed(2)}</span>
        </div>
      </div>

      <div className="receipt-footer">
        <p>Thank you for shopping with us!</p>
        <p>Items once sold are not returnable</p>
        <div className="barcode-placeholder">
           || ||| | || ||| || ||
        </div>
      </div>
    </div>
  );
});

export default Receipt;
