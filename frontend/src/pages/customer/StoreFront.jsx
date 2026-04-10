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

  useEffect(() => {
    fetchProducts();
    fetchAdvertisements();
    fetchCategories();
  }, []);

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

  const formatPrice = (cents) => {
    return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES' }).format(cents / 100);
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory ? p.category_id === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="storefront-container" style={{ minHeight: 'auto' }}>
      {/* Main Content */}
      <main className="store-main" style={{ paddingTop: '1rem' }}>
        {/* Banner Section */}
        {advertisements.length > 0 ? (
          <div className="banner-slider">
            <div className="banner-image" style={{ backgroundImage: `url(${advertisements[0].image_url})` }}>
              <div className="banner-content">
                <h2>{advertisements[0].title}</h2>
                {advertisements[0].link_url && (
                  <button className="btn btn-primary">Shop Now</button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="hero-section glass-panel">
            <h1>Welcome to DeviceDen</h1>
            <p>Premium Electronics & Accessories</p>
          </div>
        )}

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
