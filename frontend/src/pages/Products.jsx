import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import './Products.css';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category_id: 1,
    retail_price: '',
    wholesale_price: '',
    stock_quantity: '',
    image_url: ''
  });
  const [selectedFile, setSelectedFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  const fetchProducts = () => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Failed to fetch:', err));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const openModal = (product = null) => {
    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name,
        sku: product.sku,
        category_id: product.category_id || 1,
        retail_price: (product.retail_price / 100).toFixed(2),
        wholesale_price: (product.wholesale_price / 100).toFixed(2),
        stock_quantity: product.stock_quantity,
        image_url: product.image_url || ''
      });
      setImagePreview(product.image_url);
    } else {
      setEditingId(null);
      setFormData({ name: '', sku: '', category_id: 1, retail_price: '', wholesale_price: '', stock_quantity: '', image_url: '' });
      setImagePreview(null);
    }
    setSelectedFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setSelectedFile(null);
    setImagePreview(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let finalImageUrl = formData.image_url;

    // Handle File Upload if selected
    if (selectedFile) {
      const uploadData = new FormData();
      uploadData.append('image', selectedFile);
      try {
        const uploadRes = await fetch('http://localhost:5000/api/upload', {
          method: 'POST',
          body: uploadData
        });
        
        const responseText = await uploadRes.text();
        let uploadDataJson;
        
        try {
          uploadDataJson = JSON.parse(responseText);
        } catch (e) {
          setLoading(false);
          console.error('Invalid JSON response:', responseText);
          alert('Server returned an invalid response. Please check if the backend is running and up to date.');
          return;
        }
        
        if (uploadRes.ok) {
          finalImageUrl = uploadDataJson.url;
        } else {
          setLoading(false);
          alert(`Image upload failed: ${uploadDataJson.error || 'Server error'}`);
          return; 
        }
      } catch (err) {
        setLoading(false);
        console.error('Upload failed:', err);
        alert('Network error during image upload.');
        return;
      }
    }

    const payload = {
      ...formData,
      image_url: finalImageUrl,
      retail_price: Math.round(parseFloat(formData.retail_price || 0) * 100),
      wholesale_price: Math.round(parseFloat(formData.wholesale_price || 0) * 100),
      stock_quantity: parseInt(formData.stock_quantity || 0, 10)
    };

    const url = editingId 
      ? `http://localhost:5000/api/products/${editingId}` 
      : `http://localhost:5000/api/products`;
    const method = editingId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        fetchProducts();
        closeModal();
      } else {
        alert('Failed to save product');
      }
    } catch (err) {
      console.error(err);
      alert('Error saving product');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) fetchProducts();
    } catch (err) {
      console.error(err);
      alert('Failed to delete product');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage your inventory catalog</p>
        </div>
        <button className="btn btn-primary" onClick={() => openModal()}>
          <Plus size={18} />
          Add Product
        </button>
      </div>

      <div className="table-container glass-panel">
        <table className="data-table">
          <thead>
            <tr>
              <th>Photo</th>
              <th>Name</th>
              <th>SKU</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product.id}>
                <td>
                  <div className="thumbnail">
                    {product.image_url ? <img src={product.image_url} alt={product.name} /> : <div className="no-image">No Image</div>}
                  </div>
                </td>
                <td className="font-medium text-primary">{product.name}</td>
                <td className="text-secondary">{product.sku}</td>
                <td>Ksh {(product.retail_price / 100).toFixed(2)}</td>
                <td>
                  <span className={`stock-indicator ${product.stock_quantity > 20 ? 'good' : 'low'}`}>
                    {product.stock_quantity}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="icon-btn" onClick={() => openModal(product)}><Edit2 size={16} /></button>
                    <button className="icon-btn danger" onClick={() => handleDelete(product.id)}><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
               <tr>
                 <td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No products found. Start by adding one!</td>
               </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Editor Modal */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button className="icon-btn" onClick={closeModal}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSubmit} className="modal-form product-editor-form">
              <div className="editor-layout">
                <div className="editor-fields">
                  <div className="form-group">
                    <label>Product Name</label>
                    <input required type="text" name="name" className="input-base" value={formData.name} onChange={handleInputChange} />
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>SKU</label>
                      <input required type="text" name="sku" className="input-base" value={formData.sku} onChange={handleInputChange} />
                    </div>
                    <div className="form-group">
                      <label>Stock Quantity</label>
                      <input required type="number" name="stock_quantity" className="input-base" value={formData.stock_quantity} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Retail Price (Ksh)</label>
                      <input required type="number" step="0.01" name="retail_price" className="input-base" value={formData.retail_price} onChange={handleInputChange} />
                    </div>
                    <div className="form-group">
                      <label>Wholesale Cost (Ksh)</label>
                      <input required type="number" step="0.01" name="wholesale_price" className="input-base" value={formData.wholesale_price} onChange={handleInputChange} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Image Source</label>
                    <div className="image-source-options">
                       <input 
                        type="text" 
                        name="image_url" 
                        className="input-base" 
                        placeholder="Paste image URL here" 
                        value={formData.image_url} 
                        onChange={handleInputChange} 
                      />
                      <div className="or-divider">OR</div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleFileChange} 
                        className="file-input"
                      />
                    </div>
                  </div>
                </div>

                <div className="editor-preview">
                   <label>Image Preview</label>
                   <div className="image-preview-box">
                      {imagePreview ? (
                        <img src={imagePreview} alt="Preview" />
                      ) : (
                        <div className="preview-placeholder">Preview</div>
                      )}
                   </div>
                </div>
              </div>
              
              <div className="modal-footer">
                <button type="button" className="btn" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  <Save size={18} />
                  {loading ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
