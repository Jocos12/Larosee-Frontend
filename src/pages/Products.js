import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
  RefreshCw,
  Package,
  ShoppingBag,
  DollarSign,
  AlertCircle,
  Check,
  X,
  Plus,
  TrendingUp,
  BarChart3,
  Tag,
  Image as ImageIcon,
  Star,
  Box,
  Beaker,
  Award,
  Layers
} from 'lucide-react';

// API Service
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('authToken');
  return token;
};

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required - Please login');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('authToken');
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // Product endpoints
  getAllProducts: async (params = {}) => {
    const queryParams = new URLSearchParams({
      page: params.page || 0,
      size: params.size || 12,
      sortBy: params.sortBy || 'createdAt',
      sortDir: params.sortDir || 'DESC'
    });
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products?${queryParams}`);
    return response.json();
  },

  getProductById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },

  getProductBySku: async (sku) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/sku/${sku}`);
    return response.json();
  },

  searchProducts: async (keyword, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/search?keyword=${keyword}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByStatus: async (status, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/status/${status}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByCategory: async (categoryId, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/category/${categoryId}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getFeaturedProducts: async (page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/featured?page=${page}&size=${size}`
    );
    return response.json();
  },

  getAvailableProducts: async (page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/available?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByPriceRange: async (minPrice, maxPrice, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByVolume: async (volume, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/volume/${volume}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByPackagingType: async (packagingType, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/packaging/${packagingType}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getTopRatedProducts: async (minRating = 4.0, page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/top-rated?minRating=${minRating}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getMostReviewedProducts: async (page = 0, size = 12) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/most-reviewed?page=${page}&size=${size}`
    );
    return response.json();
  },

  createProduct: async (productData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`, {
      method: 'POST',
      body: JSON.stringify(productData)
    });
    return response.json();
  },

  updateProduct: async (id, productData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    });
    return response.json();
  },

  updateStock: async (id, stockData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify(stockData)
    });
    return response.json();
  },

  deleteProduct: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  getLowStockAlerts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/alerts/low-stock`);
    return response.json();
  },

  getOutOfStockAlerts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/alerts/out-of-stock`);
    return response.json();
  },

  getProductStatistics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/statistics`);
    return response.json();
  },

  getMineralComposition: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/mineral-composition`);
    return response.json();
  },

  getCertification: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/certification`);
    return response.json();
  },

  getAllCategories: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories`);
    return response.json();
  }
};

const ProductsManagement = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');

  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showMineralModal, setShowMineralModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mineralComposition, setMineralComposition] = useState(null);
  const [certification, setCertification] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Form states
  const [createForm, setCreateForm] = useState({
    sku: '',
    name: '',
    description: '',
    price: 0,
    volume: 0,
    stock: 0,
    imageUrl: '',
    categoryId: '',
    status: 'active',
    brand: '',
    packagingType: '',
    bottlesPerPack: 1,
    calcium: 0,
    magnesium: 0,
    sodium: 0,
    potassium: 0,
    ph: 7.0,
    tds: 0,
    certificationNumber: '',
    laboratoryName: '',
    isFeatured: false,
    minimumOrderQuantity: 1,
    maximumOrderQuantity: 1000
  });

  const [editForm, setEditForm] = useState({});
  const [stockForm, setStockForm] = useState({ stockQuantity: 0, notes: '' });

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllProducts({ size: 100 });
      if (response.success) {
        const productsData = response.data || [];
        setProducts(productsData);
        setFilteredProducts(productsData);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await apiService.getAllCategories();
      if (response.success) {
        setCategories(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filterProducts = useCallback(() => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.brand?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all' && filterValue) {
      if (filterType === 'status') {
        filtered = filtered.filter((p) => p.status === filterValue);
      } else if (filterType === 'category') {
        filtered = filtered.filter((p) => p.categoryId?.toString() === filterValue);
      } else if (filterType === 'featured') {
        filtered = filtered.filter((p) => p.isFeatured);
      } else if (filterType === 'lowstock') {
        filtered = filtered.filter((p) => p.stock < 50);
      }
    }

    setFilteredProducts(filtered);
  }, [products, searchTerm, filterType, filterValue]);

  useEffect(() => {
    filterProducts();
  }, [filterProducts]);

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setShowDetailsModal(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setEditForm({ ...product });
    setShowEditModal(true);
  };

// In your Products.js file, update the handleUpdateProduct function:

const handleUpdateProduct = async () => {
  try {
    // ✅ Remove the 'id' field before sending to backend
    const { id, createdAt, updatedAt, averageRating, totalReviews, ...updateData } = editForm;
    
    const response = await apiService.updateProduct(selectedProduct.id, updateData);
    if (response.success) {
      alert('Product updated successfully!');
      setShowEditModal(false);
      fetchProducts();
    } else {
      alert(response.message || 'Failed to update product');
    }
  } catch (error) {
    console.error('Error updating product:', error);
    alert('Failed to update product: ' + error.message);
  }
};







  const handleOpenCreateModal = async () => {
    setShowCreateModal(true);
    await fetchCategories();
  };

  const handleCreateProduct = async () => {
    try {
      if (!createForm.sku || !createForm.name || !createForm.price) {
        alert('Please fill required fields: SKU, Name, Price');
        return;
      }

      const response = await apiService.createProduct(createForm);
      if (response.success) {
        alert('Product created successfully!');
        setShowCreateModal(false);
        fetchProducts();
        setCreateForm({
          sku: '',
          name: '',
          description: '',
          price: 0,
          volume: 0,
          stock: 0,
          imageUrl: '',
          categoryId: '',
          status: 'active',
          brand: '',
          packagingType: '',
          bottlesPerPack: 1,
          calcium: 0,
          magnesium: 0,
          sodium: 0,
          potassium: 0,
          ph: 7.0,
          tds: 0,
          certificationNumber: '',
          laboratoryName: '',
          isFeatured: false,
          minimumOrderQuantity: 1,
          maximumOrderQuantity: 1000
        });
      } else {
        alert(response.message || 'Failed to create product');
      }
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Failed to create product: ' + error.message);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await apiService.deleteProduct(productId);
        if (response.success) {
          alert('Product deleted successfully!');
          fetchProducts();
        } else {
          alert(response.message || 'Failed to delete product');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product: ' + error.message);
      }
    }
  };

  const handleUpdateStock = async () => {
    try {
      const response = await apiService.updateStock(selectedProduct.id, stockForm);
      if (response.success) {
        alert('Stock updated successfully!');
        setShowStockModal(false);
        fetchProducts();
      } else {
        alert(response.message || 'Failed to update stock');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock: ' + error.message);
    }
  };

  const handleViewMineralComposition = async (productId) => {
    try {
      const response = await apiService.getMineralComposition(productId);
      if (response.success) {
        setMineralComposition(response.data);
        setShowMineralModal(true);
      }
    } catch (error) {
      console.error('Error fetching mineral composition:', error);
      alert('Failed to load mineral composition: ' + error.message);
    }
  };

  const handleViewCertification = async (productId) => {
    try {
      const response = await apiService.getCertification(productId);
      if (response.success) {
        setCertification(response.data);
        setShowCertificationModal(true);
      }
    } catch (error) {
      console.error('Error fetching certification:', error);
      alert('Failed to load certification: ' + error.message);
    }
  };

  const handleViewStatistics = async () => {
    try {
      const response = await apiService.getProductStatistics();
      if (response.success) {
        setStatistics(response.data);
        setShowStatsModal(true);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      alert('Failed to load statistics: ' + error.message);
    }
  };

  const handleViewAlerts = async () => {
    try {
      const [lowStock, outOfStock] = await Promise.all([
        apiService.getLowStockAlerts(),
        apiService.getOutOfStockAlerts()
      ]);

      const allAlerts = [
        ...(lowStock.success ? lowStock.data.map(a => ({ ...a, type: 'low' })) : []),
        ...(outOfStock.success ? outOfStock.data.map(a => ({ ...a, type: 'out' })) : [])
      ];

      setAlerts(allAlerts);
      setShowAlertsModal(true);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      alert('Failed to load alerts: ' + error.message);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading products...</div>
      </div>
    );
  }

  return (
    <div className="orders-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleViewAlerts}>
            <AlertCircle size={18} /> Alerts
          </button>
          <button className="btn btn-outline" onClick={handleViewStatistics}>
            <BarChart3 size={18} /> Statistics
          </button>
          <button className="btn btn-secondary" onClick={fetchProducts}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Package size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.length}</h3>
            <p>Total Products</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <Check size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.isAvailable).length}</h3>
            <p>Available</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <AlertCircle size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.stock < 50).length}</h3>
            <p>Low Stock</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <TrendingUp size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.isFeatured).length}</h3>
            <p>Featured</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by name, SKU, brand..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={filterType}
          onChange={(e) => {
            setFilterType(e.target.value);
            setFilterValue('');
          }}
        >
          <option value="all">All Products</option>
          <option value="status">By Status</option>
          <option value="category">By Category</option>
          <option value="featured">Featured Only</option>
          <option value="lowstock">Low Stock</option>
        </select>
        {filterType === 'status' && (
          <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
            <option value="">Select status...</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>
        )}
        {filterType === 'category' && (
          <input
            type="text"
            placeholder="Enter category ID..."
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
          />
        )}
        <button
          className="btn btn-outline"
          onClick={() => {
            setSearchTerm('');
            setFilterType('all');
            setFilterValue('');
          }}
        >
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {filteredProducts.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <Package size={48} color="#cbd5e1" />
            <h3>No products found</h3>
            <p>Products matching your criteria will appear here</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div
              key={product.id}
              style={{
                background: '#fff',
                borderRadius: '12px',
                overflow: 'hidden',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                transition: 'transform 0.2s'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '200px',
                  background: '#f8fafc',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative'
                }}
              >
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <ImageIcon size={60} color="#cbd5e1" />
                )}
                {product.isFeatured && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: '#fbbf24',
                      color: '#fff',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}
                  >
                    Featured
                  </div>
                )}
                {product.stock < 50 && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '10px',
                      left: '10px',
                      background: '#ef4444',
                      color: '#fff',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: '600'
                    }}
                  >
                    Low Stock
                  </div>
                )}
              </div>
              <div style={{ padding: '1.25rem' }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.name}</h3>
                <p style={{ color: '#64748b', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
                  SKU: {product.sku}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Star size={16} color="#fbbf24" fill="#fbbf24" />
                  <span style={{ fontWeight: '600' }}>{product.averageRating || 0}</span>
                  <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                    ({product.totalReviews || 0} reviews)
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '1rem'
                  }}
                >
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2196f3' }}>
                    {formatCurrency(product.price)}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Stock: {product.stock}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    className="btn-icon"
                    onClick={() => handleViewDetails(product)}
                    title="View Details"
                    style={{ flex: 1 }}
                  >
                    <Eye size={16} />
                  </button>
                  <button className="btn-icon" onClick={() => handleEdit(product)} title="Edit" style={{ flex: 1 }}>
                    <Edit size={16} />
                  </button>
                  <button
                    className="btn-icon"
                    onClick={() => {
                      setSelectedProduct(product);
                      setStockForm({ stockQuantity: product.stock, notes: '' });
                      setShowStockModal(true);
                    }}
                    title="Update Stock"
                    style={{ flex: 1 }}
                  >
                    <Package size={16} />
                  </button>
                  <button
                    className="btn-icon danger"
                    onClick={() => handleDelete(product.id)}
                    title="Delete"
                    style={{ flex: 1 }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* CREATE PRODUCT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h2>Create New Product</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>SKU *</label>
                  <input
                    type="text"
                    value={createForm.sku}
                    onChange={(e) => setCreateForm({ ...createForm, sku: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={createForm.description}
                  onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.price}
                    onChange={(e) => setCreateForm({ ...createForm, price: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Volume (L)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={createForm.volume}
                    onChange={(e) => setCreateForm({ ...createForm, volume: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    value={createForm.stock}
                    onChange={(e) => setCreateForm({ ...createForm, stock: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    type="text"
                    value={createForm.brand}
                    onChange={(e) => setCreateForm({ ...createForm, brand: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={createForm.status}
                    onChange={(e) => setCreateForm({ ...createForm, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Packaging Type</label>
                  <select
                    value={createForm.packagingType}
                    onChange={(e) => setCreateForm({ ...createForm, packagingType: e.target.value })}
                  >
                    <option value="">Select...</option>
                    <option value="bottle">Bottle</option>
                    <option value="pack">Pack</option>
                    <option value="box">Box</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Bottles Per Pack</label>
                  <input
                    type="number"
                    value={createForm.bottlesPerPack}
                    onChange={(e) => setCreateForm({ ...createForm, bottlesPerPack: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={createForm.imageUrl}
                  onChange={(e) => setCreateForm({ ...createForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
                <Beaker size={18} /> Mineral Composition (mg/L)
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Calcium</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.calcium}
                    onChange={(e) => setCreateForm({ ...createForm, calcium: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Magnesium</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.magnesium}
                    onChange={(e) => setCreateForm({ ...createForm, magnesium: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Sodium</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.sodium}
                    onChange={(e) => setCreateForm({ ...createForm, sodium: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Potassium</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.potassium}
                    onChange={(e) => setCreateForm({ ...createForm, potassium: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>pH Level</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.ph}
                    onChange={(e) => setCreateForm({ ...createForm, ph: parseFloat(e.target.value) || 7.0 })}
                  />
                </div>
                <div className="form-group">
                  <label>TDS</label>
                  <input
                    type="number"
                    step="0.01"
                    value={createForm.tds}
                    onChange={(e) => setCreateForm({ ...createForm, tds: parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', fontSize: '1rem' }}>
                <Award size={18} /> Certification
              </h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Certification Number</label>
                  <input
                    type="text"
                    value={createForm.certificationNumber}
                    onChange={(e) => setCreateForm({ ...createForm, certificationNumber: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Laboratory Name</label>
                  <input
                    type="text"
                    value={createForm.laboratoryName}
                    onChange={(e) => setCreateForm({ ...createForm, laboratoryName: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Min Order Quantity</label>
                  <input
                    type="number"
                    value={createForm.minimumOrderQuantity}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, minimumOrderQuantity: parseInt(e.target.value) || 1 })
                    }
                  />
                </div>
                <div className="form-group">
                  <label>Max Order Quantity</label>
                  <input
                    type="number"
                    value={createForm.maximumOrderQuantity}
                    onChange={(e) =>
                      setCreateForm({ ...createForm, maximumOrderQuantity: parseInt(e.target.value) || 1000 })
                    }
                  />
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={createForm.isFeatured}
                    onChange={(e) => setCreateForm({ ...createForm, isFeatured: e.target.checked })}
                  />
                  <span>Featured Product</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateProduct}>
                <Check size={18} /> Create Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {showEditModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header">
              <h2>Edit Product - {selectedProduct.name}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>SKU *</label>
                  <input
                    type="text"
                    value={editForm.sku}
                    onChange={(e) => setEditForm({ ...editForm, sku: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Name *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={editForm.description || ''}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editForm.price}
                    onChange={(e) => setEditForm({ ...editForm, price: parseFloat(e.target.value) || 0 })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Volume (L)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={editForm.volume || 0}
                    onChange={(e) => setEditForm({ ...editForm, volume: parseFloat(e.target.value) || 0 })}
                  />
                </div>
                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    value={editForm.stock}
                    onChange={(e) => setEditForm({ ...editForm, stock: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Brand</label>
                  <input
                    type="text"
                    value={editForm.brand || ''}
                    onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select
                    value={editForm.status}
                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="out-of-stock">Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  value={editForm.imageUrl || ''}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editForm.isFeatured || false}
                    onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })}
                  />
                  <span>Featured Product</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateProduct}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h2>Product Details - {selectedProduct.name}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
                <div>
                  {selectedProduct.imageUrl ? (
                    <img
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      style={{ width: '100%', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '300px',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <ImageIcon size={60} color="#cbd5e1" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{selectedProduct.name}</h3>
                  <p style={{ color: '#64748b', marginBottom: '1rem' }}>{selectedProduct.description}</p>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div>
                      <strong>SKU:</strong> {selectedProduct.sku}
                    </div>
                    <div>
                      <strong>Brand:</strong> {selectedProduct.brand || 'N/A'}
                    </div>
                    <div>
                      <strong>Price:</strong> {formatCurrency(selectedProduct.price)}
                    </div>
                    <div>
                      <strong>Volume:</strong> {selectedProduct.volume}L
                    </div>
                    <div>
                      <strong>Stock:</strong> {selectedProduct.stock}
                    </div>
                    <div>
                      <strong>Status:</strong>{' '}
                      <span
                        style={{
                          padding: '0.25rem 0.75rem',
                          borderRadius: '12px',
                          fontSize: '0.85rem',
                          background: selectedProduct.status === 'active' ? '#d1fae5' : '#fee2e2',
                          color: selectedProduct.status === 'active' ? '#059669' : '#dc2626'
                        }}
                      >
                        {selectedProduct.status}
                      </span>
                    </div>
                    <div>
                      <strong>Rating:</strong> {selectedProduct.averageRating || 0} ⭐
                    </div>
                    <div>
                      <strong>Reviews:</strong> {selectedProduct.totalReviews || 0}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        setShowDetailsModal(false);
                        handleViewMineralComposition(selectedProduct.id);
                      }}
                    >
                      <Beaker size={16} /> Mineral Info
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={() => {
                        setShowDetailsModal(false);
                        handleViewCertification(selectedProduct.id);
                      }}
                    >
                      <Award size={16} /> Certification
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowDetailsModal(false);
                  handleEdit(selectedProduct);
                }}
              >
                <Edit size={18} /> Edit Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STOCK UPDATE MODAL */}
      {showStockModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Stock - {selectedProduct.name}</h2>
              <button className="close-btn" onClick={() => setShowStockModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div
                style={{
                  padding: '1rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}
              >
                <div>Current Stock: <strong>{selectedProduct.stock}</strong></div>
              </div>

              <div className="form-group">
                <label>New Stock Quantity *</label>
                <input
                  type="number"
                  value={stockForm.stockQuantity}
                  onChange={(e) => setStockForm({ ...stockForm, stockQuantity: parseInt(e.target.value) || 0 })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="3"
                  value={stockForm.notes}
                  onChange={(e) => setStockForm({ ...stockForm, notes: e.target.value })}
                  placeholder="Reason for stock update..."
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowStockModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateStock}>
                <Check size={18} /> Update Stock
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MINERAL COMPOSITION MODAL */}
      {showMineralModal && mineralComposition && (
        <div className="modal-overlay" onClick={() => setShowMineralModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Beaker size={20} /> Mineral Composition</h2>
              <button className="close-btn" onClick={() => setShowMineralModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <h3 style={{ marginBottom: '1rem' }}>{mineralComposition.productName}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Calcium</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.calcium} mg/L</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Magnesium</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.magnesium} mg/L</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Sodium</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.sodium} mg/L</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Potassium</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.potassium} mg/L</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>pH Level</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.ph}</div>
                </div>
                <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>TDS</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '600' }}>{mineralComposition.tds} mg/L</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowMineralModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CERTIFICATION MODAL */}
      {showCertificationModal && certification && (
        <div className="modal-overlay" onClick={() => setShowCertificationModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Award size={20} /> Product Certification</h2>
              <button className="close-btn" onClick={() => setShowCertificationModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <h3 style={{ marginBottom: '1rem' }}>{certification.productName}</h3>
              <div style={{ display: 'grid', gap: '1rem' }}>
                <div>
                  <strong>Certification Number:</strong>
                  <div style={{ marginTop: '0.5rem', fontSize: '1.2rem', color: '#2196f3' }}>
                    {certification.certificationNumber || 'N/A'}
                  </div>
                </div>
                <div>
                  <strong>Laboratory Name:</strong>
                  <div style={{ marginTop: '0.5rem' }}>{certification.laboratoryName || 'N/A'}</div>
                </div>
                <div>
                  <strong>Certification Date:</strong>
                  <div style={{ marginTop: '0.5rem' }}>{formatDate(certification.certificationDate)}</div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowCertificationModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATISTICS MODAL */}
      {showStatsModal && statistics && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><BarChart3 size={20} /> Product Statistics</h2>
              <button className="close-btn" onClick={() => setShowStatsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <Package size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.totalProducts || 0}</h3>
                    <p>Total Products</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e8f5e9' }}>
                    <Check size={24} color="#4caf50" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.activeProducts || 0}</h3>
                    <p>Active Products</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fff3e0' }}>
                    <AlertCircle size={24} color="#ff9800" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.lowStockProducts || 0}</h3>
                    <p>Low Stock</p>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#ffebee' }}>
                    <X size={24} color="#f44336" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.outOfStockProducts || 0}</h3>
                    <p>Out of Stock</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowStatsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ALERTS MODAL */}
      {showAlertsModal && (
        <div className="modal-overlay" onClick={() => setShowAlertsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2><AlertCircle size={20} /> Stock Alerts</h2>
              <button className="close-btn" onClick={() => setShowAlertsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {alerts.length === 0 ? (
                <div className="empty-state">
                  <Check size={48} color="#4caf50" />
                  <h3>No stock alerts</h3>
                  <p>All products have sufficient stock</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  {alerts.map((alert, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '1rem',
                        background: alert.type === 'out' ? '#fee2e2' : '#fff3cd',
                        borderRadius: '8px',
                        borderLeft: `4px solid ${alert.type === 'out' ? '#dc2626' : '#ff9800'}`
                      }}
                    >
                      <div style={{ fontWeight: '600', marginBottom: '0.5rem' }}>
                        {alert.productName}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        SKU: {alert.sku} | Current Stock: <strong>{alert.currentStock}</strong>
                      </div>
                      {alert.type === 'low' && (
                        <div style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                          Minimum Required: {alert.minimumStock}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowAlertsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsManagement;