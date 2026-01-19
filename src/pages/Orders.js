import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css'; 
import { 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  Download,
  RefreshCw,
  Package,
  ShoppingCart,
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  DollarSign,
  CreditCard,
  FileText,
  AlertCircle,
  Check,
  X,
  Plus,
  Minus
} from 'lucide-react';

// API Service avec gestion d'authentification
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  // Essayer différentes clés de stockage
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const apiService = {
  // Fonction helper pour les requêtes avec authentification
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
      // Optional: Clear invalid token and redirect to login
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

  // Order endpoints
  getAllOrders: async (params = {}) => {
    const queryParams = new URLSearchParams(params).toString();
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders?${queryParams}`);
    return response.json();
  },
  
  getOrderById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}`);
    return response.json();
  },
  
  createOrder: async (orderData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
    return response.json();
  },
  
  updateOrder: async (id, orderData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(orderData)
    });
    return response.json();
  },
  
  updateOrderStatus: async (id, status) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    return response.json();
  },
  
  confirmOrder: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/confirm`, {
      method: 'PATCH'
    });
    return response.json();
  },
  
  shipOrder: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/ship`, {
      method: 'PATCH'
    });
    return response.json();
  },
  
  deliverOrder: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/deliver`, {
      method: 'PATCH'
    });
    return response.json();
  },
  
  cancelOrder: async (id, reason) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    });
    return response.json();
  },
  
  deleteOrder: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },
  
  getOrderStatistics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/stats/overview`);
    return response.json();
  },
  
  getRevenueStats: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/stats/revenue`);
    return response.json();
  },
  
  // Order Items endpoints
  getOrderItemsByOrderId: async (orderId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/order/${orderId}`);
    return response.json();
  },
  
  getTopSellingProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/order-items/stats/top-selling`);
    return response.json();
  },

  // Products endpoints (pour le formulaire de création)
  getAllProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`);
    return response.json();
  },

  // Users endpoints (pour le formulaire de création)
  getAllUsers: async () => {
    try {
      console.log('🔄 Fetching all users...');
      const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
      const data = await response.json();
      console.log('✅ Users API Response:', data);
      return data;
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      // Fallback vers les utilisateurs actifs si erreur de permissions
      try {
        console.log('🔄 Trying /users/active endpoint...');
        const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/active`);
        const data = await response.json();
        console.log('✅ Active users fetched:', data);
        return data;
      } catch (err) {
        console.error('❌ Both endpoints failed:', err);
        throw error;
      }
    }
  }
};

const OrdersManagement = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [revenueStats, setRevenueStats] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  
  // Form states
  const [cancelReason, setCancelReason] = useState('');
  const [newStatus, setNewStatus] = useState('');
  
  const [editForm, setEditForm] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryQuartier: '',
    deliveryCountry: 'Chad',
    deliveryInstructions: '',
    notes: ''
  });

  const [createForm, setCreateForm] = useState({
    userId: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryCity: '',
    deliveryQuartier: '',
    deliveryCountry: 'Chad',
    deliveryInstructions: '',
    paymentMethod: 'cash',
    notes: '',
    orderItems: []
  });

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching orders...');
      const response = await apiService.getAllOrders({ 
        page, 
        size, 
        sortBy: 'createdAt', 
        sortDir: 'DESC' 
      });
      
      console.log('✅ Orders response:', response);
      
      if (response.success) {
        const ordersData = response.data?.content || response.data || [];
        setOrders(ordersData);
        setFilteredOrders(ordersData);
        setTotalPages(response.data?.totalPages || 1);
      } else {
        console.error('❌ Failed to fetch orders:', response.message);
        setOrders([]);
        setFilteredOrders([]);
      }
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
        // Optional: Redirect to login page
        // window.location.href = '/login';
      }
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, size]);

  const fetchStatistics = async () => {
    try {
      console.log('🔄 Fetching statistics...');
      const statsResponse = await apiService.getOrderStatistics();
      const revenueResponse = await apiService.getRevenueStats();
      const topProductsResponse = await apiService.getTopSellingProducts();
      
      if (statsResponse.success) {
        console.log('✅ Statistics loaded:', statsResponse.data);
        setStatistics(statsResponse.data);
      }
      if (revenueResponse.success) {
        console.log('✅ Revenue stats loaded:', revenueResponse.data);
        setRevenueStats(revenueResponse.data);
      }
      if (topProductsResponse.success) {
        console.log('✅ Top products loaded:', topProductsResponse.data);
        setTopProducts(topProductsResponse.data);
      }
    } catch (error) {
      console.error('❌ Error fetching statistics:', error);
      // Don't show alert for statistics errors, just log them
    }
  };

  const fetchOrderItems = async (orderId) => {
    try {
      const response = await apiService.getOrderItemsByOrderId(orderId);
      if (response.success) {
        setOrderItems(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching order items:', error);
      setOrderItems([]);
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




  const fetchUsers = async () => {
  try {
    setLoadingUsers(true);
    console.log('🔄 Starting to fetch users...');
    
    const response = await apiService.getAllUsers();
    console.log('📦 Raw response from API:', response);
    
    // Gérer différents formats de réponse
    let usersData = [];
    
    if (Array.isArray(response)) {
      usersData = response;
    } else if (response && response.success && response.data) {
      usersData = Array.isArray(response.data) ? response.data : [response.data];
    } else if (response && response.data) {
      usersData = Array.isArray(response.data) ? response.data : [response.data];
    } else if (response && typeof response === 'object') {
      usersData = [response];
    }
    
    // ✅ FILTRER UNIQUEMENT LES CUSTOMERS
    const customerUsers = usersData.filter(user => {
      if (user.roles && Array.isArray(user.roles)) {
        return user.roles.some(role => {
          const roleName = typeof role === 'string' ? role : role.name;
          return roleName === 'CUSTOMER' || roleName === 'ROLE_CUSTOMER';
        });
      }
      return false;
    });
    
    console.log(`✅ Found ${customerUsers.length} CUSTOMER users out of ${usersData.length} total users`);
    console.log('👥 Customer users list:', customerUsers);
    
    setUsers(customerUsers);
    
    if (customerUsers.length === 0) {
      console.warn('⚠️ No CUSTOMER users found in database');
      alert('⚠️ No customers found!\n\nPossible reasons:\n• No users with CUSTOMER role in database\n• You need ADMIN or MANAGER role to view users\n• Backend authentication issue');
    }
    
  } catch (error) {
    console.error('❌ Fatal error fetching users:', error);
    setUsers([]);
    
    let errorMsg = 'Unable to load customers!\n\n';
    errorMsg += 'Error: ' + error.message + '\n\n';
    errorMsg += 'Checklist:\n';
    errorMsg += '✓ Backend server is running (http://localhost:8080)\n';
    errorMsg += '✓ You are logged in with valid token\n';
    errorMsg += '✓ You have ADMIN or MANAGER role\n';
    errorMsg += '✓ CORS is enabled on backend\n\n';
    errorMsg += 'Check browser console (F12) for details';
    
    alert(errorMsg);
  } finally {
    setLoadingUsers(false);
  }
};

  useEffect(() => {
    fetchOrders();
    fetchStatistics();
  }, [fetchOrders]);

  const filterOrders = useCallback(() => {
    let filtered = [...orders];

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerPhone?.includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
    }

    if (paymentStatusFilter !== 'all') {
      filtered = filtered.filter(order => order.paymentStatus === paymentStatusFilter);
    }

    if (dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      filtered = filtered.filter(order => {
        const orderDate = new Date(order.createdAt);
        return orderDate >= start && orderDate <= end;
      });
    }

    setFilteredOrders(filtered);
  }, [orders, searchTerm, statusFilter, paymentStatusFilter, dateRange]);

  useEffect(() => {
    filterOrders();
  }, [filterOrders]);

  const handleViewDetails = async (order) => {
    setSelectedOrder(order);
    await fetchOrderItems(order.id);
    setShowDetailsModal(true);
  };

  const handleEdit = (order) => {
    setSelectedOrder(order);
    setEditForm({
      customerName: order.customerName || '',
      customerEmail: order.customerEmail || '',
      customerPhone: order.customerPhone || '',
      deliveryAddress: order.deliveryAddress || '',
      deliveryCity: order.deliveryCity || '',
      deliveryQuartier: order.deliveryQuartier || '',
      deliveryCountry: order.deliveryCountry || 'Chad',
      deliveryInstructions: order.deliveryInstructions || '',
      notes: order.notes || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateOrder = async () => {
    try {
      const response = await apiService.updateOrder(selectedOrder.id, editForm);
      if (response.success) {
        alert('Order updated successfully!');
        setShowEditModal(false);
        fetchOrders();
      } else {
        alert(response.message || 'Failed to update order');
      }
    } catch (error) {
      console.error('Error updating order:', error);
      alert('Failed to update order: ' + error.message);
    }
  };

  const handleOpenCreateModal = async () => {
    console.log('📝 Opening create order modal...');
    setShowCreateModal(true);
    
    // Charger products et users en parallèle
    try {
      await Promise.all([
        fetchProducts(),
        fetchUsers()
      ]);
      console.log('✅ Modal data loaded successfully');
    } catch (error) {
      console.error('❌ Error loading modal data:', error);
    }
  };

const handleAddItem = () => {
  setCreateForm(prev => ({
    ...prev,
    orderItems: [...prev.orderItems, { productId: '', quantity: 1 }]  // ← Changé
  }));
};

const handleRemoveItem = (index) => {
  setCreateForm(prev => ({
    ...prev,
    orderItems: prev.orderItems.filter((_, i) => i !== index)  // ← Changé
  }));
};

const handleItemChange = (index, field, value) => {
  setCreateForm(prev => ({
    ...prev,
    orderItems: prev.orderItems.map((item, i) =>   // ← Changé
      i === index ? { ...item, [field]: value } : item
    )
  }));
};

  const handleCreateOrder = async () => {
    try {
      // Validation
      if (!createForm.userId) {
        alert('Please select a user');
        return;
      }
      if (!createForm.customerName || !createForm.customerEmail || !createForm.customerPhone) {
        alert('Please fill in all customer information');
        return;
      }
      if (!createForm.deliveryAddress || !createForm.deliveryCity) {
        alert('Please fill in delivery information');
        return;
      }
if (createForm.orderItems.length === 0) {  // ← Changé
  alert('Please add at least one item');
  return;
}

      const response = await apiService.createOrder(createForm);
      if (response.success) {
        alert('Order created successfully!');
        setShowCreateModal(false);
        fetchOrders();
        // Reset form
        setCreateForm({
          userId: '',
          customerName: '',
          customerEmail: '',
          customerPhone: '',
          deliveryAddress: '',
          deliveryCity: '',
          deliveryQuartier: '',
          deliveryCountry: 'Chad',
          deliveryInstructions: '',
          paymentMethod: 'cash',
          notes: '',
          orderItems: []
        });
      } else {
        alert(response.message || 'Failed to create order');
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order: ' + error.message);
    }
  };

  const handleStatusChange = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setShowStatusModal(true);
  };

  const handleUpdateStatus = async () => {
    try {
      const response = await apiService.updateOrderStatus(selectedOrder.id, newStatus);
      if (response.success) {
        alert('Status updated successfully!');
        setShowStatusModal(false);
        fetchOrders();
      } else {
        alert(response.message || 'Failed to update status');
      }
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status: ' + error.message);
    }
  };

  const handleConfirmOrder = async (orderId) => {
    try {
      const response = await apiService.confirmOrder(orderId);
      if (response.success) {
        alert('Order confirmed!');
        fetchOrders();
      } else {
        alert(response.message || 'Failed to confirm order');
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      alert('Failed to confirm order: ' + error.message);
    }
  };

  const handleShipOrder = async (orderId) => {
    try {
      const response = await apiService.shipOrder(orderId);
      if (response.success) {
        alert('Order shipped!');
        fetchOrders();
      } else {
        alert(response.message || 'Failed to ship order');
      }
    } catch (error) {
      console.error('Error shipping order:', error);
      alert('Failed to ship order: ' + error.message);
    }
  };

  const handleDeliverOrder = async (orderId) => {
    try {
      const response = await apiService.deliverOrder(orderId);
      if (response.success) {
        alert('Order delivered!');
        fetchOrders();
      } else {
        alert(response.message || 'Failed to deliver order');
      }
    } catch (error) {
      console.error('Error delivering order:', error);
      alert('Failed to deliver order: ' + error.message);
    }
  };

  const handleCancelOrder = (order) => {
    setSelectedOrder(order);
    setCancelReason('');
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    try {
      if (!cancelReason.trim()) {
        alert('Please provide a cancellation reason');
        return;
      }

      const response = await apiService.cancelOrder(selectedOrder.id, cancelReason);
      if (response.success) {
        alert('Order cancelled!');
        setShowCancelModal(false);
        fetchOrders();
      } else {
        alert(response.message || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order: ' + error.message);
    }
  };

  const handleDelete = async (orderId) => {
    if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      try {
        const response = await apiService.deleteOrder(orderId);
        if (response.success) {
          alert('Order deleted successfully!');
          fetchOrders();
        } else {
          alert(response.message || 'Failed to delete order');
        }
      } catch (error) {
        console.error('Error deleting order:', error);
        alert('Failed to delete order: ' + error.message);
      }
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredOrders);
    downloadCSV(csvContent, `orders_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['Order Number', 'Customer', 'Email', 'Phone', 'Amount', 'Status', 'Payment Method', 'Payment Status', 'Date'];
    const rows = data.map(order => [
      order.orderNumber,
      order.customerName,
      order.customerEmail,
      order.customerPhone,
      order.totalAmount,
      order.status,
      order.paymentMethod,
      order.paymentStatus,
      new Date(order.createdAt).toLocaleDateString()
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

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      confirmed: '#2196f3',
      processing: '#9c27b0',
      shipped: '#00bcd4',
      delivered: '#4caf50',
      cancelled: '#f44336'
    };
    return colors[status] || '#757575';
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock size={18} />,
      confirmed: <CheckCircle size={18} />,
      processing: <Package size={18} />,
      shipped: <Truck size={18} />,
      delivered: <CheckCircle size={18} />,
      cancelled: <XCircle size={18} />
    };
    return icons[status] || <ShoppingCart size={18} />;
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

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading orders...</div>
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
          <button className="btn btn-secondary" onClick={fetchOrders}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> New Order
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {statistics && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e3f2fd' }}>
              <ShoppingCart size={24} color="#2196f3" />
            </div>
            <div className="stat-content">
              <h3>{statistics.totalOrders || 0}</h3>
              <p>Total Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fff3e0' }}>
              <Clock size={24} color="#ff9800" />
            </div>
            <div className="stat-content">
              <h3>{statistics.pendingOrders || 0}</h3>
              <p>Pending Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e8f5e9' }}>
              <CheckCircle size={24} color="#4caf50" />
            </div>
            <div className="stat-content">
              <h3>{statistics.deliveredOrders || 0}</h3>
              <p>Delivered Orders</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#f3e5f5' }}>
              <DollarSign size={24} color="#9c27b0" />
            </div>
            <div className="stat-content">
              <h3>{formatCurrency(revenueStats?.totalRevenue || 0)}</h3>
              <p>Total Revenue</p>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by order number, customer name, email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <select value={paymentStatusFilter} onChange={(e) => setPaymentStatusFilter(e.target.value)}>
          <option value="all">All Payments</option>
          <option value="pending">Payment Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <input
          type="date"
          value={dateRange.start}
          onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
        />
        <input
          type="date"
          value={dateRange.end}
          onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
        />
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setStatusFilter('all');
          setPaymentStatusFilter('all');
          setDateRange({ start: '', end: '' });
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Orders Table */}
      <div className="table-container">
        {filteredOrders.length === 0 ? (
          <div className="empty-state">
            <Package size={48} color="#cbd5e1" />
            <h3>No orders found</h3>
            <p>Orders matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong className="order-number">{order.orderNumber}</strong>
                  </td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{order.customerName}</div>
                      <div className="customer-email">{order.customerEmail}</div>
                      <div className="customer-phone">{order.customerPhone}</div>
                    </div>
                  </td>
                  <td>
                    <strong className="amount">{formatCurrency(order.totalAmount)}</strong>
                  </td>
                  <td>
                    <div className="status-badge" style={{ 
                      background: `${getStatusColor(order.status)}20`, 
                      color: getStatusColor(order.status),
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.375rem 0.875rem',
                      borderRadius: '20px',
                      fontSize: '0.85rem',
                      fontWeight: '500'
                    }}>
                      {getStatusIcon(order.status)}
                      <span>{order.status}</span>
                    </div>
                  </td>
                  <td>
                    <div className={`payment-badge payment-${order.paymentStatus}`}>
                      {order.paymentStatus}
                    </div>
                  </td>
                  <td className="date">{formatDate(order.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" onClick={() => handleViewDetails(order)} title="View Details">
                        <Eye size={16} />
                      </button>
                      <button className="btn-icon" onClick={() => handleEdit(order)} title="Edit">
                        <Edit size={16} />
                      </button>
                      <button className="btn-icon" onClick={() => handleStatusChange(order)} title="Change Status">
                        <CheckCircle size={16} />
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(order.id)} title="Delete">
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="btn btn-outline"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="page-info">
            Page {page + 1} of {totalPages}
          </span>
          <button 
            className="btn btn-outline"
            disabled={page >= totalPages - 1}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}














{/* CREATE ORDER MODAL */}
{showCreateModal && (
  <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }}>
      <div className="modal-header">
        <h2>Create New Order</h2>
        <button className="close-btn" onClick={() => setShowCreateModal(false)}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">
        {/* SELECT CUSTOMER */}
        <div className="form-group">
          <label>
            Select Customer * 
            {loadingUsers && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
          </label>
          <select 
            value={createForm.userId} 
            onChange={(e) => {
              const userId = e.target.value;
              const selectedUser = users.find(u => u.id.toString() === userId);
              console.log('Selected customer:', selectedUser);
              
              if (selectedUser) {
                setCreateForm({
                  ...createForm, 
                  userId: userId,
                  // Auto-remplir avec les données du customer
                  customerName: `${selectedUser.firstName || ''} ${selectedUser.lastName || ''}`.trim() || selectedUser.email,
                  customerEmail: selectedUser.email || '',
                  customerPhone: selectedUser.phone || '',
                  deliveryAddress: selectedUser.address || '',
                  deliveryCity: selectedUser.city || '',
                  deliveryQuartier: selectedUser.address || '', // Quartier = Address
                  deliveryCountry: selectedUser.country || 'Tchad'
                });
              } else {
                setCreateForm({...createForm, userId: userId});
              }
            }}
            required
            disabled={loadingUsers}
          >
            <option value="">
              {loadingUsers ? 'Loading customers...' : users.length === 0 ? 'No customers available' : '-- Select a customer --'}
            </option>
            {users.map(user => (
              <option key={user.id} value={user.id}>
                {user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.email}
                {user.email && ` (${user.email})`}
                {user.city && ` - ${user.city}`}
              </option>
            ))}
          </select>
          
          {users.length === 0 && !loadingUsers && (
            <small style={{color: '#ef4444', marginTop: '0.5rem', display: 'block'}}>
              ⚠️ No customers found. Make sure users with CUSTOMER role exist.
            </small>
          )}
          
          {users.length > 0 && (
            <small style={{color: '#10b981', marginTop: '0.5rem', display: 'block'}}>
              ✓ {users.length} customer(s) available
            </small>
          )}
        </div>

        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Customer Information</h3>
        
        {/* CUSTOMER NAME - READ ONLY */}
        <div className="form-group">
          <label>Customer Name *</label>
          <input
            type="text"
            value={createForm.customerName}
            readOnly
            disabled
            style={{ 
              backgroundColor: '#f8fafc', 
              cursor: 'not-allowed',
              color: '#64748b'
            }}
            placeholder="Select a customer first..."
          />
          <small style={{color: '#64748b', marginTop: '0.25rem', display: 'block'}}>
            Auto-filled from selected customer
          </small>
        </div>

        {/* EMAIL ET PHONE */}
        <div className="form-row">
          <div className="form-group">
            <label>Customer Email *</label>
            <input
              type="email"
              value={createForm.customerEmail}
              onChange={(e) => setCreateForm({...createForm, customerEmail: e.target.value})}
              required
            />
          </div>
          <div className="form-group">
            <label>Customer Phone *</label>
            <input
              type="tel"
              value={createForm.customerPhone}
              onChange={(e) => setCreateForm({...createForm, customerPhone: e.target.value})}
              required
            />
          </div>
        </div>

        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Delivery Information</h3>

        {/* DELIVERY ADDRESS */}
        <div className="form-group">
          <label>Delivery Address *</label>
          <textarea
            value={createForm.deliveryAddress}
            onChange={(e) => setCreateForm({...createForm, deliveryAddress: e.target.value})}
            rows={3}
            required
          />
        </div>

        {/* CITY ET QUARTIER */}
        <div className="form-row">
          <div className="form-group">
            <label>City *</label>
            <input
              type="text"
              value={createForm.deliveryCity}
              readOnly
              disabled
              style={{ 
                backgroundColor: '#f8fafc', 
                cursor: 'not-allowed',
                color: '#64748b'
              }}
              placeholder="Auto-filled from customer"
            />
            <small style={{color: '#64748b', marginTop: '0.25rem', display: 'block'}}>
              Auto-filled from selected customer
            </small>
          </div>
          <div className="form-group">
            <label>Quartier</label>
            <input
              type="text"
              value={createForm.deliveryQuartier}
              readOnly
              disabled
              style={{ 
                backgroundColor: '#f8fafc', 
                cursor: 'not-allowed',
                color: '#64748b'
              }}
              placeholder="Auto-filled from customer address"
            />
            <small style={{color: '#64748b', marginTop: '0.25rem', display: 'block'}}>
              Auto-filled from customer address
            </small>
          </div>
        </div>

        {/* COUNTRY - READ ONLY */}
        <div className="form-group">
          <label>Country</label>
          <input
            type="text"
            value={createForm.deliveryCountry}
            readOnly
            disabled
            style={{ 
              backgroundColor: '#f8fafc', 
              cursor: 'not-allowed',
              color: '#64748b'
            }}
          />
          <small style={{color: '#64748b', marginTop: '0.25rem', display: 'block'}}>
            Auto-filled from selected customer
          </small>
        </div>

        {/* DELIVERY INSTRUCTIONS */}
        <div className="form-group">
          <label>Delivery Instructions</label>
          <textarea
            value={createForm.deliveryInstructions}
            onChange={(e) => setCreateForm({...createForm, deliveryInstructions: e.target.value})}
            rows={2}
            placeholder="Optional delivery notes..."
          />
        </div>

        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem' }}>Payment & Order Details</h3>

        {/* PAYMENT METHOD */}
        <div className="form-group">
          <label>Payment Method *</label>
          <select 
            value={createForm.paymentMethod} 
            onChange={(e) => setCreateForm({...createForm, paymentMethod: e.target.value})}
          >
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="mobile_money">Mobile Money</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </div>

        {/* NOTES */}
        <div className="form-group">
          <label>Notes</label>
          <textarea
            value={createForm.notes}
            onChange={(e) => setCreateForm({...createForm, notes: e.target.value})}
            rows={3}
            placeholder="Optional order notes..."
          />
        </div>

        {/* ORDER ITEMS */}
        <h3 style={{ marginTop: '1.5rem', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Order Items *</span>
          <button className="btn btn-primary" onClick={handleAddItem} type="button">
            <Plus size={16} /> Add Item
          </button>
        </h3>

        {createForm.orderItems.map((item, index) => (
          <div key={index} style={{ 
            padding: '1rem', 
            border: '1px solid #e2e8f0', 
            borderRadius: '8px', 
            marginBottom: '1rem',
            background: '#f8fafc'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <strong>Item {index + 1}</strong>
              <button 
                className="btn-icon danger" 
                onClick={() => handleRemoveItem(index)}
                type="button"
              >
                <Minus size={16} />
              </button>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Product *</label>
                <select 
                  value={item.productId} 
                  onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                  required
                >
                  <option value="">-- Select a product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - {formatCurrency(product.price)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                  required
                />
              </div>
            </div>
          </div>
        ))}

        {createForm.orderItems.length === 0 && (
          <p style={{ textAlign: 'center', color: '#64748b', padding: '2rem' }}>
            No items added yet. Click "Add Item" to add products to this order.
          </p>
        )}
      </div>
      
      <div className="modal-footer">
        <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
          Cancel
        </button>
        <button className="btn btn-primary" onClick={handleCreateOrder}>
          <Check size={18} /> Create Order
        </button>
      </div>
    </div>
  </div>
)}
























      {/* Details Modal */}
      {showDetailsModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Order Details - {selectedOrder.orderNumber}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><User size={18} /> Customer Information</h3>
                  <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                  <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                </div>
                <div className="details-section">
                  <h3><MapPin size={18} /> Delivery Information</h3>
                  <p><strong>Address:</strong> {selectedOrder.deliveryAddress}</p>
                  <p><strong>City:</strong> {selectedOrder.deliveryCity}</p>
                  <p><strong>Quartier:</strong> {selectedOrder.deliveryQuartier}</p>
                  <p><strong>Country:</strong> {selectedOrder.deliveryCountry}</p>
                  {selectedOrder.deliveryInstructions && (
                    <p><strong>Instructions:</strong> {selectedOrder.deliveryInstructions}</p>
                  )}
                </div>
                <div className="details-section">
                  <h3><CreditCard size={18} /> Payment Information</h3>
                  <p><strong>Method:</strong> {selectedOrder.paymentMethod}</p>
                  <p><strong>Status:</strong> {selectedOrder.paymentStatus}</p>
                  <p><strong>Subtotal:</strong> {formatCurrency(selectedOrder.subtotal)}</p>
                  <p><strong>Shipping:</strong> {formatCurrency(selectedOrder.shippingCost)}</p>
                  <p><strong>Tax:</strong> {formatCurrency(selectedOrder.taxAmount)}</p>
                  <p><strong>Discount:</strong> {formatCurrency(selectedOrder.discountAmount)}</p>
                  <p><strong>Total:</strong> {formatCurrency(selectedOrder.totalAmount)}</p>
                </div>
                <div className="details-section">
                  <h3><Calendar size={18} /> Order Timeline</h3>
                  <p><strong>Created:</strong> {formatDate(selectedOrder.createdAt)}</p>
                  {selectedOrder.confirmedAt && <p><strong>Confirmed:</strong> {formatDate(selectedOrder.confirmedAt)}</p>}
                  {selectedOrder.shippedAt && <p><strong>Shipped:</strong> {formatDate(selectedOrder.shippedAt)}</p>}
                  {selectedOrder.deliveredAt && <p><strong>Delivered:</strong> {formatDate(selectedOrder.deliveredAt)}</p>}
                  {selectedOrder.cancelledAt && <p><strong>Cancelled:</strong> {formatDate(selectedOrder.cancelledAt)}</p>}
                </div>
              </div>

              {/* Order Items */}
              <div className="order-items-section">
                <h3><Package size={18} /> Order Items</h3>
                {orderItems.length > 0 ? (
                  <table className="items-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Quantity</th>
                        <th>Unit Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orderItems.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="item-info">
                              {item.productImageUrl && (
                                <img src={item.productImageUrl} alt={item.productName} style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'cover' }} />
                              )}
                              <span>{item.productName}</span>
                            </div>
                          </td>
                          <td>{item.productSku}</td>
                          <td>{item.quantity}</td>
                          <td>{formatCurrency(item.unitPrice)}</td>
                          <td><strong>{formatCurrency(item.totalPrice)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p>No items found</p>
                )}
              </div>

              {selectedOrder.notes && (
                <div className="notes-section">
                  <h3><FileText size={18} /> Notes</h3>
                  <p>{selectedOrder.notes}</p>
                </div>
              )}

              {selectedOrder.cancellationReason && (
                <div className="notes-section alert">
                  <h3><AlertCircle size={18} /> Cancellation Reason</h3>
                  <p>{selectedOrder.cancellationReason}</p>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              {selectedOrder.status === 'pending' && (
                <button className="btn btn-primary" onClick={() => handleConfirmOrder(selectedOrder.id)}>
                  <Check size={18} /> Confirm Order
                </button>
              )}
              {(selectedOrder.status === 'confirmed' || selectedOrder.status === 'processing') && (
                <button className="btn btn-secondary" onClick={() => handleShipOrder(selectedOrder.id)}>
                  <Truck size={18} /> Ship Order
                </button>
              )}
              {selectedOrder.status === 'shipped' && (
                <button className="btn btn-success" onClick={() => handleDeliverOrder(selectedOrder.id)}>
                  <CheckCircle size={18} /> Mark Delivered
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Order - {selectedOrder.orderNumber}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={editForm.customerName}
                  onChange={(e) => setEditForm({...editForm, customerName: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Customer Email</label>
                <input
                  type="email"
                  value={editForm.customerEmail}
                  onChange={(e) => setEditForm({...editForm, customerEmail: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Customer Phone</label>
                <input
                  type="tel"
                  value={editForm.customerPhone}
                  onChange={(e) => setEditForm({...editForm, customerPhone: e.target.value})}
                />
              </div>
              <div className="form-group">
                <label>Delivery Address</label>
                <textarea
                  value={editForm.deliveryAddress}
                  onChange={(e) => setEditForm({...editForm, deliveryAddress: e.target.value})}
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={editForm.deliveryCity}
                    onChange={(e) => setEditForm({...editForm, deliveryCity: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Quartier</label>
                  <input
                    type="text"
                    value={editForm.deliveryQuartier}
                    onChange={(e) => setEditForm({...editForm, deliveryQuartier: e.target.value})}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Delivery Instructions</label>
                <textarea
                  value={editForm.deliveryInstructions}
                  onChange={(e) => setEditForm({...editForm, deliveryInstructions: e.target.value})}
                  rows={2}
                />
              </div>
              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={editForm.notes}
                  onChange={(e) => setEditForm({...editForm, notes: e.target.value})}
                  rows={3}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateOrder}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Status Modal */}
      {showStatusModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Update Order Status</h2>
              <button className="close-btn" onClick={() => setShowStatusModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select New Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowStatusModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateStatus}>
                <Check size={18} /> Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && selectedOrder && (
        <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Cancel Order</h2>
              <button className="close-btn" onClick={() => setShowCancelModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning" style={{ 
                padding: '1rem', 
                borderRadius: '8px', 
                marginBottom: '1rem', 
                display: 'flex', 
                alignItems: 'flex-start', 
                gap: '0.75rem',
                background: '#fef3c7',
                color: '#92400e'
              }}>
                <AlertCircle size={20} />
                <p>You are about to cancel order <strong>{selectedOrder.orderNumber}</strong>. This action cannot be undone.</p>
              </div>
              <div className="form-group">
                <label>Cancellation Reason *</label>
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Please provide a reason for cancellation..."
                  rows={4}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCancelModal(false)}>
                Keep Order
              </button>
              <button 
                className="btn btn-danger" 
                onClick={handleConfirmCancel}
                disabled={!cancelReason.trim()}
              >
                <XCircle size={18} /> Cancel Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersManagement;