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
  ShoppingCart,
  Package,
  User,
  DollarSign,
  Plus,
  X,
  Check,
  AlertCircle,
  Minus,
  Image as ImageIcon,
  Calendar,
  TrendingUp,
  BarChart3
} from 'lucide-react';

// API Service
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

  // Cart endpoints
  getAllCarts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart`);
    return response.json();
  },

  getCart: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`);
    return response.json();
  },

  createCart: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`);
    return response.json();
  },

  addToCart: async (userId, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  updateCartItem: async (userId, cartItemId, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  removeFromCart: async (userId, cartItemId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items/${cartItemId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  clearCart: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  getCartSummary: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/summary`);
    return response.json();
  },

  // Helper endpoints
  getAllUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
    return response.json();
  },

  getAllProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`);
    return response.json();
  }
};

const CartManagement = () => {
  const [carts, setCarts] = useState([]);
  const [filteredCarts, setFilteredCarts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showEditItemModal, setShowEditItemModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [showCreateCartModal, setShowCreateCartModal] = useState(false);
  
  const [selectedCart, setSelectedCart] = useState(null);
  const [selectedCartItem, setSelectedCartItem] = useState(null);
  const [cartSummary, setCartSummary] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  
  // Form states
  const [addItemForm, setAddItemForm] = useState({
    productId: '',
    quantity: 1
  });

  const [editItemForm, setEditItemForm] = useState({
    quantity: 1
  });

  const [createCartForm, setCreateCartForm] = useState({
    userId: ''
  });

  // Validation states
  const [validationErrors, setValidationErrors] = useState({
    addItem: {},
    editItem: {},
    createCart: {}
  });

  // Fetch all carts and users
  const fetchAllCarts = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching all users and carts...');
      
      // Fetch users first
      const usersData = await apiService.getAllUsers();
      console.log('✅ Users loaded:', usersData.length, 'users');
      setUsers(usersData);
      
      // Fetch all carts
      try {
        const allCarts = await apiService.getAllCarts();
        const validCarts = Array.isArray(allCarts) ? allCarts : [];
        
        // Enrich cart data with user information
        const cartsWithUserInfo = validCarts
          .filter(cart => cart && cart.id)
          .map(cart => {
            const user = usersData.find(u => u.id === cart.userId);
            return {
              ...cart,
              userName: user ? `${user.firstName} ${user.lastName}` : 'Unknown User',
              userEmail: user?.email || ''
            };
          });
        
        console.log('✅ Carts loaded:', cartsWithUserInfo.length, 'carts');
        setCarts(cartsWithUserInfo);
        setFilteredCarts(cartsWithUserInfo);
      } catch (err) {
        console.error('⚠️ Error fetching carts:', err);
        setCarts([]);
        setFilteredCarts([]);
      }
    } catch (error) {
      console.error('❌ Error fetching carts:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setCarts([]);
      setFilteredCarts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch products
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

  useEffect(() => {
    fetchAllCarts();
  }, [fetchAllCarts]);

  // Filter carts
  const filterCarts = useCallback(() => {
    let filtered = [...carts];

    if (searchTerm) {
      filtered = filtered.filter(cart =>
        cart.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cart.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cart.id?.toString().includes(searchTerm)
      );
    }

    if (selectedUserId) {
      filtered = filtered.filter(cart => cart.userId?.toString() === selectedUserId);
    }

    setFilteredCarts(filtered);
  }, [carts, searchTerm, selectedUserId]);

  useEffect(() => {
    filterCarts();
  }, [filterCarts]);

  // Validation functions
  const validateAddItemForm = () => {
    const errors = {};
    
    if (!addItemForm.productId) {
      errors.productId = 'Please select a product';
    }
    
    if (!addItemForm.quantity || addItemForm.quantity < 1) {
      errors.quantity = 'Quantity must be at least 1';
    } else if (addItemForm.quantity > 999) {
      errors.quantity = 'Quantity cannot exceed 999';
    }
    
    setValidationErrors(prev => ({ ...prev, addItem: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateEditItemForm = () => {
    const errors = {};
    
    if (!editItemForm.quantity || editItemForm.quantity < 1) {
      errors.quantity = 'Quantity must be at least 1';
    } else if (editItemForm.quantity > 999) {
      errors.quantity = 'Quantity cannot exceed 999';
    }
    
    setValidationErrors(prev => ({ ...prev, editItem: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateCreateCartForm = () => {
    const errors = {};
    
    if (!createCartForm.userId) {
      errors.userId = 'Please select a user';
    } else {
      const existingCart = carts.find(cart => 
        cart.userId?.toString() === createCartForm.userId.toString()
      );
      if (existingCart) {
        errors.userId = 'This user already has a cart';
      }
    }
    
    setValidationErrors(prev => ({ ...prev, createCart: errors }));
    return Object.keys(errors).length === 0;
  };

  // MÉTHODE: Create Cart
  const handleOpenCreateCartModal = () => {
    setCreateCartForm({ userId: '' });
    setValidationErrors(prev => ({ ...prev, createCart: {} }));
    setShowCreateCartModal(true);
  };

  const handleCreateCart = async () => {
    if (!validateCreateCartForm()) return;
    
    try {
      const response = await apiService.createCart(parseInt(createCartForm.userId));
      if (response) {
        alert('Cart created successfully!');
        setShowCreateCartModal(false);
        fetchAllCarts();
      }
    } catch (error) {
      console.error('Error creating cart:', error);
      alert('Failed to create cart: ' + error.message);
    }
  };

  // MÉTHODE: View Details
  const handleViewDetails = async (cart) => {
    try {
      console.log('🔄 Loading cart details for user:', cart.userId);
      const response = await apiService.getCart(cart.userId);
      setSelectedCart(response);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading cart details:', error);
      alert('Failed to load cart details: ' + error.message);
    }
  };

  // MÉTHODE: View Summary
  const handleViewSummary = async (cart) => {
    try {
      console.log('🔄 Loading cart summary for user:', cart.userId);
      const response = await apiService.getCartSummary(cart.userId);
      setCartSummary(response);
      setShowSummaryModal(true);
    } catch (error) {
      console.error('Error loading cart summary:', error);
      alert('Failed to load cart summary: ' + error.message);
    }
  };

  // MÉTHODE: Add Item to Cart
  const handleOpenAddItemModal = async (cart) => {
    setSelectedCart(cart);
    setAddItemForm({ productId: '', quantity: 1 });
    setValidationErrors(prev => ({ ...prev, addItem: {} }));
    setShowAddItemModal(true);
    await fetchProducts();
  };

  const handleAddToCart = async () => {
    if (!validateAddItemForm()) return;
    
    try {
      const response = await apiService.addToCart(selectedCart.userId, addItemForm);
      if (response) {
        alert('Item added to cart successfully!');
        setShowAddItemModal(false);
        fetchAllCarts();
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add item to cart: ' + error.message);
    }
  };

  // MÉTHODE: Edit Cart Item
  const handleOpenEditItemModal = (cart, item) => {
    setSelectedCart(cart);
    setSelectedCartItem(item);
    setEditItemForm({ quantity: item.quantity });
    setValidationErrors(prev => ({ ...prev, editItem: {} }));
    setShowEditItemModal(true);
  };

  const handleUpdateCartItem = async () => {
    if (!validateEditItemForm()) return;
    
    try {
      const response = await apiService.updateCartItem(
        selectedCart.userId,
        selectedCartItem.id,
        editItemForm
      );
      
      if (response) {
        alert('Cart item updated successfully!');
        setShowEditItemModal(false);
        
        if (showDetailsModal) {
          const updatedCart = await apiService.getCart(selectedCart.userId);
          setSelectedCart(updatedCart);
        }
        
        fetchAllCarts();
      }
    } catch (error) {
      console.error('Error updating cart item:', error);
      alert('Failed to update cart item: ' + error.message);
    }
  };

  // MÉTHODE: Remove from Cart
  const handleRemoveFromCart = async (cart, itemId) => {
    if (window.confirm('Are you sure you want to remove this item from the cart?')) {
      try {
        const response = await apiService.removeFromCart(cart.userId, itemId);
        if (response) {
          alert('Item removed from cart successfully!');
          
          if (showDetailsModal && selectedCart?.userId === cart.userId) {
            const updatedCart = await apiService.getCart(cart.userId);
            setSelectedCart(updatedCart);
          }
          
          fetchAllCarts();
        }
      } catch (error) {
        console.error('Error removing from cart:', error);
        alert('Failed to remove item from cart: ' + error.message);
      }
    }
  };

  // MÉTHODE: Clear Cart
  const handleClearCart = async (cart) => {
    if (window.confirm('Are you sure you want to clear this entire cart? This action cannot be undone.')) {
      try {
        const response = await apiService.clearCart(cart.userId);
        if (response) {
          alert('Cart cleared successfully!');
          setShowDetailsModal(false);
          fetchAllCarts();
        }
      } catch (error) {
        console.error('Error clearing cart:', error);
        alert('Failed to clear cart: ' + error.message);
      }
    }
  };

  // MÉTHODE: Export CSV
  const handleExport = () => {
    const csvContent = convertToCSV(filteredCarts);
    downloadCSV(csvContent, `carts_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['Cart ID', 'User Name', 'User Email', 'Total Items', 'Total Amount', 'Created At', 'Updated At'];
    const rows = data.map(cart => [
      cart.id,
      cart.userName || 'N/A',
      cart.userEmail || 'N/A',
      cart.totalItems || 0,
      cart.totalAmount || 0,
      new Date(cart.createdAt).toLocaleDateString(),
      new Date(cart.updatedAt).toLocaleDateString()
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

  // Utility Functions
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

  const calculateTotalCarts = () => filteredCarts.length;
  
  const calculateTotalItems = () => {
    return filteredCarts.reduce((sum, cart) => sum + (cart.totalItems || 0), 0);
  };

  const calculateTotalValue = () => {
    return filteredCarts.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);
  };

  const calculateAverageCartValue = () => {
    const total = calculateTotalValue();
    const count = filteredCarts.length;
    return count > 0 ? total / count : 0;
  };

  const availableUsers = users.filter(user => 
    !carts.some(cart => cart.userId?.toString() === user.id?.toString())
  );

  if (loading) {
    return (
      <div className="orders-management">
        <div className="loading-spinner">
          <div></div>
          Loading carts...
        </div>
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
          <button
            onClick={handleOpenCreateCartModal}
            className="btn btn-primary"
          >
            <Plus size={18} /> Create Cart
          </button>
          <button
            onClick={handleExport}
            className="btn btn-outline"
          >
            <Download size={18} /> Export CSV
          </button>
          <button
            onClick={fetchAllCarts}
            className="btn btn-secondary"
          >
            <RefreshCw size={18} /> Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <ShoppingCart size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{calculateTotalCarts()}</h3>
            <p>Active Carts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <Package size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{calculateTotalItems()}</h3>
            <p>Total Items</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <DollarSign size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(calculateTotalValue())}</h3>
            <p>Total Value</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <BarChart3 size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(calculateAverageCartValue())}</h3>
            <p>Avg Cart Value</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by user name, email, cart ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          value={selectedUserId} 
          onChange={(e) => setSelectedUserId(e.target.value)}
        >
          <option value="">All Users</option>
          {users.map(user => (
            <option key={user.id} value={user.id}>
              {user.firstName} {user.lastName} ({user.email})
            </option>
          ))}
        </select>
        <button 
          onClick={() => {
            setSearchTerm('');
            setSelectedUserId('');
          }}
          className="btn btn-outline"
        >
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Carts Table */}
      <div className="table-container">
        {filteredCarts.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={48} />
            <h3>No carts found</h3>
            <p>Shopping carts matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Cart ID</th>
                <th>User</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Created</th>
                <th>Last Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCarts.map((cart) => (
                <tr key={cart.id}>
                  <td>
                    <strong className="order-number">#{cart.id}</strong>
                  </td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{cart.userName}</div>
                      <div className="customer-email">{cart.userEmail}</div>
                    </div>
                  </td>
                  <td>
                    <span className="status-badge payment-pending">
                      {cart.totalItems || 0} items
                    </span>
                  </td>
                  <td>
                    <strong className="amount">{formatCurrency(cart.totalAmount)}</strong>
                  </td>
                  <td className="date">{formatDate(cart.createdAt)}</td>
                  <td className="date">{formatDate(cart.updatedAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleViewDetails(cart)}
                        className="btn-icon"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleOpenAddItemModal(cart)}
                        className="btn-icon"
                        title="Add Item"
                      >
                        <Plus size={16} />
                      </button>
                      <button
                        onClick={() => handleViewSummary(cart)}
                        className="btn-icon"
                        title="View Summary"
                      >
                        <BarChart3 size={16} />
                      </button>
                      <button
                        onClick={() => handleClearCart(cart)}
                        className="btn-icon danger"
                        title="Clear Cart"
                      >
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

      {/* CREATE CART MODAL */}
      {showCreateCartModal && (
        <div className="modal-overlay" onClick={() => setShowCreateCartModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Cart</h2>
              <button onClick={() => setShowCreateCartModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select User *</label>
                <select 
                  value={createCartForm.userId} 
                  onChange={(e) => setCreateCartForm({...createCartForm, userId: e.target.value})}
                  className={validationErrors.createCart.userId ? 'error' : ''}
                  required
                >
                  <option value="">-- Select a user --</option>
                  {availableUsers.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({user.email})
                    </option>
                  ))}
                </select>
                {validationErrors.createCart.userId && (
                  <div className="error-message">{validationErrors.createCart.userId}</div>
                )}
                <small className="form-hint">
                  {availableUsers.length === 0 
                    ? '⚠️ All users already have a cart. No users available.'
                    : `✅ ${availableUsers.length} user(s) available`
                  }
                </small>
              </div>

              {createCartForm.userId && (
                <div className="details-section">
                  <div className="details-section-header">
                    <h3>Selected User Information</h3>
                  </div>
                  <div className="details-content">
                    <p><strong>Name:</strong> {
                      (() => {
                        const selectedUser = users.find(u => u.id.toString() === createCartForm.userId);
                        return selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : 'Unknown';
                      })()
                    }</p>
                    <p><strong>Email:</strong> {
                      users.find(u => u.id.toString() === createCartForm.userId)?.email || 'N/A'
                    }</p>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowCreateCartModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateCart}
                className="btn btn-success"
                disabled={availableUsers.length === 0}
              >
                <Check size={18} /> Create Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART DETAILS MODAL */}
      {showDetailsModal && selectedCart && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cart Details - #{selectedCart.id}</h2>
              <button onClick={() => setShowDetailsModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* User Info */}
              <div className="details-section">
                <div className="details-section-header">
                  <h3>{selectedCart.userName}</h3>
                  <div className="amount">{formatCurrency(selectedCart.totalAmount)}</div>
                </div>
                <div className="details-content">
                  <p><strong>Email:</strong> {selectedCart.userEmail}</p>
                  <p><strong>Total Items:</strong> {selectedCart.totalItems || 0}</p>
                </div>
              </div>

              {/* Cart Items */}
              <div className="order-items-section">
                <h3>
                  <Package size={20} />
                  Cart Items ({selectedCart.cartItems?.length || 0})
                </h3>
                
                {!selectedCart.cartItems || selectedCart.cartItems.length === 0 ? (
                  <div className="empty-state" style={{ padding: '2rem' }}>
                    <Package size={48} />
                    <h3>Cart is empty</h3>
                    <p>No items in this cart</p>
                  </div>
                ) : (
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Total</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedCart.cartItems.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="item-info">
                              {item.productImageUrl ? (
                                <img 
                                  src={item.productImageUrl} 
                                  alt={item.productName}
                                  className="item-image"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextElementSibling.style.display = 'flex';
                                  }}
                                />
                              ) : null}
                              <div className="item-placeholder" style={{ display: item.productImageUrl ? 'none' : 'flex' }}>
                                <ImageIcon size={24} color="#94a3b8" />
                              </div>
                              <div>
                                <div className="item-name">{item.productName}</div>
                                <div className="item-sku">SKU: {item.productSku || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td>{formatCurrency(item.unitPrice)}</td>
                          <td>
                            <span className="status-badge payment-pending">
                              {item.quantity}
                            </span>
                          </td>
                          <td className="amount">{formatCurrency(item.totalPrice)}</td>
                          <td>
                            <div className="action-buttons">
                              <button 
                                onClick={() => handleOpenEditItemModal(selectedCart, item)}
                                className="btn-icon"
                                title="Edit Quantity"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleRemoveFromCart(selectedCart, item.id)}
                                className="btn-icon danger"
                                title="Remove Item"
                              >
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

              {/* Cart Summary */}
              <div className="details-section">
                <h3>
                  <ShoppingCart size={20} />
                  Cart Summary
                </h3>
                <div className="details-content">
                  <p><strong>Created:</strong> {formatDate(selectedCart.createdAt)}</p>
                  <p><strong>Last Updated:</strong> {formatDate(selectedCart.updatedAt)}</p>
                  <p><strong>Total Items:</strong> {selectedCart.totalItems || 0}</p>
                  <p><strong>Total Amount:</strong> <span className="amount">{formatCurrency(selectedCart.totalAmount)}</span></p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowDetailsModal(false)}
                className="btn btn-outline"
              >
                Close
              </button>
              <button 
                onClick={() => {
                  setShowDetailsModal(false);
                  handleOpenAddItemModal(selectedCart);
                }}
                className="btn btn-primary"
              >
                <Plus size={18} /> Add Item
              </button>
              <button 
                onClick={() => handleClearCart(selectedCart)}
                className="btn btn-danger"
              >
                <Trash2 size={18} /> Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD ITEM TO CART MODAL */}
      {showAddItemModal && selectedCart && (
        <div className="modal-overlay" onClick={() => setShowAddItemModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Item to Cart</h2>
              <button onClick={() => setShowAddItemModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning">
                <AlertCircle size={20} />
                <div>
                  <strong>Cart for:</strong> {selectedCart.userName}
                  <br />
                  <small>Current total: {formatCurrency(selectedCart.totalAmount)}</small>
                </div>
              </div>

              <div className="form-group">
                <label>Select Product *</label>
                <select 
                  value={addItemForm.productId} 
                  onChange={(e) => setAddItemForm({...addItemForm, productId: e.target.value})}
                  className={validationErrors.addItem.productId ? 'error' : ''}
                  required
                >
                  <option value="">-- Select a product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatCurrency(product.price)} (Stock: {product.stockQuantity || 0})
                    </option>
                  ))}
                </select>
                {validationErrors.addItem.productId && (
                  <div className="error-message">{validationErrors.addItem.productId}</div>
                )}
              </div>

              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={addItemForm.quantity}
                  onChange={(e) => setAddItemForm({...addItemForm, quantity: parseInt(e.target.value) || 1})}
                  className={validationErrors.addItem.quantity ? 'error' : ''}
                  required
                />
                {validationErrors.addItem.quantity && (
                  <div className="error-message">{validationErrors.addItem.quantity}</div>
                )}
                <small className="form-hint">Enter quantity between 1 and 999</small>
              </div>

              {addItemForm.productId && (
                <div className="details-section">
                  <h3>Order Summary</h3>
                  <div className="details-content">
                    <p><strong>Product:</strong> {products.find(p => p.id.toString() === addItemForm.productId)?.name}</p>
                    <p><strong>Price:</strong> {formatCurrency(products.find(p => p.id.toString() === addItemForm.productId)?.price || 0)}</p>
                    <p><strong>Quantity:</strong> {addItemForm.quantity}</p>
                    <hr />
                    <p><strong>Subtotal:</strong> <span className="amount">
                      {formatCurrency((products.find(p => p.id.toString() === addItemForm.productId)?.price || 0) * addItemForm.quantity)}
                    </span></p>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowAddItemModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddToCart}
                className="btn btn-success"
              >
                <Check size={18} /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CART ITEM MODAL */}
      {showEditItemModal && selectedCartItem && (
        <div className="modal-overlay" onClick={() => setShowEditItemModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Item Quantity</h2>
              <button onClick={() => setShowEditItemModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-section">
                <div className="item-info" style={{ alignItems: 'center', gap: '1rem' }}>
                  {selectedCartItem.productImageUrl ? (
                    <img 
                      src={selectedCartItem.productImageUrl} 
                      alt={selectedCartItem.productName}
                      className="item-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextElementSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="item-placeholder" style={{ 
                    display: selectedCartItem.productImageUrl ? 'none' : 'flex',
                    width: '60px',
                    height: '60px'
                  }}>
                    <ImageIcon size={24} color="#94a3b8" />
                  </div>
                  <div>
                    <strong>{selectedCartItem.productName}</strong>
                    <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                      {formatCurrency(selectedCartItem.unitPrice)} per item
                    </div>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  max="999"
                  value={editItemForm.quantity}
                  onChange={(e) => setEditItemForm({...editItemForm, quantity: parseInt(e.target.value) || 1})}
                  className={validationErrors.editItem.quantity ? 'error' : ''}
                  required
                />
                {validationErrors.editItem.quantity && (
                  <div className="error-message">{validationErrors.editItem.quantity}</div>
                )}
                <small className="form-hint">Enter quantity between 1 and 999</small>
              </div>

              <div className="details-section">
                <h3>Price Calculation</h3>
                <div className="details-content">
                  <p><strong>Unit Price:</strong> {formatCurrency(selectedCartItem.unitPrice)}</p>
                  <p><strong>New Quantity:</strong> {editItemForm.quantity}</p>
                  <hr />
                  <p><strong>New Total:</strong> <span className="amount">
                    {formatCurrency(selectedCartItem.unitPrice * editItemForm.quantity)}
                  </span></p>
                  <p><strong>Previous Total:</strong> {formatCurrency(selectedCartItem.totalPrice)}</p>
                  <p><strong>Difference:</strong> <span className={selectedCartItem.unitPrice * editItemForm.quantity > selectedCartItem.totalPrice ? 'amount' : 'text-red-500'}>
                    {formatCurrency((selectedCartItem.unitPrice * editItemForm.quantity) - selectedCartItem.totalPrice)}
                  </span></p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowEditItemModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateCartItem}
                className="btn btn-success"
              >
                <Check size={18} /> Update Quantity
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART SUMMARY MODAL */}
      {showSummaryModal && cartSummary && (
        <div className="modal-overlay" onClick={() => setShowSummaryModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cart Summary</h2>
              <button onClick={() => setShowSummaryModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-section">
                <h3>{carts.find(c => c.id === cartSummary.cartId)?.userName || 'User'}</h3>
                <div className="details-content">
                  <p><strong>Cart ID:</strong> #{cartSummary.cartId}</p>
                </div>
              </div>

              <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <Package size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{cartSummary.totalItems || 0}</h3>
                    <p>Total Items</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e8f5e9' }}>
                    <DollarSign size={24} color="#4caf50" />
                  </div>
                  <div className="stat-content">
                    <h3>{formatCurrency(cartSummary.totalAmount || 0)}</h3>
                    <p>Total Amount</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#f3e5f5' }}>
                    <TrendingUp size={24} color="#9c27b0" />
                  </div>
                  <div className="stat-content">
                    <h3>{cartSummary.uniqueProducts || 0}</h3>
                    <p>Unique Products</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fff3e0' }}>
                    <BarChart3 size={24} color="#ff9800" />
                  </div>
                  <div className="stat-content">
                    <h3>{formatCurrency(cartSummary.averageItemPrice || 0)}</h3>
                    <p>Avg Item Price</p>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>
                  <Calendar size={20} />
                  Cart Timeline
                </h3>
                <div className="details-content">
                  <p><strong>Cart Created:</strong> {formatDate(cartSummary.createdAt)}</p>
                  <p><strong>Last Updated:</strong> {formatDate(cartSummary.updatedAt)}</p>
                </div>
              </div>

              {cartSummary.itemsDetail && cartSummary.itemsDetail.length > 0 && (
                <div className="order-items-section">
                  <h3>
                    <Package size={20} />
                    Items Breakdown
                  </h3>
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cartSummary.itemsDetail.map((item, index) => (
                        <tr key={index}>
                          <td>{item.productName}</td>
                          <td>{item.quantity}</td>
                          <td>{formatCurrency(item.unitPrice)}</td>
                          <td className="amount">{formatCurrency(item.totalPrice)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowSummaryModal(false)}
                className="btn btn-success"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartManagement;