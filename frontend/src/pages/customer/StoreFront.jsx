import React, { useState, useEffect } from 'react';
import { ShoppingCart, LogIn, Search, User, ShoppingBag, Sun, Moon } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './StoreFront.css';

const StoreFront = () => {
  const { user, logout } = useAuth();
  const [products, setProducts] = useState([]);
  const [advertisements, setAdvertisements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);

  // Get search term from the Global Header
  const { search } = useOutletContext() || { search: '' };

  const fetchProducts = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/products');
      if (res.ok) {
        const data = await res.json();
        const activeProducts = data.filter(p => p.is_active);
        setProducts(activeProducts);
      }
    } catch (err) {
      console.error('Failed to fetch products', err);
    }
  };

  const fetchAdvertisements = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/advertisements');
      if (res.ok) {
        const data = await res.json();
        setAdvertisements(data);
      }
    } catch (err) {
      console.error('Failed to fetch ads', err);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/categories');
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error('Failed to fetch categories', err);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchAdvertisements();
    fetchCategories();
  }, []);

  const formatPrice = (cents) => {
    return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(cents / 100);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory ? p.category_id === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  const displayAd = advertisements.length > 0 ? advertisements[0] : {
    title: 'Welcome to DeviceDen',
    image_url: '/ads/hero_ad.png',
    link_url: null
  };

  return (
    <div className="storefront-container" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Hero Section - Relocated and Forced Visible */}
      <div 
        className="hero-section has-ad"
        style={{ 
          backgroundImage: `url("${displayAd.image_url}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          minHeight: '280px',
          display: 'flex',
          width: '100%',
          marginTop: '0'
        }}
      >
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>{displayAd.title}</h1>
          <p>
            {advertisements.length > 0 
              ? 'Premium selection for sophisticated tech enthusiasts.' 
              : 'Premium Electronics & Accessories'}
          </p>
          {displayAd.link_url && (
            <button className="btn btn-primary" style={{ marginTop: '1.5rem' }}>View Offers</button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="store-main" style={{ padding: '2rem 3rem' }}>
        {/* Categories Bar */}

        {/* Categories Bar */}
        <div className="categories-bar">
          <button 
            className={`cat-pill ${activeCategory === null ? 'active' : ''}`}
            onClick={() => setActiveCategory(null)}
          >
            All Products
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id} 
              className={`cat-pill ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map(product => (
              <div key={product.id} className="product-card glass-panel">
                <div className="product-image">
                  {product.image_url ? (
                    <img src={`http://localhost:5000${product.image_url}`} alt={product.name} />
                  ) : (
                    <img src={`https://picsum.photos/seed/${product.id}/400/300`} alt="Dummy product" />
                  )}
                  {product.stock_quantity <= 0 && <span className="badge out-of-stock">Out of Stock</span>}
                </div>
                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-desc">{product.description}</p>
                  <div className="product-bottom">
                    <span className="product-price">{formatPrice(product.retail_price)}</span>
                    <button 
                      className="btn btn-primary btn-sm" 
                      disabled={product.stock_quantity <= 0}
                    >
                      Add
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="no-products">
              <p>No products found matching your criteria.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default StoreFront;
