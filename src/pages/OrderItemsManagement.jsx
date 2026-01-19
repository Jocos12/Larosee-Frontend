import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css'; 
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
  User,
  DollarSign,
  FileText,
  AlertCircle,
  Check,
  X,
  Plus,
  TrendingUp,
  BarChart3,
  Tag,
  Image as ImageIcon,
  Hash
} from 'lucide-react';

// API Service avec gestion d'authentification
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = getAuthToken();
    
    if (!token) {
      console.error('❌ No authentication token found');
      throw new Error('Authentication required - Please login');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    console.log('📤 Making request to:', url);
    console.log('📤 With headers:', { ...headers, Authorization: 'Bearer ***' });

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (response.status === 401) {
      console.error('❌ 401 Unauthorized - Token may be invalid or expired');
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('authToken');
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ API Error:', error);
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // Order Items endpoints
  getAllOrderItems: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items`);
    return response.json();
  },
  
  getOrderItemById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/${id}`);
    return response.json();
  },
  
  getOrderItemsByOrderId: async (orderId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/order/${orderId}`);
    return response.json();
  },
  
  getOrderItemsByProductId: async (productId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/product/${productId}`);
    return response.json();
  },
  
  getOrderItemsByUserId: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/user/${userId}`);
    return response.json();
  },
  
  createOrderItem: async (orderItemData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items`, {
      method: 'POST',
      body: JSON.stringify(orderItemData)
    });
    return response.json();
  },
  
  updateOrderItem: async (id, orderItemData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderItemData)
    });
    return response.json();
  },
  
  deleteOrderItem: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },
  
  getProductSalesStats: async (productId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/stats/product/${productId}`);
    return response.json();
  },
  
  getTopSellingProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/stats/top-selling`);
    return response.json();
  },

  // Helper endpoints for dropdowns
  getAllOrders: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders`);
    return response.json();
  },

  getAllProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`);
    return response.json();
  }
};

const OrderItemsManagement = () => {
  const [orderItems, setOrderItems] = useState([]);
  const [filteredOrderItems, setFilteredOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, order, product, user
  const [filterValue, setFilterValue] = useState('');
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showTopSellingModal, setShowTopSellingModal] = useState(false);
  
  const [selectedItem, setSelectedItem] = useState(null);
  const [productStats, setProductStats] = useState(null);
  const [topSellingProducts, setTopSellingProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    orderId: '',
    productId: '',
    quantity: 1,
    unitPrice: 0
  });

  const [editForm, setEditForm] = useState({
    quantity: 1,
    unitPrice: 0
  });

  const fetchOrderItems = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching order items...');
      const response = await apiService.getAllOrderItems();
      
      console.log('✅ Order items response:', response);
      
      if (response.success) {
        const itemsData = response.data || [];
        setOrderItems(itemsData);
        setFilteredOrderItems(itemsData);
      } else {
        console.error('❌ Failed to fetch order items:', response.message);
        setOrderItems([]);
        setFilteredOrderItems([]);
      }
    } catch (error) {
      console.error('❌ Error fetching order items:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setOrderItems([]);
      setFilteredOrderItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await apiService.getAllOrders();
      if (response.success) {
        const ordersData = response.data?.content || response.data || [];
        setOrders(ordersData);
      }
    } catch (error) {
      console.error('Error fetching orders:', error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await apiService.getAllProducts();
      if (response.success) {
        setProducts(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    }
  };

  const fetchTopSellingProducts = async () => {
    try {
      console.log('🔄 Fetching top selling products...');
      const response = await apiService.getTopSellingProducts();
      if (response.success) {
        console.log('✅ Top selling products loaded:', response.data);
        setTopSellingProducts(response.data || []);
        setShowTopSellingModal(true);
      }
    } catch (error) {
      console.error('❌ Error fetching top selling products:', error);
      alert('Failed to load top selling products: ' + error.message);
    }
  };

  useEffect(() => {
    fetchOrderItems();
  }, [fetchOrderItems]);

  const filterOrderItems = useCallback(() => {
    let filtered = [...orderItems];

    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.productSku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all' && filterValue) {
      if (filterType === 'order') {
        filtered = filtered.filter(item => item.orderId.toString() === filterValue);
      } else if (filterType === 'product') {
        filtered = filtered.filter(item => item.productId.toString() === filterValue);
      } else if (filterType === 'user') {
        filtered = filtered.filter(item => item.userId && item.userId.toString() === filterValue);
      }
    }

    setFilteredOrderItems(filtered);
  }, [orderItems, searchTerm, filterType, filterValue]);

  useEffect(() => {
    filterOrderItems();
  }, [filterOrderItems]);

  const handleViewDetails = (item) => {
    setSelectedItem(item);
    setShowDetailsModal(true);
  };

  const handleEdit = (item) => {
    setSelectedItem(item);
    setEditForm({
      quantity: item.quantity || 1,
      unitPrice: item.unitPrice || 0
    });
    setShowEditModal(true);
  };

  const handleUpdateOrderItem = async () => {
    try {
      const response = await apiService.updateOrderItem(selectedItem.id, editForm);
      if (response.success) {
        alert('Order item updated successfully!');
        setShowEditModal(false);
        fetchOrderItems();
      } else {
        alert(response.message || 'Failed to update order item');
      }
    } catch (error) {
      console.error('Error updating order item:', error);
      alert('Failed to update order item: ' + error.message);
    }
  };

  const handleOpenCreateModal = async () => {
    console.log('📝 Opening create order item modal...');
    setShowCreateModal(true);
    
    try {
      await Promise.all([
        fetchOrders(),
        fetchProducts()
      ]);
      console.log('✅ Modal data loaded successfully');
    } catch (error) {
      console.error('❌ Error loading modal data:', error);
    }
  };

  const handleCreateOrderItem = async () => {
    try {
      if (!createForm.orderId) {
        alert('Please select an order');
        return;
      }
      if (!createForm.productId) {
        alert('Please select a product');
        return;
      }
      if (createForm.quantity < 1) {
        alert('Quantity must be at least 1');
        return;
      }

      const response = await apiService.createOrderItem(createForm);
      if (response.success) {
        alert('Order item created successfully!');
        setShowCreateModal(false);
        fetchOrderItems();
        setCreateForm({
          orderId: '',
          productId: '',
          quantity: 1,
          unitPrice: 0
        });
      } else {
        alert(response.message || 'Failed to create order item');
      }
    } catch (error) {
      console.error('Error creating order item:', error);
      alert('Failed to create order item: ' + error.message);
    }
  };

  const handleDelete = async (itemId) => {
    if (window.confirm('Are you sure you want to delete this order item? This action cannot be undone.')) {
      try {
        const response = await apiService.deleteOrderItem(itemId);
        if (response.success) {
          alert('Order item deleted successfully!');
          fetchOrderItems();
        } else {
          alert(response.message || 'Failed to delete order item');
        }
      } catch (error) {
        console.error('Error deleting order item:', error);
        alert('Failed to delete order item: ' + error.message);
      }
    }
  };

  const handleViewProductStats = async (productId) => {
    try {
      console.log('🔄 Fetching product stats for:', productId);
      const response = await apiService.getProductSalesStats(productId);
      if (response.success) {
        console.log('✅ Product stats loaded:', response.data);
        setProductStats(response.data);
        setShowStatsModal(true);
      }
    } catch (error) {
      console.error('❌ Error fetching product stats:', error);
      alert('Failed to load product statistics: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredOrderItems);
    downloadCSV(csvContent, `order-items_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Order Number', 'Product Name', 'SKU', 'Quantity', 'Unit Price', 'Total Price', 'Created At'];
    const rows = data.map(item => [
      item.id,
      item.orderNumber || 'N/A',
      item.productName,
      item.productSku || 'N/A',
      item.quantity,
      item.unitPrice,
      item.totalPrice,
      new Date(item.createdAt).toLocaleDateString()
    ]);
    
    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const calculateTotalRevenue = () => {
    return filteredOrderItems.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  };

  const calculateTotalQuantity = () => {
    return filteredOrderItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading order items...</div>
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
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <button className="btn btn-outline" onClick={fetchTopSellingProducts}>
            <TrendingUp size={18} /> Top Selling
          </button>
          <button className="btn btn-secondary" onClick={fetchOrderItems}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add Item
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
            <h3>{filteredOrderItems.length}</h3>
            <p>Total Items</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <ShoppingBag size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{calculateTotalQuantity()}</h3>
            <p>Total Quantity</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <DollarSign size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(calculateTotalRevenue())}</h3>
            <p>Total Revenue</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <BarChart3 size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(calculateTotalRevenue() / (filteredOrderItems.length || 1))}</h3>
            <p>Average Value</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by product name, SKU, order number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterType} onChange={(e) => {
          setFilterType(e.target.value);
          setFilterValue('');
        }}>
          <option value="all">All Items</option>
          <option value="order">By Order</option>
          <option value="product">By Product</option>
          <option value="user">By User</option>
        </select>
        {filterType !== 'all' && (
          <input
            type="text"
            placeholder={`Enter ${filterType} ID...`}
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
          />
        )}
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterType('all');
          setFilterValue('');
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Order Items Table */}
      <div className="table-container">
        {filteredOrderItems.length === 0 ? (
          <div className="empty-state">
            <Package size={48} color="#cbd5e1" />
            <h3>No order items found</h3>
            <p>Items matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Order</th>
                <th>Quantity</th>
                <th>Unit Price</th>
                <th>Total Price</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrderItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>#{item.id}</strong>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      {item.productImageUrl ? (
                        <img 
                          src={item.productImageUrl} 
                          alt={item.productName}
                          style={{ 
                            width: '40px', 
                            height: '40px', 
                            borderRadius: '6px', 
                            objectFit: 'cover',
                            border: '1px solid #e2e8f0'
                          }} 
                        />
                      ) : (
                        <div style={{
                          width: '40px',
                          height: '40px',
                          borderRadius: '6px',
                          background: '#f1f5f9',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}>
                          <ImageIcon size={20} color="#94a3b8" />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: '500' }}>{item.productName}</div>
                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          SKU: {item.productSku || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.9rem' }}>
                      <strong>{item.orderNumber || 'N/A'}</strong>
                    </div>
                  </td>
                  <td>
                    <div style={{ 
                      display: 'inline-block',
                      padding: '0.25rem 0.75rem',
                      background: '#f1f5f9',
                      borderRadius: '12px',
                      fontWeight: '500'
                    }}>
                      {item.quantity}
                    </div>
                  </td>
                  <td>
                    <strong>{formatCurrency(item.unitPrice)}</strong>
                  </td>
                  <td>
                    <strong style={{ color: '#059669' }}>
                      {formatCurrency(item.totalPrice)}
                    </strong>
                  </td>
                  <td className="date">{formatDate(item.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" onClick={() => handleViewDetails(item)} title="View Details">
                        <Eye size={16} />
                      </button>
                      <button className="btn-icon" onClick={() => handleEdit(item)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button 
                        className="btn-icon" 
                        onClick={() => handleViewProductStats(item.productId)} 
                        title="Product Stats"
                      >
                        <BarChart3 size={16} />
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(item.id)} title="Delete">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE ORDER ITEM MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Add Order Item</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select Order *</label>
                <select 
                  value={createForm.orderId} 
                  onChange={(e) => setCreateForm({...createForm, orderId: e.target.value})}
                  required
                >
                  <option value="">-- Select an order --</option>
                  {orders.map(order => (
                    <option key={order.id} value={order.id}>
                      {order.orderNumber} - {order.customerName} ({formatCurrency(order.totalAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Select Product *</label>
                <select 
                  value={createForm.productId} 
                  onChange={(e) => {
                    const productId = e.target.value;
                    const selectedProduct = products.find(p => p.id.toString() === productId);
                    setCreateForm({
                      ...createForm, 
                      productId: productId,
                      unitPrice: selectedProduct ? selectedProduct.price : 0
                    });
                  }}
                  required
                >
                  <option value="">-- Select a product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatCurrency(product.price)} (Stock: {product.stockQuantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.quantity}
                    onChange={(e) => setCreateForm({...createForm, quantity: parseInt(e.target.value) || 1})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit Price *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={createForm.unitPrice}
                    onChange={(e) => setCreateForm({...createForm, unitPrice: parseFloat(e.target.value) || 0})}
                    required
                  />
                </div>
              </div>

              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginTop: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Quantity:</span>
                  <strong>{createForm.quantity}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Unit Price:</span>
                  <strong>{formatCurrency(createForm.unitPrice)}</strong>
                </div>
                <hr style={{ margin: '0.75rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>Total:</strong>
                  <strong style={{ color: '#059669', fontSize: '1.1rem' }}>
                    {formatCurrency(createForm.quantity * createForm.unitPrice)}
                  </strong>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateOrderItem}>
                <Check size={18} /> Add Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedItem && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Item Details - #{selectedItem.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Package size={18} /> Product Information</h3>
                  {selectedItem.productImageUrl && (
                    <div style={{ marginBottom: '1rem' }}>
                      <img 
                        src={selectedItem.productImageUrl} 
                        alt={selectedItem.productName}
                        style={{ 
                          width: '100%', 
                          maxWidth: '200px',
                          height: 'auto',
                          borderRadius: '8px',
                          border: '1px solid #e2e8f0'
                        }} 
                      />
                    </div>
                  )}
                  <p><strong>Name:</strong> {selectedItem.productName}</p>
                  <p><strong>SKU:</strong> {selectedItem.productSku || 'N/A'}</p>
                  <p><strong>Product ID:</strong> {selectedItem.productId}</p>
                </div>
                
                <div className="details-section">
                  <h3><FileText size={18} /> Order Information</h3>
                  <p><strong>Order Number:</strong> {selectedItem.orderNumber || 'N/A'}</p>
                  <p><strong>Order ID:</strong> {selectedItem.orderId}</p>
                  {selectedItem.userId && (
                    <p><strong>User ID:</strong> {selectedItem.userId}</p>
                  )}
                </div>

                <div className="details-section">
                  <h3><DollarSign size={18} /> Pricing Details</h3>
                  <p><strong>Quantity:</strong> {selectedItem.quantity}</p>
                  <p><strong>Unit Price:</strong> {formatCurrency(selectedItem.unitPrice)}</p>
                  <p><strong>Total Price:</strong> <span style={{ color: '#059669', fontWeight: '600', fontSize: '1.1rem' }}>{formatCurrency(selectedItem.totalPrice)}</span></p>
                </div>

                <div className="details-section">
                  <h3><Tag size={18} /> Additional Information</h3>
                  <p><strong>Item ID:</strong> #{selectedItem.id}</p>
                  <p><strong>Created At:</strong> {formatDate(selectedItem.createdAt)}</p>
                  {selectedItem.updatedAt && (
                    <p><strong>Updated At:</strong> {formatDate(selectedItem.updatedAt)}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setShowDetailsModal(false);
                handleEdit(selectedItem);
              }}>
                <Edit size={18} /> Edit Item
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && selectedItem && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Order Item - #{selectedItem.id}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <strong>Product:</strong> {selectedItem.productName}
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                  Order: {selectedItem.orderNumber || 'N/A'}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={editForm.quantity}
                    onChange={(e) => setEditForm({...editForm, quantity: parseInt(e.target.value) || 1})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Unit Price *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.unitPrice}
                    onChange={(e) => setEditForm({...editForm, unitPrice: parseFloat(e.target.value) || 0})}
                    required
                  />
                </div>
              </div>

              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginTop: '1rem'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Quantity:</span>
                  <strong>{editForm.quantity}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span>Unit Price:</span>
                  <strong>{formatCurrency(editForm.unitPrice)}</strong>
                </div>
                <hr style={{ margin: '0.75rem 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>New Total:</strong>
                  <strong style={{ color: '#059669', fontSize: '1.1rem' }}>
                    {formatCurrency(editForm.quantity * editForm.unitPrice)}
                  </strong>
                </div>
                <div style={{ 
                  marginTop: '0.75rem', 
                  paddingTop: '0.75rem', 
                  borderTop: '1px solid #e2e8f0',
                  fontSize: '0.85rem',
                  color: '#64748b'
                }}>
                  Previous Total: {formatCurrency(selectedItem.totalPrice)}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateOrderItem}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT STATS MODAL */}
      {showStatsModal && productStats && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Product Sales Statistics</h2>
              <button className="close-btn" onClick={() => setShowStatsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1.5rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <h3 style={{ marginBottom: '0.5rem' }}>{productStats.productName}</h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  SKU: {productStats.productSku || 'N/A'}
                </div>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <Package size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.totalQuantitySold || 0}</h3>
                    <p>Total Quantity Sold</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e8f5e9' }}>
                    <DollarSign size={24} color="#4caf50" />
                  </div>
                  <div className="stat-content">
                    <h3>{formatCurrency(productStats.totalRevenue || 0)}</h3>
                    <p>Total Revenue</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#f3e5f5' }}>
                    <ShoppingBag size={24} color="#9c27b0" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.totalOrders || 0}</h3>
                    <p>Total Orders</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fff3e0' }}>
                    <BarChart3 size={24} color="#ff9800" />
                  </div>
                  <div className="stat-content">
                    <h3>{formatCurrency(productStats.averageOrderValue || 0)}</h3>
                    <p>Avg Order Value</p>
                  </div>
                </div>
              </div>

              {productStats.firstOrderDate && (
                <div style={{ 
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: '#f1f5f9',
                  borderRadius: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>First Order:</span>
                    <strong>{formatDate(productStats.firstOrderDate)}</strong>
                  </div>
                  {productStats.lastOrderDate && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Last Order:</span>
                      <strong>{formatDate(productStats.lastOrderDate)}</strong>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowStatsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP SELLING PRODUCTS MODAL */}
      {showTopSellingModal && (
        <div className="modal-overlay" onClick={() => setShowTopSellingModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h2>Top Selling Products</h2>
              <button className="close-btn" onClick={() => setShowTopSellingModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {topSellingProducts.length === 0 ? (
                <div className="empty-state">
                  <TrendingUp size={48} color="#cbd5e1" />
                  <h3>No sales data available</h3>
                  <p>Sales statistics will appear here once orders are placed</p>
                </div>
              ) : (
                <div className="table-container">
                  <table className="orders-table">
                    <thead>
                      <tr>
                        <th style={{ width: '50px' }}>Rank</th>
                        <th>Product</th>
                        <th>Total Sold</th>
                        <th>Revenue</th>
                        <th>Orders</th>
                        <th>Avg Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topSellingProducts.map((product, index) => (
                        <tr key={product.productId}>
                          <td>
                            <div style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background: index < 3 ? '#fbbf24' : '#e2e8f0',
                              color: index < 3 ? '#fff' : '#64748b',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: '600',
                              margin: '0 auto'
                            }}>
                              {index + 1}
                            </div>
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                              {product.productImageUrl ? (
                                <img 
                                  src={product.productImageUrl} 
                                  alt={product.productName}
                                  style={{ 
                                    width: '40px', 
                                    height: '40px', 
                                    borderRadius: '6px', 
                                    objectFit: 'cover',
                                    border: '1px solid #e2e8f0'
                                  }} 
                                />
                              ) : (
                                <div style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '6px',
                                  background: '#f1f5f9',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}>
                                  <ImageIcon size={20} color="#94a3b8" />
                                </div>
                              )}
                              <div>
                                <div style={{ fontWeight: '500' }}>{product.productName}</div>
                                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                  SKU: {product.productSku || 'N/A'}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong style={{ color: '#2196f3' }}>{product.totalQuantitySold}</strong>
                          </td>
                          <td>
                            <strong style={{ color: '#059669' }}>
                              {formatCurrency(product.totalRevenue)}
                            </strong>
                          </td>
                          <td>{product.totalOrders}</td>
                          <td>{formatCurrency(product.averagePrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowTopSellingModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderItemsManagement;