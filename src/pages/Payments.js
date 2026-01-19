import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css'; 
import { 
  Search, 
  Filter,
  Eye,
  Trash2,
  Download,
  RefreshCw,
  CreditCard,
  DollarSign,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Calendar,
  User,
  FileText,
  AlertCircle,
  Check,
  X,
  Plus,
  BarChart3,
  Smartphone,
  Building,
  Banknote,
  RotateCcw,
  Hash,
  Activity,
  Package
} from 'lucide-react';
// API Service with authentication
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const getUserId = () => {
  const userId = localStorage.getItem('userId') || 
                 localStorage.getItem('user_id') ||
                 sessionStorage.getItem('userId') ||
                 sessionStorage.getItem('user_id');
  return userId;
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

  // Payment endpoints
  createPayment: async (paymentData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments`, {
      method: 'POST',
      body: JSON.stringify(paymentData)
    });
    return response.json();
  },
  
  getAllPayments: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'DESC') => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
    );
    return response.json();
  },
  
  getPaymentById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}`);
    return response.json();
  },
  
  getPaymentByTransactionId: async (transactionId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/transaction/${transactionId}`);
    return response.json();
  },
  
  getPaymentByOrderId: async (orderId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/order/${orderId}`);
    return response.json();
  },
  
  getPaymentsByStatus: async (status, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/status/${status}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getPaymentsByPaymentMethod: async (paymentMethod, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/method/${paymentMethod}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getPaymentsByUserId: async (userId, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/user/${userId}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getPaymentsByProcessedById: async (processedById, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/processed-by/${processedById}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getPaymentsByDateRange: async (startDate, endDate) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/date-range?startDate=${startDate}&endDate=${endDate}`
    );
    return response.json();
  },
  
  updatePaymentStatus: async (id, statusData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData)
    });
    return response.json();
  },
  
  confirmPayment: async (id, confirmData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}/confirm`, {
      method: 'POST',
      body: JSON.stringify(confirmData)
    });
    return response.json();
  },
  
  refundPayment: async (id, refundData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}/refund`, {
      method: 'POST',
      body: JSON.stringify(refundData)
    });
    return response.json();
  },
  
  deletePayment: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },
  
  getPaymentStatistics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/statistics`);
    return response.json();
  },
  
  getPaymentMethodStatistics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/payments/statistics/by-method`);
    return response.json();
  },
  
  getRevenueReport: async (startDate, endDate) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/payments/revenue-report?startDate=${startDate}&endDate=${endDate}`
    );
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
}
};





const PaymentManagement = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterMethod, setFilterMethod] = useState('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [methodStats, setMethodStats] = useState([]);
  const [revenueReport, setRevenueReport] = useState(null);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    orderId: '',
    paymentMethod: 'cash',
    amount: 0,
    transactionId: '',
    // Cash fields
    cashReceived: 0,
    changeAmount: 0,
    // Mobile Money fields
    mobileMoneyNumber: '',
    mobileMoneyProvider: '',
    mobileMoneyTransactionId: '',
    // Card fields
    cardType: '',
    cardLastFourDigits: '',
    cardHolderName: '',
    // Bank transfer fields
    bankName: '',
    accountHolder: '',
    bankReference: '',
    notes: ''
  });

  const [confirmForm, setConfirmForm] = useState({
    transactionId: '',
    notes: ''
  });

  const [refundForm, setRefundForm] = useState({
    reason: '',
    refundAmount: 0
  });

  const [revenueForm, setRevenueForm] = useState({
    startDate: '',
    endDate: ''
  });

const [availableOrders, setAvailableOrders] = useState([]);
const [loadingOrders, setLoadingOrders] = useState(false);
const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);


  const fetchPayments = useCallback(async (page = 0) => {
    try {
      setLoading(true);
      console.log('🔄 Fetching payments...');
      
      const response = await apiService.getAllPayments(page, 10);
      
      console.log('✅ Payments response:', response);
      
      if (response.success) {
        setPayments(response.data || []);
        setCurrentPage(response.currentPage || 0);
        setTotalPages(response.totalPages || 0);
        setTotalItems(response.totalItems || 0);
      } else {
        console.error('❌ Failed to fetch payments:', response.message);
        setPayments([]);
      }
    } catch (error) {
      console.error('❌ Error fetching payments:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments(0);
  }, [fetchPayments]);

  const handleViewDetails = (payment) => {
    setSelectedPayment(payment);
    setShowDetailsModal(true);
  };







const handleOpenCreateModal = () => {
  setCreateForm({
    orderId: '',
    paymentMethod: 'cash',
    amount: 0,
    transactionId: '',
    cashReceived: 0,
    changeAmount: 0,
    mobileMoneyNumber: '',
    mobileMoneyProvider: '',
    mobileMoneyTransactionId: '',
    cardType: '',
    cardLastFourDigits: '',
    cardHolderName: '',
    bankName: '',
    accountHolder: '',
    bankReference: '',
    notes: ''
  });
  setSelectedOrderDetails(null);
  setShowCreateModal(true);
  fetchAvailableOrders();
};







  const handleCreatePayment = async () => {
    try {
      if (!createForm.orderId) {
        alert('Please enter an order ID');
        return;
      }
      if (createForm.amount <= 0) {
        alert('Please enter a valid amount');
        return;
      }

      const paymentData = {
        orderId: parseInt(createForm.orderId),
        paymentMethod: createForm.paymentMethod,
        amount: parseFloat(createForm.amount),
        transactionId: createForm.transactionId || null,
        notes: createForm.notes || null
      };

      // Add method-specific fields
      if (createForm.paymentMethod === 'cash') {
        paymentData.cashReceived = parseFloat(createForm.cashReceived) || null;
        paymentData.changeAmount = parseFloat(createForm.changeAmount) || null;
      } else if (createForm.paymentMethod === 'mobile-money') {
        paymentData.mobileMoneyNumber = createForm.mobileMoneyNumber || null;
        paymentData.mobileMoneyProvider = createForm.mobileMoneyProvider || null;
        paymentData.mobileMoneyTransactionId = createForm.mobileMoneyTransactionId || null;
      } else if (createForm.paymentMethod === 'credit-card') {
        paymentData.cardType = createForm.cardType || null;
        paymentData.cardLastFourDigits = createForm.cardLastFourDigits || null;
        paymentData.cardHolderName = createForm.cardHolderName || null;
      } else if (createForm.paymentMethod === 'bank-transfer') {
        paymentData.bankName = createForm.bankName || null;
        paymentData.accountHolder = createForm.accountHolder || null;
        paymentData.bankReference = createForm.bankReference || null;
      }

      const response = await apiService.createPayment(paymentData);
      
      if (response.success) {
        alert('Payment created successfully!');
        setShowCreateModal(false);
        fetchPayments(currentPage);
      } else {
        alert(response.message || 'Failed to create payment');
      }
    } catch (error) {
      console.error('Error creating payment:', error);
      alert('Failed to create payment: ' + error.message);
    }
  };




  const fetchAvailableOrders = useCallback(async () => {
  try {
    setLoadingOrders(true);
    console.log('🔄 Fetching available orders...');
    
    const orders = await apiService.getAllOrdersSimple();
    console.log('✅ Orders loaded:', orders);
    setAvailableOrders(orders);
  } catch (error) {
    console.error('❌ Error fetching orders:', error);
    alert('Failed to load orders: ' + error.message);
    setAvailableOrders([]);
  } finally {
    setLoadingOrders(false);
  }
}, []);

const handleOrderSelect = async (orderId) => {
  if (!orderId) {
    setSelectedOrderDetails(null);
    return;
  }

  try {
    console.log('🔄 Loading order details for ID:', orderId);
    const orderDetails = await apiService.getOrderById(orderId);
    console.log('✅ Order details loaded:', orderDetails);
    setSelectedOrderDetails(orderDetails);
    
    setCreateForm(prev => ({
      ...prev,
      orderId: orderId,
      amount: orderDetails.totalAmount || 0
    }));
  } catch (error) {
    console.error('❌ Error loading order details:', error);
    alert('Failed to load order details: ' + error.message);
  }
};




  const handleOpenConfirmModal = (payment) => {
    setSelectedPayment(payment);
    setConfirmForm({
      transactionId: payment.transactionId || '',
      notes: ''
    });
    setShowConfirmModal(true);
  };

  const handleConfirmPayment = async () => {
    try {
      const response = await apiService.confirmPayment(selectedPayment.id, confirmForm);
      
      if (response.success) {
        alert('Payment confirmed successfully!');
        setShowConfirmModal(false);
        fetchPayments(currentPage);
      } else {
        alert(response.message || 'Failed to confirm payment');
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('Failed to confirm payment: ' + error.message);
    }
  };

  const handleOpenRefundModal = (payment) => {
    setSelectedPayment(payment);
    setRefundForm({
      reason: '',
      refundAmount: payment.amount
    });
    setShowRefundModal(true);
  };

  const handleRefundPayment = async () => {
    try {
      if (!refundForm.reason.trim()) {
        alert('Please enter a refund reason');
        return;
      }

      const response = await apiService.refundPayment(selectedPayment.id, refundForm);
      
      if (response.success) {
        alert('Payment refunded successfully!');
        setShowRefundModal(false);
        fetchPayments(currentPage);
      } else {
        alert(response.message || 'Failed to refund payment');
      }
    } catch (error) {
      console.error('Error refunding payment:', error);
      alert('Failed to refund payment: ' + error.message);
    }
  };

  const handleDelete = async (paymentId) => {
    if (window.confirm('Are you sure you want to delete this payment? This action cannot be undone.')) {
      try {
        const response = await apiService.deletePayment(paymentId);
        
        if (response.success) {
          alert('Payment deleted successfully!');
          fetchPayments(currentPage);
        } else {
          alert(response.message || 'Failed to delete payment');
        }
      } catch (error) {
        console.error('Error deleting payment:', error);
        alert('Failed to delete payment: ' + error.message);
      }
    }
  };

  const handleViewStatistics = async () => {
    try {
      const statsResponse = await apiService.getPaymentStatistics();
      const methodStatsResponse = await apiService.getPaymentMethodStatistics();
      
      if (statsResponse.success) {
        setStatistics(statsResponse.data);
      }
      if (methodStatsResponse.success) {
        setMethodStats(methodStatsResponse.data || []);
      }
      
      setShowStatsModal(true);
    } catch (error) {
      console.error('Error fetching statistics:', error);
      alert('Failed to load statistics: ' + error.message);
    }
  };

  const handleGenerateRevenue = async () => {
    try {
      if (!revenueForm.startDate || !revenueForm.endDate) {
        alert('Please select both start and end dates');
        return;
      }

      const response = await apiService.getRevenueReport(revenueForm.startDate, revenueForm.endDate);
      
      if (response.success) {
        setRevenueReport(response.data);
      } else {
        alert('Failed to generate revenue report');
      }
    } catch (error) {
      console.error('Error generating revenue report:', error);
      alert('Failed to generate revenue report: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(payments);
    downloadCSV(csvContent, `payments_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Order ID', 'Transaction ID', 'Method', 'Amount', 'Status', 'Paid At', 'Created'];
    const rows = data.map(payment => [
      payment.id,
      payment.orderId || 'N/A',
      payment.transactionId || 'N/A',
      payment.paymentMethod,
      payment.amount,
      payment.status,
      payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : 'N/A',
      new Date(payment.createdAt).toLocaleDateString()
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

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'cash':
        return <Banknote size={18} color="#059669" />;
      case 'mobile-money':
        return <Smartphone size={18} color="#2563eb" />;
      case 'credit-card':
        return <CreditCard size={18} color="#9c27b0" />;
      case 'bank-transfer':
        return <Building size={18} color="#ea580c" />;
      default:
        return <DollarSign size={18} color="#64748b" />;
    }
  };

  const getPaymentMethodBadge = (method) => {
    const styles = {
      cash: { bg: '#d1fae5', color: '#059669', text: 'Cash' },
      'mobile-money': { bg: '#dbeafe', color: '#2563eb', text: 'Mobile Money' },
      'credit-card': { bg: '#f3e5f5', color: '#9c27b0', text: 'Credit Card' },
      'bank-transfer': { bg: '#fed7aa', color: '#ea580c', text: 'Bank Transfer' }
    };
    const style = styles[method] || { bg: '#f1f5f9', color: '#64748b', text: method };
    
    return (
      <div style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        background: style.bg,
        color: style.color,
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500'
      }}>
        {getPaymentMethodIcon(method)}
        {style.text}
      </div>
    );
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#fff3e0', color: '#ff9800', icon: <Clock size={16} /> },
      completed: { bg: '#d1fae5', color: '#059669', icon: <CheckCircle size={16} /> },
      failed: { bg: '#fee2e2', color: '#dc2626', icon: <XCircle size={16} /> },
      refunded: { bg: '#e0e7ff', color: '#4f46e5', icon: <RotateCcw size={16} /> }
    };
    const style = styles[status] || { bg: '#f1f5f9', color: '#64748b', icon: <AlertCircle size={16} /> };
    
    return (
      <div style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        background: style.bg,
        color: style.color,
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500'
      }}>
        {style.icon}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </div>
    );
  };

  const filteredPayments = payments.filter(payment => {
    const matchesSearch = 
      payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      payment.orderId?.toString().includes(searchTerm) ||
      payment.paymentMethod?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || payment.status === filterStatus;
    const matchesMethod = filterMethod === 'all' || payment.paymentMethod === filterMethod;
    
    return matchesSearch && matchesStatus && matchesMethod;
  });

  const calculateStats = () => {
    const total = filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const completed = filteredPayments.filter(p => p.status === 'completed').length;
    const pending = filteredPayments.filter(p => p.status === 'pending').length;
    const failed = filteredPayments.filter(p => p.status === 'failed').length;
    
    return { total, completed, pending, failed };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading payments...</div>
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
          <button className="btn btn-outline" onClick={() => setShowRevenueModal(true)}>
            <BarChart3 size={18} /> Revenue Report
          </button>
          <button className="btn btn-outline" onClick={handleViewStatistics}>
            <TrendingUp size={18} /> Statistics
          </button>
          <button className="btn btn-secondary" onClick={() => fetchPayments(currentPage)}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Create Payment
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <DollarSign size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(stats.total)}</h3>
            <p>Total Amount</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <CheckCircle size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{stats.completed}</h3>
            <p>Completed</p>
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
          <div className="stat-icon" style={{ background: '#fee2e2' }}>
            <XCircle size={24} color="#dc2626" />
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
            placeholder="Search by transaction ID, order ID, or method..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
        <select value={filterMethod} onChange={(e) => setFilterMethod(e.target.value)}>
          <option value="all">All Methods</option>
          <option value="cash">Cash</option>
          <option value="mobile-money">Mobile Money</option>
          <option value="credit-card">Credit Card</option>
          <option value="bank-transfer">Bank Transfer</option>
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterStatus('all');
          setFilterMethod('all');
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Payments Table */}
      <div className="table-container">
        {filteredPayments.length === 0 ? (
          <div className="empty-state">
            <CreditCard size={48} color="#cbd5e1" />
            <h3>No payments found</h3>
            <p>Payments matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Order</th>
                <th>Transaction ID</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment.id}>
                  <td>
                    <strong>#{payment.id}</strong>
                  </td>
                  <td>
                    <div style={{ 
                      fontFamily: 'monospace',
                      fontSize: '0.9rem',
                      fontWeight: '500'
                    }}>
                      #{payment.orderId}
                    </div>
                  </td>
                  <td>
                    {payment.transactionId ? (
                      <div style={{ 
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        padding: '0.25rem 0.5rem',
                        background: '#f8fafc',
                        borderRadius: '4px',
                        display: 'inline-block'
                      }}>
                        {payment.transactionId}
                      </div>
                    ) : (
                      <span style={{ color: '#64748b' }}>—</span>
                    )}
                  </td>
                  <td>
                    {getPaymentMethodBadge(payment.paymentMethod)}
                  </td>
                  <td>
                    <strong style={{ fontSize: '1.05rem', color: '#059669' }}>
                      {formatCurrency(payment.amount)}
                    </strong>
                  </td>
                  <td>
                    {getStatusBadge(payment.status)}
                  </td>
                  <td className="date">{formatDate(payment.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" onClick={() => handleViewDetails(payment)} title="View Details">
                        <Eye size={16} />
                      </button>
                      {payment.status === 'pending' && (
                        <button 
                          className="btn-icon" 
                          onClick={() => handleOpenConfirmModal(payment)} 
                          title="Confirm Payment"
                          style={{ color: '#059669' }}
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                      {payment.status === 'completed' && (
                        <button 
                          className="btn-icon" 
                          onClick={() => handleOpenRefundModal(payment)} 
                          title="Refund"
                          style={{ color: '#4f46e5' }}
                        >
                          <RotateCcw size={16} />
                        </button>
                      )}
                      <button className="btn-icon danger" onClick={() => handleDelete(payment.id)} title="Delete">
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
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '1rem',
          marginTop: '2rem',
          padding: '1rem'
        }}>
          <button 
            className="btn btn-outline"
            onClick={() => fetchPayments(currentPage - 1)}
            disabled={currentPage === 0}
            style={{ opacity: currentPage === 0 ? 0.5 : 1 }}
          >
            Previous
          </button>
          <span style={{ color: '#64748b' }}>
            Page {currentPage + 1} of {totalPages} (Total: {totalItems})
          </span>
          <button 
            className="btn btn-outline"
            onClick={() => fetchPayments(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            style={{ opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}
          >
            Next
          </button>
        </div>
      )}








{/* CREATE PAYMENT MODAL */}
{showCreateModal && (
  <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
      <div className="modal-header">
        <h2>Create Payment</h2>
        <button className="close-btn" onClick={() => setShowCreateModal(false)}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">
        <div className="form-group" style={{ marginBottom: '1.5rem' }}>
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#1e293b', fontSize: '0.9rem' }}>
            Select Order *
          </label>
          {loadingOrders ? (
            <div style={{ padding: '0.75rem', textAlign: 'center', color: '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px', background: '#f8fafc' }}>
              <RefreshCw size={16} style={{ animation: 'spin 1s linear infinite' }} />
              <span style={{ marginLeft: '0.5rem' }}>Loading orders...</span>
            </div>
          ) : (
            <select
              value={createForm.orderId}
              onChange={(e) => {
                const orderId = e.target.value;
                setCreateForm({...createForm, orderId: orderId});
                handleOrderSelect(orderId);
              }}
              style={{ width: '100%', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '8px', fontSize: '0.875rem', background: 'white', cursor: 'pointer', fontFamily: 'inherit' }}
              required
            >
              <option value="">-- Select an Order --</option>
              {availableOrders.map((order) => (
                <option key={order.id} value={order.id}>
                  #{order.orderNumber} - {order.customerName} - {order.status} - {formatCurrency(order.totalAmount)}
                </option>
              ))}
            </select>
          )}
          <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem', fontStyle: 'italic' }}>
            Select an existing order to create payment for
          </p>
        </div>

        {selectedOrderDetails && (
          <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f0f9ff', borderRadius: '8px', border: '2px solid #0ea5e9' }}>
            <h4 style={{ fontSize: '0.875rem', fontWeight: '600', color: '#0c4a6e', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Package size={16} />
              Order Details
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem', color: '#475569' }}>
              <div><strong style={{ color: '#0c4a6e' }}>Order #:</strong> {selectedOrderDetails.orderNumber}</div>
              <div><strong style={{ color: '#0c4a6e' }}>Status:</strong> {selectedOrderDetails.status}</div>
              <div><strong style={{ color: '#0c4a6e' }}>Customer:</strong> {selectedOrderDetails.customerName}</div>
              <div><strong style={{ color: '#0c4a6e' }}>Phone:</strong> {selectedOrderDetails.customerPhone}</div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong style={{ color: '#0c4a6e' }}>Email:</strong> {selectedOrderDetails.customerEmail}
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <strong style={{ color: '#0c4a6e' }}>Delivery:</strong> {selectedOrderDetails.deliveryAddress}, {selectedOrderDetails.deliveryCity}
              </div>
              <div>
                <strong style={{ color: '#0c4a6e' }}>Total Amount:</strong> 
                <span style={{ color: '#059669', fontWeight: '700', fontSize: '1rem', marginLeft: '0.25rem' }}>
                  {formatCurrency(selectedOrderDetails.totalAmount)}
                </span>
              </div>
              <div><strong style={{ color: '#0c4a6e' }}>Payment Method:</strong> {selectedOrderDetails.paymentMethod}</div>
              {selectedOrderDetails.orderItems && selectedOrderDetails.orderItems.length > 0 && (
                <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem' }}>
                  <strong style={{ color: '#0c4a6e' }}>Items ({selectedOrderDetails.orderItems.length}):</strong>
                  <ul style={{ marginTop: '0.25rem', paddingLeft: '1.5rem', listStyle: 'disc' }}>
                    {selectedOrderDetails.orderItems.slice(0, 3).map((item, index) => (
                      <li key={index}>{item.productName} × {item.quantity} - {formatCurrency(item.totalPrice)}</li>
                    ))}
                    {selectedOrderDetails.orderItems.length > 3 && (
                      <li style={{ fontStyle: 'italic', color: '#64748b' }}>+{selectedOrderDetails.orderItems.length - 3} more items...</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Amount (XAF) *</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={createForm.amount}
              onChange={(e) => setCreateForm({...createForm, amount: parseFloat(e.target.value) || 0})}
              required
              style={{ background: selectedOrderDetails ? '#f8fafc' : 'white' }}
            />
            {selectedOrderDetails && (
              <p style={{ fontSize: '0.7rem', color: '#64748b', marginTop: '0.25rem', fontStyle: 'italic' }}>
                Amount auto-filled from order total
              </p>
            )}
          </div>
        </div>

        <div className="form-group">
          <label>Payment Method *</label>
          <select 
            value={createForm.paymentMethod}
            onChange={(e) => setCreateForm({...createForm, paymentMethod: e.target.value})}
          >
            <option value="cash">Cash</option>
            <option value="mobile-money">Mobile Money</option>
            <option value="credit-card">Credit Card</option>
            <option value="bank-transfer">Bank Transfer</option>
          </select>
        </div>

        <div className="form-group">
          <label>Transaction ID (Optional)</label>
          <input
            type="text"
            placeholder="Enter transaction ID"
            value={createForm.transactionId}
            onChange={(e) => setCreateForm({...createForm, transactionId: e.target.value})}
          />
        </div>

        {createForm.paymentMethod === 'cash' && (
          <div className="form-row">
            <div className="form-group">
              <label>Cash Received</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={createForm.cashReceived}
                onChange={(e) => {
                  const received = parseFloat(e.target.value) || 0;
                  const change = received - createForm.amount;
                  setCreateForm({...createForm, cashReceived: received, changeAmount: change > 0 ? change : 0});
                }}
              />
            </div>
            <div className="form-group">
              <label>Change Amount</label>
              <input type="number" min="0" step="0.01" value={createForm.changeAmount} readOnly style={{ background: '#f8fafc' }} />
            </div>
          </div>
        )}

        {createForm.paymentMethod === 'mobile-money' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label>Mobile Money Number</label>
                <input type="text" placeholder="e.g., +250788123456" value={createForm.mobileMoneyNumber} onChange={(e) => setCreateForm({...createForm, mobileMoneyNumber: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Provider</label>
                <select value={createForm.mobileMoneyProvider} onChange={(e) => setCreateForm({...createForm, mobileMoneyProvider: e.target.value})}>
                  <option value="">Select Provider</option>
                  <option value="Airtel">Airtel Money</option>
                  <option value="Moov">Moov Money</option>
                  <option value="MTN">MTN Mobile Money</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Mobile Money Transaction ID</label>
              <input type="text" placeholder="Transaction ID from provider" value={createForm.mobileMoneyTransactionId} onChange={(e) => setCreateForm({...createForm, mobileMoneyTransactionId: e.target.value})} />
            </div>
          </>
        )}

        {createForm.paymentMethod === 'credit-card' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label>Card Type</label>
                <select value={createForm.cardType} onChange={(e) => setCreateForm({...createForm, cardType: e.target.value})}>
                  <option value="">Select Card Type</option>
                  <option value="Visa">Visa</option>
                  <option value="Mastercard">Mastercard</option>
                  <option value="American Express">American Express</option>
                </select>
              </div>
              <div className="form-group">
                <label>Last 4 Digits</label>
                <input type="text" placeholder="1234" maxLength="4" value={createForm.cardLastFourDigits} onChange={(e) => setCreateForm({...createForm, cardLastFourDigits: e.target.value})} />
              </div>
            </div>
            <div className="form-group">
              <label>Card Holder Name</label>
              <input type="text" placeholder="Name on card" value={createForm.cardHolderName} onChange={(e) => setCreateForm({...createForm, cardHolderName: e.target.value})} />
            </div>
          </>
        )}

        {createForm.paymentMethod === 'bank-transfer' && (
          <>
            <div className="form-group">
              <label>Bank Name</label>
              <input type="text" placeholder="Bank name" value={createForm.bankName} onChange={(e) => setCreateForm({...createForm, bankName: e.target.value})} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Account Holder</label>
                <input type="text" placeholder="Account holder name" value={createForm.accountHolder} onChange={(e) => setCreateForm({...createForm, accountHolder: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Bank Reference</label>
                <input type="text" placeholder="Reference number" value={createForm.bankReference} onChange={(e) => setCreateForm({...createForm, bankReference: e.target.value})} />
              </div>
            </div>
          </>
        )}

        <div className="form-group">
          <label>Notes</label>
          <textarea rows="3" placeholder="Additional notes..." value={createForm.notes} onChange={(e) => setCreateForm({...createForm, notes: e.target.value})} />
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>Cancel</button>
        <button 
          className="btn btn-primary" 
          onClick={handleCreatePayment}
          disabled={!createForm.orderId || createForm.amount <= 0}
          style={{ opacity: (!createForm.orderId || createForm.amount <= 0) ? 0.5 : 1, cursor: (!createForm.orderId || createForm.amount <= 0) ? 'not-allowed' : 'pointer' }}
        >
          <Check size={18} /> Create Payment
        </button>
      </div>
    </div>
  </div>
)}








      {/* DETAILS MODAL */}
      {showDetailsModal && selectedPayment && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Payment Details - #{selectedPayment.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><CreditCard size={18} /> Payment Information</h3>
                  <p><strong>Payment ID:</strong> #{selectedPayment.id}</p>
                  <p><strong>Order ID:</strong> #{selectedPayment.orderId}</p>
                  <p><strong>Amount:</strong> <span style={{ color: '#059669', fontWeight: '600', fontSize: '1.1rem' }}>{formatCurrency(selectedPayment.amount)}</span></p>
                  <p><strong>Method:</strong> {getPaymentMethodBadge(selectedPayment.paymentMethod)}</p>
                  <p><strong>Status:</strong> {getStatusBadge(selectedPayment.status)}</p>
                  {selectedPayment.transactionId && (
                    <p><strong>Transaction ID:</strong> {selectedPayment.transactionId}</p>
                  )}
                </div>
                
                {/* Method-specific details */}
                {selectedPayment.paymentMethod === 'cash' && (selectedPayment.cashReceived || selectedPayment.changeAmount) && (
                  <div className="details-section">
                    <h3><Banknote size={18} /> Cash Details</h3>
                    {selectedPayment.cashReceived && (
                      <p><strong>Cash Received:</strong> {formatCurrency(selectedPayment.cashReceived)}</p>
                    )}
                    {selectedPayment.changeAmount && (
                      <p><strong>Change:</strong> {formatCurrency(selectedPayment.changeAmount)}</p>
                    )}
                  </div>
                )}

                {selectedPayment.paymentMethod === 'mobile-money' && (
                  <div className="details-section">
                    <h3><Smartphone size={18} /> Mobile Money Details</h3>
                    {selectedPayment.mobileMoneyNumber && (
                      <p><strong>Phone Number:</strong> {selectedPayment.mobileMoneyNumber}</p>
                    )}
                    {selectedPayment.mobileMoneyProvider && (
                      <p><strong>Provider:</strong> {selectedPayment.mobileMoneyProvider}</p>
                    )}
                    {selectedPayment.mobileMoneyTransactionId && (
                      <p><strong>Transaction ID:</strong> {selectedPayment.mobileMoneyTransactionId}</p>
                    )}
                  </div>
                )}

                {selectedPayment.paymentMethod === 'credit-card' && (
                  <div className="details-section">
                    <h3><CreditCard size={18} /> Card Details</h3>
                    {selectedPayment.cardType && (
                      <p><strong>Card Type:</strong> {selectedPayment.cardType}</p>
                    )}
                    {selectedPayment.cardLastFourDigits && (
                      <p><strong>Card Number:</strong> **** **** **** {selectedPayment.cardLastFourDigits}</p>
                    )}
                    {selectedPayment.cardHolderName && (
                      <p><strong>Card Holder:</strong> {selectedPayment.cardHolderName}</p>
                    )}
                  </div>
                )}

                {selectedPayment.paymentMethod === 'bank-transfer' && (
                  <div className="details-section">
                    <h3><Building size={18} /> Bank Transfer Details</h3>
                    {selectedPayment.bankName && (
                      <p><strong>Bank:</strong> {selectedPayment.bankName}</p>
                    )}
                    {selectedPayment.accountHolder && (
                      <p><strong>Account Holder:</strong> {selectedPayment.accountHolder}</p>
                    )}
                    {selectedPayment.bankReference && (
                      <p><strong>Reference:</strong> {selectedPayment.bankReference}</p>
                    )}
                  </div>
                )}

                <div className="details-section">
                  <h3><Clock size={18} /> Timestamps</h3>
                  <p><strong>Created:</strong> {formatDate(selectedPayment.createdAt)}</p>
                  {selectedPayment.paidAt && (
                    <p><strong>Paid At:</strong> {formatDate(selectedPayment.paidAt)}</p>
                  )}
                  {selectedPayment.updatedAt && (
                    <p><strong>Updated:</strong> {formatDate(selectedPayment.updatedAt)}</p>
                  )}
                  {selectedPayment.processedByUserId && (
                    <p><strong>Processed By:</strong> User #{selectedPayment.processedByUserId}</p>
                  )}
                </div>

                {selectedPayment.notes && (
                  <div className="details-section">
                    <h3><FileText size={18} /> Notes</h3>
                    <p style={{ 
                      padding: '1rem',
                      background: '#f8fafc',
                      borderRadius: '8px',
                      lineHeight: '1.6'
                    }}>
                      {selectedPayment.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM PAYMENT MODAL */}
      {showConfirmModal && selectedPayment && (
        <div className="modal-overlay" onClick={() => setShowConfirmModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Confirm Payment</h2>
              <button className="close-btn" onClick={() => setShowConfirmModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem',
                background: '#dbeafe',
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <p style={{ margin: 0, fontWeight: '500' }}>
                  Confirming payment #{selectedPayment.id} for order #{selectedPayment.orderId}
                </p>
                <p style={{ margin: '0.5rem 0 0', color: '#059669', fontSize: '1.2rem', fontWeight: '600' }}>
                  {formatCurrency(selectedPayment.amount)}
                </p>
              </div>

              <div className="form-group">
                <label>Transaction ID</label>
                <input
                  type="text"
                  placeholder="Enter transaction ID"
                  value={confirmForm.transactionId}
                  onChange={(e) => setConfirmForm({...confirmForm, transactionId: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="3"
                  placeholder="Additional notes..."
                  value={confirmForm.notes}
                  onChange={(e) => setConfirmForm({...confirmForm, notes: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowConfirmModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleConfirmPayment} style={{ background: '#059669' }}>
                <CheckCircle size={18} /> Confirm Payment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REFUND MODAL */}
      {showRefundModal && selectedPayment && (
        <div className="modal-overlay" onClick={() => setShowRefundModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Refund Payment</h2>
              <button className="close-btn" onClick={() => setShowRefundModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem',
                background: '#fef3c7',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <AlertCircle size={24} color="#92400e" />
                <div>
                  <p style={{ margin: 0, fontWeight: '500', color: '#92400e' }}>
                    Refunding payment #{selectedPayment.id}
                  </p>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.9rem', color: '#92400e' }}>
                    Original amount: {formatCurrency(selectedPayment.amount)}
                  </p>
                </div>
              </div>

              <div className="form-group">
                <label>Refund Amount (XAF) *</label>
                <input
                  type="number"
                  min="0"
                  max={selectedPayment.amount}
                  step="0.01"
                  value={refundForm.refundAmount}
                  onChange={(e) => setRefundForm({...refundForm, refundAmount: parseFloat(e.target.value) || 0})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Reason *</label>
                <textarea
                  rows="3"
                  placeholder="Enter refund reason..."
                  value={refundForm.reason}
                  onChange={(e) => setRefundForm({...refundForm, reason: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowRefundModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleRefundPayment}
                style={{ background: '#4f46e5' }}
              >
                <RotateCcw size={18} /> Process Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STATISTICS MODAL */}
      {showStatsModal && statistics && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h2>Payment Statistics</h2>
              <button className="close-btn" onClick={() => setShowStatsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <h3 style={{ marginBottom: '1rem' }}>Overall Statistics</h3>
              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: '2rem' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#d1fae5' }}>
                    <DollarSign size={24} color="#059669" />
                  </div>
                  <div className="stat-content">
                    <h3>{formatCurrency(statistics.totalRevenue || 0)}</h3>
                    <p>Total Revenue</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#dbeafe' }}>
                    <Activity size={24} color="#2563eb" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.totalPayments || 0}</h3>
                    <p>Total Payments</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e8f5e9' }}>
                    <CheckCircle size={24} color="#4caf50" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.completedPayments || 0}</h3>
                    <p>Completed</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fff3e0' }}>
                    <Clock size={24} color="#ff9800" />
                  </div>
                  <div className="stat-content">
                    <h3>{statistics.pendingPayments || 0}</h3>
                    <p>Pending</p>
                  </div>
                </div>
              </div>

              {methodStats.length > 0 && (
                <>
                  <h3 style={{ marginBottom: '1rem' }}>By Payment Method</h3>
                  <div className="table-container">
                    <table className="orders-table">
                      <thead>
                        <tr>
                          <th>Method</th>
                          <th>Count</th>
                          <th>Total Amount</th>
                          <th>Average</th>
                        </tr>
                      </thead>
                      <tbody>
                        {methodStats.map((stat, index) => (
                          <tr key={index}>
                            <td>{getPaymentMethodBadge(stat.paymentMethod)}</td>
                            <td><strong>{stat.count}</strong></td>
                            <td><strong style={{ color: '#059669' }}>{formatCurrency(stat.totalAmount)}</strong></td>
                            <td>{formatCurrency(stat.averageAmount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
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

      {/* REVENUE REPORT MODAL */}
      {showRevenueModal && (
        <div className="modal-overlay" onClick={() => setShowRevenueModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Revenue Report</h2>
              <button className="close-btn" onClick={() => setShowRevenueModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Start Date *</label>
                  <input
                    type="datetime-local"
                    value={revenueForm.startDate}
                    onChange={(e) => setRevenueForm({...revenueForm, startDate: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>End Date *</label>
                  <input
                    type="datetime-local"
                    value={revenueForm.endDate}
                    onChange={(e) => setRevenueForm({...revenueForm, endDate: e.target.value})}
                    required
                  />
                </div>
              </div>

              <button 
                className="btn btn-primary" 
                onClick={handleGenerateRevenue}
                style={{ width: '100%', marginTop: '1rem' }}
              >
                <BarChart3 size={18} /> Generate Report
              </button>

              {revenueReport && (
                <div style={{ 
                  marginTop: '2rem',
                  padding: '1.5rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '2px solid #e2e8f0'
                }}>
                  <h3 style={{ marginBottom: '1rem' }}>Revenue Summary</h3>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <strong>Total Revenue:</strong>
                    <span style={{ 
                      marginLeft: '0.5rem',
                      color: '#059669',
                      fontSize: '1.3rem',
                      fontWeight: '700'
                    }}>
                      {formatCurrency(revenueReport.totalRevenue || 0)}
                    </span>
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Total Payments:</strong> {revenueReport.totalPayments || 0}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Completed:</strong> {revenueReport.completedPayments || 0}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Average Payment:</strong> {formatCurrency(revenueReport.averagePayment || 0)}
                  </div>
                  {revenueReport.refundedAmount > 0 && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
                      <strong style={{ color: '#dc2626' }}>Refunded Amount:</strong>
                      <span style={{ marginLeft: '0.5rem', color: '#dc2626', fontWeight: '600' }}>
                        {formatCurrency(revenueReport.refundedAmount)}
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => {
                setShowRevenueModal(false);
                setRevenueReport(null);
                setRevenueForm({ startDate: '', endDate: '' });
              }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentManagement;