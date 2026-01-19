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
  Plus,
  X,
  Check,
  AlertCircle,
  Package,
  User,
  MapPin,
  Clock,
  Truck,
  CheckCircle,
  XCircle,
  Calendar,
  Activity,
  TrendingUp,
  Users,
  Navigation,
  Info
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

  // Delivery endpoints
  getAllDeliveries: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries`);
    return response.json();
  },

  getDeliveryById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}`);
    return response.json();
  },

  getDeliveryByTrackingNumber: async (trackingNumber) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/tracking/${trackingNumber}`);
    return response.json();
  },

  trackDelivery: async (trackingNumber) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/track/${trackingNumber}`);
    return response.json();
  },

  getDeliveryByOrderId: async (orderId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/order/${orderId}`);
    return response.json();
  },

  getDeliveriesByStatus: async (status) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/status/${status}`);
    return response.json();
  },

  getAllOrdersSimple: async () => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/orders?size=1000&sortBy=createdAt&sortDir=DESC`
    );
    const data = await response.json();
    return data.data || [];
  },

  getOrderById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}`);
    const data = await response.json();
    return data.data;
  },

  getDeliveryStats: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/stats`);
    return response.json();
  },

  createDelivery: async (data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  updateDelivery: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  assignDelivery: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  markAsPickedUp: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}/pickup`, {
      method: 'PATCH'
    });
    return response.json();
  },

  completeDelivery: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}/complete`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  markAsFailed: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}/fail`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  deleteDelivery: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  }
};

const DeliveryManagement = () => {
  const [deliveries, setDeliveries] = useState([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showFailModal, setShowFailModal] = useState(false);
  const [showTrackModal, setShowTrackModal] = useState(false);

  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    assigned: 0,
    inTransit: 0,
    delivered: 0,
    failed: 0
  });

  // Form states
  const [deliveryForm, setDeliveryForm] = useState({
    orderId: '',
    deliveryPersonId: '',
    estimatedDeliveryTime: '',
    deliveryNotes: '',
    recipientName: '',
    currentLocation: ''
  });

  const [assignForm, setAssignForm] = useState({
    deliveryPersonId: '',
    estimatedDeliveryTime: ''
  });

  const [completeForm, setCompleteForm] = useState({
    recipientName: '',
    recipientSignature: '',
    deliveryProofImageUrl: '',
    deliveryNotes: ''
  });

  const [failForm, setFailForm] = useState({
    failureReason: ''
  });

  // State for orders list
  const [availableOrders, setAvailableOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  // Validation states
  const [validationErrors, setValidationErrors] = useState({
    createDelivery: {},
    editDelivery: {},
    assignDelivery: {},
    completeDelivery: {},
    failDelivery: {}
  });

  // Fetch all deliveries
  const fetchAllDeliveries = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching all deliveries...');
      
      const response = await apiService.getAllDeliveries();
      console.log('✅ Deliveries loaded:', response);
      
      // Format deliveries to ensure recipient name is displayed
      const formattedDeliveries = response.map(delivery => ({
        ...delivery,
        // Ensure recipient name is always displayed
        recipientName: delivery.recipientName || 
                      delivery.order?.customerName || 
                      'N/A'
      }));
      
      setDeliveries(formattedDeliveries);
      setFilteredDeliveries(formattedDeliveries);
      
      // Calculate stats
      calculateStats(formattedDeliveries);
    } catch (error) {
      console.error('❌ Error fetching deliveries:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setDeliveries([]);
      setFilteredDeliveries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch available orders
  const fetchAvailableOrders = useCallback(async () => {
    try {
      setLoadingOrders(true);
      console.log('🔄 Fetching available orders...');
      
      const orders = await apiService.getAllOrdersSimple();
      console.log('✅ Orders loaded:', orders);
      
      // Filter orders that don't already have a delivery
      const ordersWithoutDelivery = orders.filter(order => 
        !deliveries.some(delivery => delivery.orderId === order.id)
      );
      
      setAvailableOrders(ordersWithoutDelivery);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      alert('Failed to load orders: ' + error.message);
      setAvailableOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, [deliveries]);

  // Load order details when order is selected
  const handleOrderSelect = async (orderId) => {
    if (!orderId) {
      setSelectedOrderDetails(null);
      setDeliveryForm(prev => ({
        ...prev,
        recipientName: '',
        currentLocation: ''
      }));
      return;
    }

    try {
      console.log('🔄 Loading order details for ID:', orderId);
      const orderDetails = await apiService.getOrderById(orderId);
      console.log('✅ Order details loaded:', orderDetails);
      setSelectedOrderDetails(orderDetails);
      
      // Pré-remplir les champs avec les infos de la commande
      setDeliveryForm(prev => ({
        ...prev,
        orderId: orderId,
        recipientName: orderDetails.customerName || '',
        currentLocation: `${orderDetails.deliveryCity || ''}, ${orderDetails.deliveryCountry || ''}`.trim()
      }));
    } catch (error) {
      console.error('❌ Error loading order details:', error);
      alert('Failed to load order details: ' + error.message);
    }
  };

  useEffect(() => {
    fetchAllDeliveries();
  }, [fetchAllDeliveries]);

  // Calculate statistics
  const calculateStats = (data) => {
    const total = data.length;
    const pending = data.filter(d => d.status === 'pending').length;
    const assigned = data.filter(d => d.status === 'assigned').length;
    const inTransit = data.filter(d => d.status === 'in-transit').length;
    const delivered = data.filter(d => d.status === 'delivered').length;
    const failed = data.filter(d => d.status === 'failed').length;
    
    setStats({ total, pending, assigned, inTransit, delivered, failed });
  };

  // Filter deliveries
  const filterDeliveries = useCallback(() => {
    let filtered = [...deliveries];

    if (searchTerm) {
      filtered = filtered.filter(d =>
        d.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.recipientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.currentLocation?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.orderId?.toString().includes(searchTerm) ||
        d.order?.orderNumber?.toString().includes(searchTerm)
      );
    }

    if (filterStatus !== 'all') {
      filtered = filtered.filter(d => d.status === filterStatus);
    }

    setFilteredDeliveries(filtered);
  }, [deliveries, searchTerm, filterStatus]);

  useEffect(() => {
    filterDeliveries();
  }, [filterDeliveries]);

  // Validation functions
  const validateCreateDeliveryForm = () => {
    const errors = {};
    
    if (!deliveryForm.orderId) {
      errors.orderId = 'Please select an order';
    }
    
    if (!deliveryForm.recipientName?.trim()) {
      errors.recipientName = 'Recipient name is required';
    }
    
    if (!deliveryForm.currentLocation?.trim()) {
      errors.currentLocation = 'Current location is required';
    }
    
    setValidationErrors(prev => ({ ...prev, createDelivery: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateEditDeliveryForm = () => {
    const errors = {};
    
    if (!deliveryForm.recipientName?.trim()) {
      errors.recipientName = 'Recipient name is required';
    }
    
    if (!deliveryForm.currentLocation?.trim()) {
      errors.currentLocation = 'Current location is required';
    }
    
    setValidationErrors(prev => ({ ...prev, editDelivery: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateAssignForm = () => {
    const errors = {};
    
    if (!assignForm.deliveryPersonId) {
      errors.deliveryPersonId = 'Delivery person ID is required';
    } else if (isNaN(assignForm.deliveryPersonId) || parseInt(assignForm.deliveryPersonId) <= 0) {
      errors.deliveryPersonId = 'Invalid delivery person ID';
    }
    
    setValidationErrors(prev => ({ ...prev, assignDelivery: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateCompleteForm = () => {
    const errors = {};
    
    if (!completeForm.recipientName?.trim()) {
      errors.recipientName = 'Recipient name is required';
    }
    
    setValidationErrors(prev => ({ ...prev, completeDelivery: errors }));
    return Object.keys(errors).length === 0;
  };

  const validateFailForm = () => {
    const errors = {};
    
    if (!failForm.failureReason?.trim()) {
      errors.failureReason = 'Failure reason is required';
    }
    
    setValidationErrors(prev => ({ ...prev, failDelivery: errors }));
    return Object.keys(errors).length === 0;
  };

  // Create Delivery
  const handleOpenCreateModal = () => {
    setDeliveryForm({
      orderId: '',
      deliveryPersonId: '',
      estimatedDeliveryTime: '',
      deliveryNotes: '',
      recipientName: '',
      currentLocation: ''
    });
    setSelectedOrderDetails(null);
    setValidationErrors(prev => ({ ...prev, createDelivery: {} }));
    setShowCreateModal(true);
    
    // Charger les commandes disponibles
    fetchAvailableOrders();
  };

  const handleCreateDelivery = async () => {
    if (!validateCreateDeliveryForm()) return;
    
    try {
      const response = await apiService.createDelivery(deliveryForm);
      if (response) {
        alert('Delivery created successfully!');
        setShowCreateModal(false);
        fetchAllDeliveries();
      }
    } catch (error) {
      console.error('Error creating delivery:', error);
      alert('Failed to create delivery: ' + error.message);
    }
  };

  // Edit Delivery
  const handleOpenEditModal = (delivery) => {
    setSelectedDelivery(delivery);
    setDeliveryForm({
      orderId: delivery.orderId || '',
      deliveryPersonId: delivery.deliveryPersonId || '',
      estimatedDeliveryTime: delivery.estimatedDeliveryTime ? 
        new Date(delivery.estimatedDeliveryTime).toISOString().slice(0, 16) : '',
      deliveryNotes: delivery.deliveryNotes || '',
      recipientName: delivery.recipientName || delivery.order?.customerName || '',
      currentLocation: delivery.currentLocation || ''
    });
    setValidationErrors(prev => ({ ...prev, editDelivery: {} }));
    setShowEditModal(true);
  };

  const handleUpdateDelivery = async () => {
    if (!validateEditDeliveryForm()) return;
    
    try {
      const response = await apiService.updateDelivery(selectedDelivery.id, deliveryForm);
      if (response) {
        alert('Delivery updated successfully!');
        setShowEditModal(false);
        fetchAllDeliveries();
      }
    } catch (error) {
      console.error('Error updating delivery:', error);
      alert('Failed to update delivery: ' + error.message);
    }
  };

  // Assign Delivery
  const handleOpenAssignModal = (delivery) => {
    setSelectedDelivery(delivery);
    setAssignForm({
      deliveryPersonId: '',
      estimatedDeliveryTime: ''
    });
    setValidationErrors(prev => ({ ...prev, assignDelivery: {} }));
    setShowAssignModal(true);
  };

  const handleAssignDelivery = async () => {
    if (!validateAssignForm()) return;
    
    try {
      const response = await apiService.assignDelivery(selectedDelivery.id, assignForm);
      if (response) {
        alert('Delivery assigned successfully!');
        setShowAssignModal(false);
        fetchAllDeliveries();
      }
    } catch (error) {
      console.error('Error assigning delivery:', error);
      alert('Failed to assign delivery: ' + error.message);
    }
  };

  // Mark as Picked Up
  const handleMarkAsPickedUp = async (delivery) => {
    if (window.confirm(`Mark delivery ${delivery.trackingNumber} as picked up?`)) {
      try {
        const response = await apiService.markAsPickedUp(delivery.id);
        if (response) {
          alert('Delivery marked as picked up!');
          fetchAllDeliveries();
        }
      } catch (error) {
        console.error('Error marking as picked up:', error);
        alert('Failed to update delivery: ' + error.message);
      }
    }
  };

  // Complete Delivery
  const handleOpenCompleteModal = (delivery) => {
    setSelectedDelivery(delivery);
    setCompleteForm({
      recipientName: delivery.recipientName || delivery.order?.customerName || '',
      recipientSignature: '',
      deliveryProofImageUrl: '',
      deliveryNotes: ''
    });
    setValidationErrors(prev => ({ ...prev, completeDelivery: {} }));
    setShowCompleteModal(true);
  };

  const handleCompleteDelivery = async () => {
    if (!validateCompleteForm()) return;
    
    try {
      const response = await apiService.completeDelivery(selectedDelivery.id, completeForm);
      if (response) {
        alert('Delivery completed successfully!');
        setShowCompleteModal(false);
        fetchAllDeliveries();
      }
    } catch (error) {
      console.error('Error completing delivery:', error);
      alert('Failed to complete delivery: ' + error.message);
    }
  };

  // Mark as Failed
  const handleOpenFailModal = (delivery) => {
    setSelectedDelivery(delivery);
    setFailForm({
      failureReason: ''
    });
    setValidationErrors(prev => ({ ...prev, failDelivery: {} }));
    setShowFailModal(true);
  };

  const handleMarkAsFailed = async () => {
    if (!validateFailForm()) return;
    
    try {
      const response = await apiService.markAsFailed(selectedDelivery.id, failForm);
      if (response) {
        alert('Delivery marked as failed!');
        setShowFailModal(false);
        fetchAllDeliveries();
      }
    } catch (error) {
      console.error('Error marking as failed:', error);
      alert('Failed to update delivery: ' + error.message);
    }
  };

  // Track Delivery
  const handleOpenTrackModal = async (delivery) => {
    try {
      const response = await apiService.trackDelivery(delivery.trackingNumber);
      setSelectedDelivery(response);
      setShowTrackModal(true);
    } catch (error) {
      console.error('Error tracking delivery:', error);
      alert('Failed to track delivery: ' + error.message);
    }
  };

  // Delete Delivery
  const handleDeleteDelivery = async (delivery) => {
    if (window.confirm(`Are you sure you want to delete delivery "${delivery.trackingNumber}"? This action cannot be undone.`)) {
      try {
        const response = await apiService.deleteDelivery(delivery.id);
        if (response) {
          alert('Delivery deleted successfully!');
          fetchAllDeliveries();
        }
      } catch (error) {
        console.error('Error deleting delivery:', error);
        alert('Failed to delete delivery: ' + error.message);
      }
    }
  };

  // View Details
  const handleViewDetails = async (delivery) => {
    try {
      const response = await apiService.getDeliveryById(delivery.id);
      setSelectedDelivery(response);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading delivery details:', error);
      alert('Failed to load delivery details: ' + error.message);
    }
  };

  // Export CSV
  const handleExport = () => {
    const csvContent = convertToCSV(filteredDeliveries);
    downloadCSV(csvContent, `deliveries_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Tracking Number', 'Order ID', 'Status', 'Recipient', 'Location', 'Estimated Delivery', 'Created At'];
    const rows = data.map(d => [
      d.id,
      d.trackingNumber || 'N/A',
      d.orderId || 'N/A',
      d.status || 'N/A',
      d.recipientName || 'N/A',
      d.currentLocation || 'N/A',
      d.estimatedDeliveryTime ? new Date(d.estimatedDeliveryTime).toLocaleString() : 'N/A',
      new Date(d.createdAt).toLocaleString()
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

  const getStatusColor = (status) => {
    const colors = {
      pending: { bg: '#fef3c7', text: '#92400e', badge: 'payment-pending' },
      assigned: { bg: '#dbeafe', text: '#1e3a8a', badge: 'payment-pending' },
      'in-transit': { bg: '#e0e7ff', text: '#3730a3', badge: 'payment-pending' },
      delivered: { bg: '#dcfce7', text: '#166534', badge: 'payment-completed' },
      failed: { bg: '#fee2e2', text: '#991b1b', badge: 'payment-failed' }
    };
    return colors[status] || { bg: '#f1f5f9', text: '#475569', badge: 'payment-pending' };
  };

  const getStatusIcon = (status) => {
    const icons = {
      pending: <Clock size={16} />,
      assigned: <User size={16} />,
      'in-transit': <Truck size={16} />,
      delivered: <CheckCircle size={16} />,
      failed: <XCircle size={16} />
    };
    return icons[status] || <Package size={16} />;
  };

  const getStatusText = (status) => {
    const statusMap = {
      'pending': 'Pending',
      'assigned': 'Assigned',
      'in-transit': 'In Transit',
      'delivered': 'Delivered',
      'failed': 'Failed'
    };
    return statusMap[status] || status;
  };

  if (loading) {
    return (
      <div className="orders-management">
        <div className="loading-spinner">
          <div></div>
          Loading deliveries...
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
            onClick={handleOpenCreateModal}
            className="btn btn-primary"
          >
            <Plus size={18} /> Add Delivery
          </button>
          <button
            onClick={handleExport}
            className="btn btn-outline"
          >
            <Download size={18} /> Export CSV
          </button>
          <button
            onClick={fetchAllDeliveries}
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
            <Package size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Deliveries</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <Clock size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>
            <User size={24} color="#3b82f6" />
          </div>
          <div className="stat-content">
            <h3>{stats.assigned}</h3>
            <p>Assigned</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0e7ff' }}>
            <Truck size={24} color="#6366f1" />
          </div>
          <div className="stat-content">
            <h3>{stats.inTransit}</h3>
            <p>In Transit</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>
            <CheckCircle size={24} color="#10b981" />
          </div>
          <div className="stat-content">
            <h3>{stats.delivered}</h3>
            <p>Delivered</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>
            <XCircle size={24} color="#ef4444" />
          </div>
          <div className="stat-content">
            <h3>{stats.failed}</h3>
            <p>Failed</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search deliveries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          value={filterStatus} 
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="assigned">Assigned</option>
          <option value="in-transit">In Transit</option>
          <option value="delivered">Delivered</option>
          <option value="failed">Failed</option>
        </select>
        <button 
          onClick={() => {
            setSearchTerm('');
            setFilterStatus('all');
          }}
          className="btn btn-outline"
        >
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Deliveries Table */}
      <div className="table-container">
        {filteredDeliveries.length === 0 ? (
          <div className="empty-state">
            <Package size={48} />
            <h3>No deliveries found</h3>
            <p>Deliveries matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tracking #</th>
                <th>Order ID</th>
                <th>Recipient</th>
                <th>Status</th>
                <th>Location</th>
                <th>Est. Delivery</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDeliveries.map((delivery) => {
                const statusColor = getStatusColor(delivery.status);
                const recipientName = delivery.recipientName || 
                                     delivery.order?.customerName || 
                                     'N/A';
                
                return (
                  <tr key={delivery.id}>
                    <td>
                      <strong className="order-number">#{delivery.id}</strong>
                    </td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">
                          <Package size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                          {delivery.trackingNumber || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="order-number">#{delivery.orderId || 'N/A'}</span>
                    </td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-name">
                          <User size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                          {recipientName}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`status-badge ${statusColor.badge}`}>
                        {getStatusIcon(delivery.status)}
                        {getStatusText(delivery.status)}
                      </span>
                    </td>
                    <td>
                      <div className="customer-info">
                        <div className="customer-email">
                          <MapPin size={14} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                          {delivery.currentLocation || 'N/A'}
                        </div>
                      </div>
                    </td>
                    <td className="date">
                      {formatDate(delivery.estimatedDeliveryTime)}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => handleViewDetails(delivery)}
                          className="btn-icon"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleOpenTrackModal(delivery)}
                          className="btn-icon"
                          title="Track"
                        >
                          <Navigation size={16} />
                        </button>
                        {delivery.status === 'pending' && (
                          <button
                            onClick={() => handleOpenAssignModal(delivery)}
                            className="btn-icon"
                            title="Assign"
                            style={{ background: '#dbeafe', color: '#1e3a8a' }}
                          >
                            <User size={16} />
                          </button>
                        )}
                        {delivery.status === 'assigned' && (
                          <button
                            onClick={() => handleMarkAsPickedUp(delivery)}
                            className="btn-icon"
                            title="Pick Up"
                            style={{ background: '#e0e7ff', color: '#3730a3' }}
                          >
                            <Truck size={16} />
                          </button>
                        )}
                        {delivery.status === 'in-transit' && (
                          <>
                            <button
                              onClick={() => handleOpenCompleteModal(delivery)}
                              className="btn-icon"
                              title="Complete"
                              style={{ background: '#dcfce7', color: '#166534' }}
                            >
                              <CheckCircle size={16} />
                            </button>
                            <button
                              onClick={() => handleOpenFailModal(delivery)}
                              className="btn-icon danger"
                              title="Mark Failed"
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleOpenEditModal(delivery)}
                          className="btn-icon"
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteDelivery(delivery)}
                          className="btn-icon danger"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE DELIVERY MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Delivery</h2>
              <button onClick={() => setShowCreateModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select Order *</label>
                {loadingOrders ? (
                  <div className="form-loading">
                    Loading orders...
                  </div>
                ) : (
                  <>
                    <select
                      value={deliveryForm.orderId}
                      onChange={(e) => {
                        const orderId = e.target.value;
                        setDeliveryForm({...deliveryForm, orderId: orderId});
                        handleOrderSelect(orderId);
                      }}
                      className={validationErrors.createDelivery.orderId ? 'error' : ''}
                      required
                    >
                      <option value="">-- Select an Order --</option>
                      {availableOrders.map((order) => (
                        <option key={order.id} value={order.id}>
                          #{order.orderNumber} - {order.customerName} - {order.status} - ${order.totalAmount}
                        </option>
                      ))}
                    </select>
                    {validationErrors.createDelivery.orderId && (
                      <div className="error-message">{validationErrors.createDelivery.orderId}</div>
                    )}
                    <small className="form-hint">
                      {availableOrders.length === 0 
                        ? '⚠️ All orders already have a delivery. No orders available.'
                        : `✅ ${availableOrders.length} order(s) available`
                      }
                    </small>
                  </>
                )}
              </div>

              {selectedOrderDetails && (
                <div className="details-section">
                  <div className="details-section-header">
                    <h3>
                      <Info size={20} />
                      Order Details
                    </h3>
                  </div>
                  <div className="details-content">
                    <div className="details-grid">
                      <div className="details-item">
                        <strong>Order #:</strong> {selectedOrderDetails.orderNumber}
                      </div>
                      <div className="details-item">
                        <strong>Status:</strong> {selectedOrderDetails.status}
                      </div>
                      <div className="details-item">
                        <strong>Customer:</strong> {selectedOrderDetails.customerName}
                      </div>
                      <div className="details-item">
                        <strong>Phone:</strong> {selectedOrderDetails.customerPhone || 'N/A'}
                      </div>
                      <div className="details-item full-width">
                        <strong>Email:</strong> {selectedOrderDetails.customerEmail || 'N/A'}
                      </div>
                      <div className="details-item full-width">
                        <strong>Delivery Address:</strong> {selectedOrderDetails.deliveryAddress}, {selectedOrderDetails.deliveryCity}, {selectedOrderDetails.deliveryCountry}
                      </div>
                      {selectedOrderDetails.deliveryQuartier && (
                        <div className="details-item full-width">
                          <strong>Quartier:</strong> {selectedOrderDetails.deliveryQuartier}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  placeholder="Enter recipient name"
                  value={deliveryForm.recipientName}
                  onChange={(e) => setDeliveryForm({...deliveryForm, recipientName: e.target.value})}
                  className={validationErrors.createDelivery.recipientName ? 'error' : ''}
                  required
                />
                {validationErrors.createDelivery.recipientName && (
                  <div className="error-message">{validationErrors.createDelivery.recipientName}</div>
                )}
              </div>

              <div className="form-group">
                <label>Current Location *</label>
                <input
                  type="text"
                  placeholder="Enter current location"
                  value={deliveryForm.currentLocation}
                  onChange={(e) => setDeliveryForm({...deliveryForm, currentLocation: e.target.value})}
                  className={validationErrors.createDelivery.currentLocation ? 'error' : ''}
                  required
                />
                {validationErrors.createDelivery.currentLocation && (
                  <div className="error-message">{validationErrors.createDelivery.currentLocation}</div>
                )}
              </div>

              <div className="form-group">
                <label>Estimated Delivery Time</label>
                <input
                  type="datetime-local"
                  value={deliveryForm.estimatedDeliveryTime}
                  onChange={(e) => setDeliveryForm({...deliveryForm, estimatedDeliveryTime: e.target.value})}
                />
                <small className="form-hint">Leave empty to use default</small>
              </div>

              <div className="form-group">
                <label>Delivery Notes</label>
                <textarea
                  placeholder="Enter delivery notes"
                  value={deliveryForm.deliveryNotes}
                  onChange={(e) => setDeliveryForm({...deliveryForm, deliveryNotes: e.target.value})}
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowCreateModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateDelivery}
                className="btn btn-success"
                disabled={availableOrders.length === 0}
              >
                <Check size={18} /> Create Delivery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT DELIVERY MODAL */}
      {showEditModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Delivery - #{selectedDelivery.id}</h2>
              <button onClick={() => setShowEditModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  placeholder="Enter recipient name"
                  value={deliveryForm.recipientName}
                  onChange={(e) => setDeliveryForm({...deliveryForm, recipientName: e.target.value})}
                  className={validationErrors.editDelivery.recipientName ? 'error' : ''}
                  required
                />
                {validationErrors.editDelivery.recipientName && (
                  <div className="error-message">{validationErrors.editDelivery.recipientName}</div>
                )}
              </div>

              <div className="form-group">
                <label>Current Location *</label>
                <input
                  type="text"
                  placeholder="Enter current location"
                  value={deliveryForm.currentLocation}
                  onChange={(e) => setDeliveryForm({...deliveryForm, currentLocation: e.target.value})}
                  className={validationErrors.editDelivery.currentLocation ? 'error' : ''}
                  required
                />
                {validationErrors.editDelivery.currentLocation && (
                  <div className="error-message">{validationErrors.editDelivery.currentLocation}</div>
                )}
              </div>

              <div className="form-group">
                <label>Estimated Delivery Time</label>
                <input
                  type="datetime-local"
                  value={deliveryForm.estimatedDeliveryTime}
                  onChange={(e) => setDeliveryForm({...deliveryForm, estimatedDeliveryTime: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Delivery Notes</label>
                <textarea
                  placeholder="Enter delivery notes"
                  value={deliveryForm.deliveryNotes}
                  onChange={(e) => setDeliveryForm({...deliveryForm, deliveryNotes: e.target.value})}
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowEditModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleUpdateDelivery}
                className="btn btn-success"
              >
                <Check size={18} /> Update Delivery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN DELIVERY MODAL */}
      {showAssignModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Assign Delivery</h2>
              <button onClick={() => setShowAssignModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning">
                <AlertCircle size={20} />
                <div>
                  <strong>Assigning:</strong> {selectedDelivery.trackingNumber}
                  <br />
                  <small>Order #{selectedDelivery.orderId}</small>
                </div>
              </div>

              <div className="form-group">
                <label>Delivery Person ID *</label>
                <input
                  type="number"
                  placeholder="Enter delivery person ID"
                  value={assignForm.deliveryPersonId}
                  onChange={(e) => setAssignForm({...assignForm, deliveryPersonId: e.target.value})}
                  className={validationErrors.assignDelivery.deliveryPersonId ? 'error' : ''}
                  min="1"
                  required
                />
                {validationErrors.assignDelivery.deliveryPersonId && (
                  <div className="error-message">{validationErrors.assignDelivery.deliveryPersonId}</div>
                )}
              </div>

              <div className="form-group">
                <label>Estimated Delivery Time</label>
                <input
                  type="datetime-local"
                  value={assignForm.estimatedDeliveryTime}
                  onChange={(e) => setAssignForm({...assignForm, estimatedDeliveryTime: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowAssignModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleAssignDelivery}
                className="btn btn-primary"
              >
                <User size={18} /> Assign
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETE DELIVERY MODAL */}
      {showCompleteModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowCompleteModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Complete Delivery</h2>
              <button onClick={() => setShowCompleteModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert success">
                <CheckCircle size={20} />
                <div>
                  <strong>Completing:</strong> {selectedDelivery.trackingNumber}
                  <br />
                  <small>Order #{selectedDelivery.orderId}</small>
                </div>
              </div>

              <div className="form-group">
                <label>Recipient Name *</label>
                <input
                  type="text"
                  placeholder="Enter recipient name"
                  value={completeForm.recipientName}
                  onChange={(e) => setCompleteForm({...completeForm, recipientName: e.target.value})}
                  className={validationErrors.completeDelivery.recipientName ? 'error' : ''}
                  required
                />
                {validationErrors.completeDelivery.recipientName && (
                  <div className="error-message">{validationErrors.completeDelivery.recipientName}</div>
                )}
              </div>

              <div className="form-group">
                <label>Recipient Signature</label>
                <input
                  type="text"
                  placeholder="Enter recipient signature"
                  value={completeForm.recipientSignature}
                  onChange={(e) => setCompleteForm({...completeForm, recipientSignature: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Delivery Proof Image URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/proof.jpg"
                  value={completeForm.deliveryProofImageUrl}
                  onChange={(e) => setCompleteForm({...completeForm, deliveryProofImageUrl: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Delivery Notes</label>
                <textarea
                  placeholder="Enter delivery notes"
                  value={completeForm.deliveryNotes}
                  onChange={(e) => setCompleteForm({...completeForm, deliveryNotes: e.target.value})}
                  rows={4}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowCompleteModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleCompleteDelivery}
                className="btn btn-success"
              >
                <CheckCircle size={18} /> Complete Delivery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MARK AS FAILED MODAL */}
      {showFailModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowFailModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Mark Delivery as Failed</h2>
              <button onClick={() => setShowFailModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning">
                <AlertCircle size={20} />
                <div>
                  <strong>Marking as Failed:</strong> {selectedDelivery.trackingNumber}
                  <br />
                  <small>Order #{selectedDelivery.orderId}</small>
                </div>
              </div>

              <div className="form-group">
                <label>Failure Reason *</label>
                <textarea
                  placeholder="Enter reason for delivery failure"
                  value={failForm.failureReason}
                  onChange={(e) => setFailForm({...failForm, failureReason: e.target.value})}
                  className={validationErrors.failDelivery.failureReason ? 'error' : ''}
                  rows={4}
                  required
                />
                {validationErrors.failDelivery.failureReason && (
                  <div className="error-message">{validationErrors.failDelivery.failureReason}</div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowFailModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button 
                onClick={handleMarkAsFailed}
                className="btn btn-danger"
              >
                <XCircle size={18} /> Mark as Failed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELIVERY DETAILS MODAL */}
      {showDetailsModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delivery Details - #{selectedDelivery.id}</h2>
              <button onClick={() => setShowDetailsModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-section">
                <div className="details-section-header">
                  <h3>{selectedDelivery.trackingNumber}</h3>
                  <span className={`status-badge ${getStatusColor(selectedDelivery.status).badge}`}>
                    {getStatusIcon(selectedDelivery.status)}
                    {getStatusText(selectedDelivery.status)}
                  </span>
                </div>
                <div className="details-content">
                  <p><strong>Order ID:</strong> #{selectedDelivery.orderId || 'N/A'}</p>
                  <p><strong>Recipient:</strong> {selectedDelivery.recipientName || 'N/A'}</p>
                  <p><strong>Location:</strong> {selectedDelivery.currentLocation || 'N/A'}</p>
                </div>
              </div>

              <div className="details-grid">
                <div className="details-section">
                  <h3>
                    <Clock size={20} />
                    Timeline
                  </h3>
                  <div className="details-content">
                    <p><strong>Created:</strong> {formatDate(selectedDelivery.createdAt)}</p>
                    {selectedDelivery.assignedAt && (
                      <p><strong>Assigned:</strong> {formatDate(selectedDelivery.assignedAt)}</p>
                    )}
                    {selectedDelivery.pickedUpAt && (
                      <p><strong>Picked Up:</strong> {formatDate(selectedDelivery.pickedUpAt)}</p>
                    )}
                    {selectedDelivery.estimatedDeliveryTime && (
                      <p><strong>Est. Delivery:</strong> {formatDate(selectedDelivery.estimatedDeliveryTime)}</p>
                    )}
                    {selectedDelivery.deliveredAt && (
                      <p><strong>Delivered:</strong> {formatDate(selectedDelivery.deliveredAt)}</p>
                    )}
                    <p><strong>Last Updated:</strong> {formatDate(selectedDelivery.updatedAt)}</p>
                  </div>
                </div>

                <div className="details-section">
                  <h3>
                    <MapPin size={20} />
                    Location Details
                  </h3>
                  <div className="details-content">
                    <p><strong>Current Location:</strong> {selectedDelivery.currentLocation || 'N/A'}</p>
                    {selectedDelivery.deliveryNotes && (
                      <>
                        <p><strong>Delivery Notes:</strong></p>
                        <div className="notes-section">
                          {selectedDelivery.deliveryNotes}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {selectedDelivery.failureReason && (
                <div className="details-section">
                  <h3 style={{ color: '#ef4444' }}>
                    <XCircle size={20} />
                    Failure Reason
                  </h3>
                  <div className="details-content" style={{ color: '#ef4444' }}>
                    {selectedDelivery.failureReason}
                  </div>
                </div>
              )}

              {selectedDelivery.deliveryProofImageUrl && (
                <div className="details-section">
                  <h3>
                    <CheckCircle size={20} />
                    Delivery Proof
                  </h3>
                  <div className="details-content">
                    <img 
                      src={selectedDelivery.deliveryProofImageUrl} 
                      alt="Delivery Proof"
                      className="delivery-proof-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div class="image-error">Image not available</div>';
                      }}
                    />
                  </div>
                </div>
              )}

              {selectedDelivery.recipientSignature && (
                <div className="details-section">
                  <h3>
                    <User size={20} />
                    Recipient Signature
                  </h3>
                  <div className="details-content">
                    <div className="signature-box">
                      {selectedDelivery.recipientSignature}
                    </div>
                  </div>
                </div>
              )}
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
                  handleOpenEditModal(selectedDelivery);
                }}
                className="btn btn-primary"
              >
                <Edit size={18} /> Edit Delivery
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TRACK DELIVERY MODAL */}
      {showTrackModal && selectedDelivery && (
        <div className="modal-overlay" onClick={() => setShowTrackModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Track Delivery</h2>
              <button onClick={() => setShowTrackModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="tracking-header">
                <div className="tracking-info">
                  <Package size={32} color="#2196f3" />
                  <div>
                    <h3>{selectedDelivery.trackingNumber}</h3>
                    <p>Order #{selectedDelivery.orderId}</p>
                  </div>
                </div>
                <span className={`status-badge ${getStatusColor(selectedDelivery.status).badge}`}>
                  {getStatusText(selectedDelivery.status)}
                </span>
              </div>

              <div className="tracking-timeline">
                <h3>Tracking History</h3>
                <div className="timeline">
                  <div className="timeline-item active">
                    <div className="timeline-dot"></div>
                    <div className="timeline-content">
                      <strong>Delivery Created</strong>
                      <p>{formatDate(selectedDelivery.createdAt)}</p>
                    </div>
                  </div>
                  
                  {selectedDelivery.assignedAt && (
                    <div className="timeline-item active">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <strong>Assigned to Delivery Person</strong>
                        <p>{formatDate(selectedDelivery.assignedAt)}</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedDelivery.pickedUpAt && (
                    <div className="timeline-item active">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <strong>Package Picked Up</strong>
                        <p>{formatDate(selectedDelivery.pickedUpAt)}</p>
                      </div>
                    </div>
                  )}
                  
                  {selectedDelivery.deliveredAt && (
                    <div className="timeline-item active">
                      <div className="timeline-dot"></div>
                      <div className="timeline-content">
                        <strong>Delivered Successfully</strong>
                        <p>{formatDate(selectedDelivery.deliveredAt)}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="tracking-details">
                <div className="details-section">
                  <h3>
                    <MapPin size={20} />
                    Current Location
                  </h3>
                  <p>{selectedDelivery.currentLocation || 'N/A'}</p>
                </div>
                
                {selectedDelivery.estimatedDeliveryTime && (
                  <div className="details-section">
                    <h3>
                      <Clock size={20} />
                      Estimated Delivery
                    </h3>
                    <p>{formatDate(selectedDelivery.estimatedDeliveryTime)}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                onClick={() => setShowTrackModal(false)}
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

export default DeliveryManagement;