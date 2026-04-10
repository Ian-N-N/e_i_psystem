import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, LayoutGrid, Search, Plus, Minus, X, Check, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Receipt from '../components/Receipt';
import './POS.css';

const POS = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Receipt State
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [lastItems, setLastItems] = useState([]);
  const receiptRef = useRef();

  // Shift & Customer State
  const [shift, setShift] = useState(null);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const [startingCash, setStartingCash] = useState('');
  
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [customers, setCustomers] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');

  useEffect(() => {
    fetchProducts();
    fetchCurrentShift();
    fetchCustomers();
  }, []);

  const fetchProducts = () => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Failed to fetch:', err));
  };

  const fetchCustomers = () => {
    fetch('http://localhost:5000/api/customers', { 
         headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` } 
    })
      .then(res => res.json())
      .then(data => setCustomers(Array.isArray(data) ? data : []))
      .catch(err => console.error('Failed to fetch customers:', err));
  };

  const fetchCurrentShift = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/shifts/current', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setShift(data);
        setShowShiftModal(false);
      } else if (res.status === 404) {
        setShift(null);
        setShowShiftModal(true);
      }
    } catch(err) {}
  };

  const handleStartShift = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/shifts/start', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}` 
        },
        body: JSON.stringify({ startingCash: parseFloat(startingCash) || 0 })
      });
      if (res.ok) {
        fetchCurrentShift();
      } else {
        alert('Failed to start shift');
      }
    } catch(err) {
      alert('Network error starting shift');
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock_quantity) return prev;
        return prev.map(item => 
          item.product_id === product.id 
            ? { ...item, quantity: item.quantity + 1, subtotal: (item.quantity + 1) * item.unit_price } 
            : item
        );
      }
      return [...prev, { 
        product_id: product.id, 
        name: product.name, 
        unit_price: product.retail_price, 
        quantity: 1, 
        subtotal: product.retail_price 
      }];
    });
  };

  const updateQuantity = (id, change) => {
    setCart(prev => prev.map(item => {
      if (item.product_id === id) {
        const newQ = item.quantity + change;
        if (newQ <= 0) return null;
        return { ...item, quantity: newQ, subtotal: newQ * item.unit_price };
      }
      return item;
    }).filter(Boolean));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.product_id !== id));
  };

  const cartTotal = cart.reduce((acc, item) => acc + item.subtotal, 0);

  const checkout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          total_amount: cartTotal,
          items: cart,
          user_id: user?.id,
          customer_id: selectedCustomerId || null,
          payment_method: paymentMethod
        })
      });
      
      const data = await res.json();
      
      if (res.ok) {
        setLastOrder(data.order);
        setLastItems([...cart]);
        setShowReceipt(true);
        setCart([]);
        
        // Refresh products
        const freshProducts = await (await fetch('http://localhost:5000/api/products')).json();
        setProducts(freshProducts);
      } else {
        alert('Checkout failed!');
      }
    } catch (err) {
      alert('Error during checkout.');
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="pos-layout">
      {/* Left: Product Selection */}
      <div className="pos-products-panel">
        <div className="pos-header">
          <div className="search-wrapper">
            <Search className="search-icon" size={20} />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pos-search"
            />
          </div>
        </div>
        
        <div className="products-grid">
          {filteredProducts.map(product => (
            <div 
              key={product.id} 
              className={`product-card glass-panel ${product.stock_quantity === 0 ? 'out-of-stock' : ''}`}
              onClick={() => product.stock_quantity > 0 && addToCart(product)}
            >
              <div className="product-image">
                {product.image_url ? (
                  <img src={product.image_url} alt={product.name} />
                ) : (
                  <div className="image-placeholder">{product.name.charAt(0)}</div>
                )}
              </div>
              <div className="product-info">
                <span className="product-sku">{product.sku}</span>
                <h3 className="product-name">{product.name}</h3>
                <span className={`product-stock ${product.stock_quantity < 10 ? 'low-stock' : ''}`}>
                  {product.stock_quantity} in stock
                </span>
              </div>
              <div className="product-price">
                Ksh {(product.retail_price / 100).toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right: Shopping Cart */}
      <div className="pos-cart-panel glass-panel">
        <div className="cart-header">
          <h2><ShoppingCart size={20} /> Current Order</h2>
          <span className="cart-count">{cart.length} items</span>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <LayoutGrid size={48} />
              <p>Add products to start an order</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.product_id} className="cart-item">
                <div className="cart-item-info">
                  <h4>{item.name}</h4>
                  <span className="cart-item-price">Ksh {(item.unit_price / 100).toFixed(2)}</span>
                </div>
                
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button onClick={() => updateQuantity(item.product_id, -1)}><Minus size={14} /></button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.product_id, 1)}><Plus size={14} /></button>
                  </div>
                  <div className="cart-item-subtotal">Ksh {(item.subtotal / 100).toFixed(2)}</div>
                  <button className="remove-btn" onClick={() => removeFromCart(item.product_id)}><X size={16} /></button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="cart-summary">
          <div style={{ marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <select className="input-base" value={selectedCustomerId} onChange={e => setSelectedCustomerId(e.target.value)}>
                <option value="">Guest Customer</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.first_name || 'Guest'} {c.last_name || ''} ({c.email})</option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: '0' }}>
              <select className="input-base" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                <option value="cash">Cash Payment</option>
                <option value="mpesa">M-Pesa Mobile</option>
                <option value="card">Credit Card</option>
              </select>
            </div>
          </div>
          <div className="summary-row total">
            <span>Total</span>
            <span>Ksh {(cartTotal / 100).toFixed(2)}</span>
          </div>
          <button 
            className="btn btn-primary checkout-btn" 
            disabled={cart.length === 0 || loading || !shift}
            onClick={checkout}
          >
            {loading ? 'Processing...' : (
              <>
                <Check size={20} />
                Checkout & Pay
              </>
            )}
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && (
        <div className="modal-overlay receipt-modal-overlay">
          <div className="modal-content glass-panel animate-slide-up receipt-modal">
            <div className="modal-header">
              <h2>Transaction Complete</h2>
              <button className="icon-btn" onClick={() => setShowReceipt(false)}><X size={24} /></button>
            </div>
            <div className="receipt-preview-area">
              <Receipt ref={receiptRef} order={lastOrder} items={lastItems} user={user} />
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setShowReceipt(false)}>Close</button>
              <button className="btn btn-primary" onClick={handlePrint}>
                <Printer size={18} />
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Shift Modal */}
      {showShiftModal && (
        <div className="modal-overlay receipt-modal-overlay" style={{ zIndex: 1000}}>
          <div className="modal-content glass-panel animate-slide-up" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2>Register Checkout</h2>
            </div>
            <div className="modal-body" style={{ padding: '1rem 0' }}>
              <p style={{ marginBottom: '1rem', color: 'var(--text-secondary)' }}>You must start a shift to begin processing POS transactions.</p>
              <div className="form-group">
                <label>Opening Till Balance (Cash Ksh)</label>
                <input 
                  type="number" 
                  className="input-base" 
                  value={startingCash} 
                  onChange={e => setStartingCash(e.target.value)}
                  placeholder="e.g. 5000"
                />
              </div>
            </div>
            <div className="modal-footer">
               <button className="btn btn-primary" onClick={handleStartShift}>Start Shift</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POS;
