import React, { useState, useEffect, useCallback } from 'react';
import CustomerLayout from './layouts/CustomerLayout';


import {
  Search,
  Filter,
  Eye,
  Download,
  RefreshCw,
  CreditCard,
  DollarSign,
  CheckCircle,
  Droplets,
  XCircle,
  Clock,
  TrendingUp,
  Calendar,
  User,
  FileText,
  AlertCircle,
  Check,
  X,
  BarChart3,
  Smartphone,
  Building,
  Banknote,
  RotateCcw,
  Hash,
  Activity,
  Package,
  Printer,
  Receipt,
  ExternalLink,
  Copy,
  Shield,
  ArrowDown,
  History,
  Layers,
  PieChart,
  Award,
  Target,
  Zap,
  Bell,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  ArrowRight,
  FileCheck,
  BadgeCheck,
  QrCode,
  CalendarDays,
  Info  // ← AJOUTEZ CETTE LIGNE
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

const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};






const customerPaymentAPI = {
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

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // Get all payments for current user
  getMyPayments: async (page = 0, size = 10, params = {}) => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');

    const queryParams = new URLSearchParams({
      page,
      size,
      ...params
    }).toString();

    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/user/${user.id}?${queryParams}`
    );
    return response.json();
  },

  // Get payment by ID
  getPaymentById: async (id) => {
    const response = await customerPaymentAPI.fetchWithAuth(`${API_BASE_URL}/payments/${id}`);
    return response.json();
  },

  // Get payment statistics for user
  getMyPaymentStatistics: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');

    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/user/${user.id}/statistics`
    );
    return response.json();
  },

  // Download payment receipt as PDF
  downloadReceipt: async (paymentId) => {
    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/${paymentId}/receipt`,
      {
        headers: {
          'Accept': 'application/pdf'
        }
      }
    );
    return response.blob();
  },

  // Generate payment proof
  generateProof: async (paymentId) => {
    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/${paymentId}/proof`
    );
    return response.json();
  },

  // Report payment issue
  reportIssue: async (paymentId, issueData) => {
    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/${paymentId}/report-issue`,
      {
        method: 'POST',
        body: JSON.stringify(issueData)
      }
    );
    return response.json();
  },

  // Get payment methods
  getPaymentMethods: async () => {
    const response = await customerPaymentAPI.fetchWithAuth(`${API_BASE_URL}/payment-methods`);
    return response.json();
  },

  // Create new payment
  createPayment: async (paymentData) => {
    const response = await customerPaymentAPI.fetchWithAuth(`${API_BASE_URL}/payments`, {
      method: 'POST',
      body: JSON.stringify(paymentData)
    });
    return response.json();
  },

  // Get recent transactions
  getRecentTransactions: async (limit = 5) => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');

    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/payments/user/${user.id}/recent?limit=${limit}`
    );
    return response.json();
  },

  // Get unpaid orders for the current user
  getUnpaidOrders: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');

    const response = await customerPaymentAPI.fetchWithAuth(
      `${API_BASE_URL}/orders/my-orders?page=0&size=100&sortBy=createdAt&sortDir=DESC`
    );
    
    const data = await response.json();
    
    if (data.success) {
      const orders = data.data?.content || data.data || [];
      // Filter only unpaid orders (payment status is not 'paid' or 'completed')
      return orders.filter(order => 
        order.paymentStatus !== 'paid' && 
        order.paymentStatus !== 'completed' &&
        order.status !== 'cancelled'
      );
    }
    return [];
  }
};















const CustomerPayment = () => {
  const [payments, setPayments] = useState([]);
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [unpaidOrders, setUnpaidOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStatisticsModal, setShowStatisticsModal] = useState(false);
  
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [paymentStatistics, setPaymentStatistics] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Form states
  const [reportForm, setReportForm] = useState({
    issueType: 'technical',
    description: '',
    contactEmail: '',
    contactPhone: ''
  });




// Remplacez le createForm state par:

const [createForm, setCreateForm] = useState({
  orderId: '',
  orderNumber: '',
  amount: '',
  paymentMethod: 'cash',
  notes: '',
  selectedOrder: null  // Nouvel ajout pour stocker l'ordre sélectionné
});

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
    setReportForm(prev => ({
      ...prev,
      contactEmail: user.email || '',
      contactPhone: user.phoneNumber || ''
    }));
  }, []);

  const fetchMyPayments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await customerPaymentAPI.getMyPayments(page, size, {
        sortBy: 'createdAt',
        sortDir: 'DESC'
      });
      
      if (response.success) {
        const paymentsData = response.data?.content || response.data || [];
        const total = response.data?.totalElements || paymentsData.length;
        
        setPayments(paymentsData);
        setFilteredPayments(paymentsData);
        setTotalPages(response.data?.totalPages || 1);
        setTotalPayments(total);
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setPayments([]);
      setFilteredPayments([]);
    } finally {
      setLoading(false);
    }
  }, [page, size]);

  const fetchPaymentStatistics = async () => {
    try {
      const response = await customerPaymentAPI.getMyPaymentStatistics();
      if (response.success) {
        setPaymentStatistics(response.data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };




  // Ajoutez cette fonction après fetchRecentTransactions (ligne ~337):

const fetchUnpaidOrders = async () => {
  try {
    const orders = await customerPaymentAPI.getUnpaidOrders();
    setUnpaidOrders(orders || []);
  } catch (error) {
    console.error('Error fetching unpaid orders:', error);
    setUnpaidOrders([]);
  }
};
  const fetchPaymentMethods = async () => {
    try {
      const response = await customerPaymentAPI.getPaymentMethods();
      if (response.success) {
        setPaymentMethods(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching payment methods:', error);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const response = await customerPaymentAPI.getRecentTransactions(5);
      if (response.success) {
        setRecentTransactions(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching recent transactions:', error);
    }
  };

// Modifiez le useEffect existant (ligne ~340) pour inclure fetchUnpaidOrders:

useEffect(() => {
  if (currentUser) {
    fetchMyPayments();
    fetchPaymentStatistics();
    fetchPaymentMethods();
    fetchRecentTransactions();
    fetchUnpaidOrders(); // Ajoutez cette ligne
  }
}, [currentUser, fetchMyPayments]);

  const filterPayments = useCallback(() => {
    let filtered = [...payments];

    if (searchTerm) {
      filtered = filtered.filter(payment =>
        payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        payment.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (payment.amount?.toString() || '').includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(payment => payment.status === statusFilter);
    }

    if (methodFilter !== 'all') {
      filtered = filtered.filter(payment => payment.paymentMethod === methodFilter);
    }

    if (dateRange.start && dateRange.end) {
      const start = new Date(dateRange.start);
      const end = new Date(dateRange.end);
      filtered = filtered.filter(payment => {
        const paymentDate = new Date(payment.createdAt);
        return paymentDate >= start && paymentDate <= end;
      });
    }

    setFilteredPayments(filtered);
  }, [payments, searchTerm, statusFilter, methodFilter, dateRange]);

  useEffect(() => {
    filterPayments();
  }, [filterPayments]);

  const handleViewDetails = async (payment) => {
    try {
      const response = await customerPaymentAPI.getPaymentById(payment.id);
      if (response.success) {
        setSelectedPayment(response.data);
        setShowDetailsModal(true);
      }
    } catch (error) {
      console.error('Error fetching payment details:', error);
      alert('Failed to load payment details');
    }
  };





const handleDownloadReceipt = async (payment) => {
  try {
    const token = getAuthToken();
    
    if (!token) {
      alert('Authentication required - Please login');
      return;
    }

    // Fetch the PDF as a blob
    const response = await fetch(`${API_BASE_URL}/payments/${payment.id}/receipt`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/pdf'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to download receipt: ${response.status}`);
    }

    // Get the PDF as a blob
    const blob = await response.blob();
    
    // Create a download link
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `La-Rosee-Receipt-${payment.transactionId || payment.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    
    // Cleanup
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    alert('Receipt downloaded successfully!');
  } catch (error) {
    console.error('Error downloading receipt:', error);
    alert('Failed to download receipt: ' + error.message);
  }
};






  const handleGenerateProof = async (payment) => {
    try {
      const response = await customerPaymentAPI.generateProof(payment.id);
      if (response.success) {
        setSelectedPayment(payment);
        setShowReceiptModal(true);
      } else {
        alert('Failed to generate payment proof');
      }
    } catch (error) {
      console.error('Error generating proof:', error);
      alert('Failed to generate payment proof: ' + error.message);
    }
  };

  const handleReportIssue = (payment) => {
    setSelectedPayment(payment);
    setReportForm({
      issueType: 'technical',
      description: '',
      contactEmail: currentUser?.email || '',
      contactPhone: currentUser?.phoneNumber || ''
    });
    setShowReportModal(true);
  };




  // Ajoutez cette fonction avant handleCreatePayment (ligne ~467):

const handleOrderSelection = (orderId) => {
  if (!orderId) {
    setCreateForm({
      orderId: '',
      orderNumber: '',
      amount: '',
      paymentMethod: 'cash',
      notes: '',
      selectedOrder: null
    });
    return;
  }

  const selectedOrder = unpaidOrders.find(order => order.id === parseInt(orderId));
  
  if (selectedOrder) {
    setCreateForm(prev => ({
      ...prev,
      orderId: selectedOrder.id.toString(),
      orderNumber: selectedOrder.orderNumber,
      amount: selectedOrder.totalAmount.toString(),
      selectedOrder: selectedOrder
    }));
  }
};
  const handleSubmitReport = async () => {
    try {
      if (!reportForm.description.trim()) {
        alert('Please describe the issue');
        return;
      }

      const response = await customerPaymentAPI.reportIssue(selectedPayment.id, reportForm);
      if (response.success) {
        alert('Issue reported successfully! We will contact you soon.');
        setShowReportModal(false);
      } else {
        alert(response.message || 'Failed to report issue');
      }
    } catch (error) {
      console.error('Error reporting issue:', error);
      alert('Failed to report issue: ' + error.message);
    }
  };





  

// Remplacez la fonction handleCreatePayment existante (ligne ~467) par:

const handleCreatePayment = async () => {
  try {
    if (!createForm.orderId || !createForm.amount) {
      alert('Please select an order');
      return;
    }

    const paymentData = {
      orderId: parseInt(createForm.orderId),
      amount: parseFloat(createForm.amount),
      paymentMethod: createForm.paymentMethod,
      notes: createForm.notes || ''
    };

    const response = await customerPaymentAPI.createPayment(paymentData);
    if (response.success) {
      alert('Payment created successfully!');
      setShowCreateModal(false);
      setCreateForm({
        orderId: '',
        orderNumber: '',
        amount: '',
        paymentMethod: 'cash',
        notes: '',
        selectedOrder: null
      });
      fetchMyPayments();
      fetchRecentTransactions();
      fetchUnpaidOrders(); // Rafraîchir la liste des commandes impayées
    } else {
      alert(response.message || 'Failed to create payment');
    }
  } catch (error) {
    console.error('Error creating payment:', error);
    alert('Failed to create payment: ' + error.message);
  }
};











  const handleExportPayments = () => {
    const csvContent = convertToCSV(filteredPayments);
    downloadCSV(csvContent, `my-payments_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['Transaction ID', 'Order Number', 'Amount', 'Payment Method', 'Status', 'Date', 'Paid At'];
    const rows = data.map(payment => [
      payment.transactionId || 'N/A',
      payment.orderNumber || 'N/A',
      formatCurrency(payment.amount),
      payment.paymentMethod,
      payment.status,
      formatDate(payment.createdAt),
      payment.paidAt ? formatDate(payment.paidAt) : 'N/A'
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
      completed: '#10b981',
      pending: '#f59e0b',
      failed: '#ef4444',
      refunded: '#8b5cf6',
      cancelled: '#6b7280'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      completed: <CheckCircle size={18} />,
      pending: <Clock size={18} />,
      failed: <XCircle size={18} />,
      refunded: <RotateCcw size={18} />,
      cancelled: <X size={18} />
    };
    return icons[status] || <AlertCircle size={18} />;
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'cash':
        return <Banknote size={18} color="#059669" />;
      case 'mobile-money':
        return <Smartphone size={18} color="#3b82f6" />;
      case 'credit-card':
        return <CreditCard size={18} color="#8b5cf6" />;
      case 'bank-transfer':
        return <Building size={18} color="#f59e0b" />;
      default:
        return <CreditCard size={18} color="#6b7280" />;
    }
  };

  const getPaymentMethodColor = (method) => {
    switch (method) {
      case 'cash': return '#059669';
      case 'mobile-money': return '#3b82f6';
      case 'credit-card': return '#8b5cf6';
      case 'bank-transfer': return '#f59e0b';
      default: return '#6b7280';
    }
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
    if (!amount) return '0 FCFA';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    });
  };

  // ============= MAIN CONTENT COMPONENT =============
  const PaymentsContent = () => {
    if (!currentUser) {
      return (
        <div className="loading-screen">
          <div>Please login to view your payments</div>
          <button 
            className="btn btn-primary"
            onClick={() => window.location.href = '/login'}
          >
            Go to Login
          </button>
        </div>
      );
    }

    if (loading) {
      return (
        <div className="loading-screen">
          <div className="payment-spinner"></div>
          <div>Loading your payments...</div>
        </div>
      );
    }

    return (
      <>
        {/* Header */}

<div className="page-header">
  <div className="header-left">
    <div className="company-logo-header">
      <div className="logo-circle">
        <Droplets size={28} color="#00A8E8" />
      </div>
      <div>
        <h1>My Payments</h1>
        <p>Manage and track all your payment transactions</p>
      </div>
    </div>
    <div className="customer-welcome">
      <div className="welcome-badge">
        <User size={16} />
        <span>Welcome, {currentUser?.firstName || 'Customer'}!</span>
      </div>
    </div>
  </div>
  <div className="header-actions">
    <button className="btn btn-outline" onClick={handleExportPayments}>
      <Download size={18} /> Export CSV
    </button>
    <button className="btn btn-outline" onClick={() => setShowStatisticsModal(true)}>
      <BarChart3 size={18} /> Statistics
    </button>
    <button className="btn btn-secondary" onClick={fetchMyPayments}>
      <RefreshCw size={18} /> Refresh
    </button>
    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
      <CreditCard size={18} /> New Payment
    </button>
  </div>
</div>








        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              <DollarSign size={24} color="#3b82f6" />
            </div>
            <div className="stat-content">
              <h3>{totalPayments}</h3>
              <p>Total Payments</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#d1fae5' }}>
              <CheckCircle size={24} color="#10b981" />
            </div>
            <div className="stat-content">
              <h3>
                {payments.filter(p => p.status === 'completed').length}
              </h3>
              <p>Completed</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <Clock size={24} color="#f59e0b" />
            </div>
            <div className="stat-content">
              <h3>
                {payments.filter(p => p.status === 'pending').length}
              </h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fee2e2' }}>
              <XCircle size={24} color="#ef4444" />
            </div>
            <div className="stat-content">
              <h3>
                {payments.filter(p => p.status === 'failed').length}
              </h3>
              <p>Failed</p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        {recentTransactions.length > 0 && (
          <div className="recent-transactions">
            <h2>Recent Transactions</h2>
            <div className="transactions-grid">
              {recentTransactions.map((transaction, index) => (
                <div key={index} className="transaction-card">
                  <div className="transaction-header">
                    {getPaymentMethodIcon(transaction.paymentMethod)}
                    <div className="transaction-info">
                      <div className="transaction-id">{transaction.transactionId}</div>
                      <div className="transaction-date">{formatDate(transaction.createdAt)}</div>
                    </div>
                    <div className={`status-badge status-${transaction.status}`}>
                      {getStatusIcon(transaction.status)}
                      <span>{transaction.status}</span>
                    </div>
                  </div>
                  <div className="transaction-body">
                    <div className="transaction-amount">
                      {formatCurrency(transaction.amount)}
                    </div>
                    <div className="transaction-order">
                      Order: <strong>{transaction.orderNumber}</strong>
                    </div>
                    <div className="transaction-actions">
                      <button 
                        className="btn-icon" 
                        onClick={() => handleViewDetails(transaction)}
                      >
                        <Eye size={16} />
                      </button>
                      <button 
                        className="btn-icon" 
                        onClick={() => handleDownloadReceipt(transaction)}
                      >
                        <Download size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="filters-section">
          <div className="search-box">
            <Search className="search-icon" size={20} />
            <input
              type="text"
              placeholder="Search by transaction ID, order number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <select value={methodFilter} onChange={(e) => setMethodFilter(e.target.value)}>
            <option value="all">All Methods</option>
            <option value="cash">Cash</option>
            <option value="mobile-money">Mobile Money</option>
            <option value="credit-card">Credit Card</option>
            <option value="bank-transfer">Bank Transfer</option>
          </select>
          <input
            type="date"
            value={dateRange.start}
            onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
            placeholder="From date"
          />
          <input
            type="date"
            value={dateRange.end}
            onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
            placeholder="To date"
          />
          <button className="btn btn-outline" onClick={() => {
            setSearchTerm('');
            setStatusFilter('all');
            setMethodFilter('all');
            setDateRange({ start: '', end: '' });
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
              <p>You haven't made any payments yet. Payments will appear here after you complete orders.</p>
              <button className="btn btn-primary" onClick={() => window.location.href = '/customer/orders'}>
                View My Orders
              </button>
            </div>
          ) : (
            <table className="payments-table">
              <thead>
                <tr>
                  <th>Transaction ID</th>
                  <th>Order Number</th>
                  <th>Amount</th>
                  <th>Payment Method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => (
                  <tr key={payment.id}>
                    <td>
                      <div className="transaction-cell">
                        <Hash size={16} />
                        <strong>{payment.transactionId || 'N/A'}</strong>
                        <button 
                          className="btn-icon copy-btn"
                          onClick={() => copyToClipboard(payment.transactionId)}
                          title="Copy Transaction ID"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="order-cell">
                        <Package size={16} />
                        <span>{payment.orderNumber || 'N/A'}</span>
                      </div>
                    </td>
                    <td>
                      <strong className="amount">{formatCurrency(payment.amount)}</strong>
                    </td>
                    <td>
                      <div className="method-cell">
                        {getPaymentMethodIcon(payment.paymentMethod)}
                        <span>{payment.paymentMethod.replace('-', ' ').toUpperCase()}</span>
                      </div>
                    </td>
                    <td>
                      <div className="status-badge" style={{ 
                        background: `${getStatusColor(payment.status)}20`, 
                        color: getStatusColor(payment.status),
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.375rem 0.875rem',
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: '500'
                      }}>
                        {getStatusIcon(payment.status)}
                        <span>{payment.status}</span>
                      </div>
                    </td>
                    <td className="date">{formatDate(payment.createdAt)}</td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          onClick={() => handleViewDetails(payment)} 
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleDownloadReceipt(payment)} 
                          title="Download Receipt"
                        >
                          <Download size={16} />
                        </button>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleGenerateProof(payment)} 
                          title="Generate Proof"
                        >
                          <FileCheck size={16} />
                        </button>
                        {payment.status === 'failed' && (
                          <button 
                            className="btn-icon warning" 
                            onClick={() => handleReportIssue(payment)} 
                            title="Report Issue"
                          >
                            <AlertCircle size={16} />
                          </button>
                        )}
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
              Page {page + 1} of {totalPages} ({totalPayments} total payments)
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

        {/* Payment Details Modal */}
        {showDetailsModal && selectedPayment && (
          <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Payment Details</h2>
                <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="payment-details-grid">
                  {/* Basic Information */}
                  <div className="details-section">
                    <h3><CreditCard size={18} /> Payment Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">Transaction ID:</span>
                      <span className="detail-value">
                        {selectedPayment.transactionId || 'N/A'}
                        <button 
                          className="copy-icon"
                          onClick={() => copyToClipboard(selectedPayment.transactionId)}
                        >
                          <Copy size={14} />
                        </button>
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Order Number:</span>
                      <span className="detail-value">{selectedPayment.orderNumber || 'N/A'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Amount:</span>
                      <span className="detail-value amount">{formatCurrency(selectedPayment.amount)}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Payment Method:</span>
                      <span className="detail-value method">
                        {getPaymentMethodIcon(selectedPayment.paymentMethod)}
                        {selectedPayment.paymentMethod.replace('-', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Status:</span>
                      <span className="detail-value">
                        <div className="status-badge" style={{ 
                          background: `${getStatusColor(selectedPayment.status)}20`, 
                          color: getStatusColor(selectedPayment.status)
                        }}>
                          {getStatusIcon(selectedPayment.status)}
                          {selectedPayment.status}
                        </div>
                      </span>
                    </div>
                  </div>

                  {/* Timestamps */}
                  <div className="details-section">
                    <h3><Clock size={18} /> Timestamps</h3>
                    <div className="detail-row">
                      <span className="detail-label">Created:</span>
                      <span className="detail-value">{formatDate(selectedPayment.createdAt)}</span>
                    </div>
                    {selectedPayment.paidAt && (
                      <div className="detail-row">
                        <span className="detail-label">Paid At:</span>
                        <span className="detail-value">{formatDate(selectedPayment.paidAt)}</span>
                      </div>
                    )}
                    {selectedPayment.updatedAt && (
                      <div className="detail-row">
                        <span className="detail-label">Updated:</span>
                        <span className="detail-value">{formatDate(selectedPayment.updatedAt)}</span>
                      </div>
                    )}
                  </div>

                  {/* Payment Method Details */}
                  {selectedPayment.paymentMethod === 'mobile-money' && (
                    <div className="details-section">
                      <h3><Smartphone size={18} /> Mobile Money Details</h3>
                      {selectedPayment.mobileMoneyNumber && (
                        <div className="detail-row">
                          <span className="detail-label">Phone Number:</span>
                          <span className="detail-value">{selectedPayment.mobileMoneyNumber}</span>
                        </div>
                      )}
                      {selectedPayment.mobileMoneyProvider && (
                        <div className="detail-row">
                          <span className="detail-label">Provider:</span>
                          <span className="detail-value">{selectedPayment.mobileMoneyProvider}</span>
                        </div>
                      )}
                      {selectedPayment.mobileMoneyTransactionId && (
                        <div className="detail-row">
                          <span className="detail-label">Provider TXN ID:</span>
                          <span className="detail-value">{selectedPayment.mobileMoneyTransactionId}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedPayment.paymentMethod === 'credit-card' && (
                    <div className="details-section">
                      <h3><CreditCard size={18} /> Card Details</h3>
                      {selectedPayment.cardType && (
                        <div className="detail-row">
                          <span className="detail-label">Card Type:</span>
                          <span className="detail-value">{selectedPayment.cardType}</span>
                        </div>
                      )}
                      {selectedPayment.cardLastFourDigits && (
                        <div className="detail-row">
                          <span className="detail-label">Card Number:</span>
                          <span className="detail-value">**** **** **** {selectedPayment.cardLastFourDigits}</span>
                        </div>
                      )}
                      {selectedPayment.cardHolderName && (
                        <div className="detail-row">
                          <span className="detail-label">Card Holder:</span>
                          <span className="detail-value">{selectedPayment.cardHolderName}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedPayment.paymentMethod === 'bank-transfer' && (
                    <div className="details-section">
                      <h3><Building size={18} /> Bank Transfer Details</h3>
                      {selectedPayment.bankName && (
                        <div className="detail-row">
                          <span className="detail-label">Bank:</span>
                          <span className="detail-value">{selectedPayment.bankName}</span>
                        </div>
                      )}
                      {selectedPayment.accountHolder && (
                        <div className="detail-row">
                          <span className="detail-label">Account Holder:</span>
                          <span className="detail-value">{selectedPayment.accountHolder}</span>
                        </div>
                      )}
                      {selectedPayment.bankReference && (
                        <div className="detail-row">
                          <span className="detail-label">Reference:</span>
                          <span className="detail-value">{selectedPayment.bankReference}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {selectedPayment.paymentMethod === 'cash' && (
                    <div className="details-section">
                      <h3><Banknote size={18} /> Cash Details</h3>
                      {selectedPayment.cashReceived && (
                        <div className="detail-row">
                          <span className="detail-label">Cash Received:</span>
                          <span className="detail-value">{formatCurrency(selectedPayment.cashReceived)}</span>
                        </div>
                      )}
                      {selectedPayment.changeAmount && (
                        <div className="detail-row">
                          <span className="detail-label">Change Given:</span>
                          <span className="detail-value">{formatCurrency(selectedPayment.changeAmount)}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Notes */}
                  {selectedPayment.notes && (
                    <div className="details-section full-width">
                      <h3><FileText size={18} /> Notes</h3>
                      <div className="notes-content">{selectedPayment.notes}</div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                  Close
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={() => handleDownloadReceipt(selectedPayment)}
                >
                  <Download size={18} /> Download Receipt
                </button>
                <button 
                  className="btn btn-secondary" 
                  onClick={() => handleGenerateProof(selectedPayment)}
                >
                  <Printer size={18} /> Print Proof
                </button>
              </div>
            </div>
          </div>
        )}









{/* Receipt/Proof Modal */}
{showReceiptModal && selectedPayment && (
  <div className="modal-overlay" onClick={() => setShowReceiptModal(false)}>
    <div className="modal receipt-modal" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header receipt-header-blue">
        <div className="receipt-company-brand">
          <div className="receipt-logo">
            <Droplets size={36} color="#ffffff" />
          </div>
          <div>
            <h2>La Rosée Minérale Naturelle</h2>
            <p>Official Payment Receipt</p>
          </div>
        </div>
        <button className="close-btn" onClick={() => setShowReceiptModal(false)}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">
        <div className="receipt-container">
          {/* Watermark Background */}
          <div className="watermark">
            <Droplets size={120} opacity="0.03" />
          </div>

          {/* Receipt Content */}
          <div className="receipt-content">
            <div className="receipt-header-info">
              <div className="receipt-id">
                <span>Receipt No:</span>
                <strong>RCT-{selectedPayment.transactionId}</strong>
              </div>
              <div className="receipt-date">
                <span>Date:</span>
                <strong>{formatDate(selectedPayment.paidAt || selectedPayment.createdAt)}</strong>
              </div>
            </div>

            <div className="receipt-divider"></div>

            {/* Payment Details */}
            <div className="receipt-section">
              <h3><CreditCard size={18} /> Payment Information</h3>
              <div className="receipt-row">
                <span>Transaction ID:</span>
                <span className="transaction-id">{selectedPayment.transactionId}</span>
              </div>
              <div className="receipt-row">
                <span>Order Number:</span>
                <span className="order-number">{selectedPayment.orderNumber}</span>
              </div>
              <div className="receipt-row">
                <span>Customer:</span>
                <span>{currentUser?.firstName} {currentUser?.lastName}</span>
              </div>
              <div className="receipt-row">
                <span>Email:</span>
                <span>{currentUser?.email}</span>
              </div>
            </div>

            <div className="receipt-section">
              <h3><DollarSign size={18} /> Payment Details</h3>
              <div className="receipt-row">
                <span>Payment Method:</span>
                <span className="payment-method">
                  {getPaymentMethodIcon(selectedPayment.paymentMethod)}
                  {selectedPayment.paymentMethod.replace('-', ' ').toUpperCase()}
                </span>
              </div>
              <div className="receipt-row">
                <span>Status:</span>
                <span className={`status-badge status-${selectedPayment.status}`}>
                  {getStatusIcon(selectedPayment.status)}
                  {selectedPayment.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Amount Section */}
            <div className="receipt-amount-section">
              <div className="amount-row">
                <span>Amount Paid:</span>
                <strong className="amount">{formatCurrency(selectedPayment.amount)}</strong>
              </div>
              
              {selectedPayment.paymentMethod === 'cash' && selectedPayment.cashReceived && (
                <>
                  <div className="receipt-row">
                    <span>Cash Received:</span>
                    <span>{formatCurrency(selectedPayment.cashReceived)}</span>
                  </div>
                  <div className="receipt-row">
                    <span>Change Given:</span>
                    <span>{formatCurrency(selectedPayment.changeAmount)}</span>
                  </div>
                </>
              )}
            </div>

            <div className="receipt-divider"></div>

            {/* QR Code and Verification */}
            <div className="verification-section">
              <div className="qr-code-container">
                <div className="qr-placeholder">
                  <QrCode size={80} color="#00A8E8" />
                </div>
                <div className="verification-info">
                  <p><strong>Verification Code:</strong></p>
                  <p className="verification-code">{selectedPayment.transactionId}</p>
                  <p>Scan QR code to verify</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="receipt-footer">
              <p className="thank-you">Thank you for choosing La Rosée Minérale Naturelle!</p>
              <p className="footer-note">Pure natural mineral water for your wellness and vitality</p>
              <div className="contact-info">
                <p>📞 +235 XX XX XX XX | 📧 support@larosee.com</p>
                <p>📍 Address: [Your Business Address]</p>
              </div>
              <div className="official-stamp">
                <div className="stamp-circle">
                  <CheckCircle size={24} />
                </div>
                <span>OFFICIAL RECEIPT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn btn-outline" onClick={() => setShowReceiptModal(false)}>
          Close
        </button>
        <button 
          className="btn btn-primary" 
          onClick={() => handleDownloadReceipt(selectedPayment)}
        >
          <Download size={18} /> Download PDF
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => window.print()}
        >
          <Printer size={18} /> Print Receipt
        </button>
      </div>
    </div>
  </div>
)}

        {/* Report Issue Modal */}
        {showReportModal && selectedPayment && (
          <div className="modal-overlay" onClick={() => setShowReportModal(false)}>
            <div className="modal small" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Report Payment Issue</h2>
                <button className="close-btn" onClick={() => setShowReportModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="alert warning">
                  <AlertCircle size={20} />
                  <div>
                    <strong>Report an issue with payment</strong>
                    <p>Transaction ID: {selectedPayment.transactionId}</p>
                    <p>Amount: {formatCurrency(selectedPayment.amount)}</p>
                  </div>
                </div>

                <div className="form-group">
                  <label>Issue Type *</label>
                  <select
                    value={reportForm.issueType}
                    onChange={(e) => setReportForm(prev => ({ ...prev, issueType: e.target.value }))}
                  >
                    <option value="technical">Technical Issue</option>
                    <option value="refund">Request Refund</option>
                    <option value="dispute">Payment Dispute</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea
                    rows="4"
                    placeholder="Please describe the issue in detail..."
                    value={reportForm.description}
                    onChange={(e) => setReportForm(prev => ({ ...prev, description: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Contact Email *</label>
                  <input
                    type="email"
                    value={reportForm.contactEmail}
                    onChange={(e) => setReportForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Contact Phone</label>
                  <input
                    type="tel"
                    value={reportForm.contactPhone}
                    onChange={(e) => setReportForm(prev => ({ ...prev, contactPhone: e.target.value }))}
                    placeholder="+235 XX XX XX XX"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline" onClick={() => setShowReportModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleSubmitReport}
                  disabled={!reportForm.description.trim() || !reportForm.contactEmail.trim()}
                >
                  <Check size={18} /> Submit Report
                </button>
              </div>
            </div>
          </div>
        )}






{showCreateModal && (
  <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
    <div className="modal" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header">
        <h2>Create New Payment</h2>
        <button className="close-btn" onClick={() => setShowCreateModal(false)}>
          <X size={20} />
        </button>
      </div>
      <div className="modal-body">
        <div className="alert info">
          <Info size={20} />
          <p>Select an unpaid order to create a payment.</p>
        </div>

        <div className="form-group">
          <label>Select Unpaid Order *</label>
          <select
            value={createForm.orderId}
            onChange={(e) => handleOrderSelection(e.target.value)}
            required
          >
            <option value="">-- Select an Order --</option>
            {unpaidOrders.map((order) => (
              <option key={order.id} value={order.id}>
                {order.orderNumber} - {formatCurrency(order.totalAmount)} - {formatDate(order.createdAt)}
              </option>
            ))}
          </select>
          {unpaidOrders.length === 0 && (
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.5rem' }}>
              No unpaid orders available. All your orders are either paid or cancelled.
            </p>
          )}
        </div>

        {createForm.selectedOrder && (
          <>
            <div className="form-group">
              <label>Order Number</label>
              <input
                type="text"
                value={createForm.orderNumber}
                readOnly
                disabled
                style={{ backgroundColor: '#f8fafc', cursor: 'not-allowed' }}
              />
            </div>

            <div className="form-group">
              <label>Amount (XAF) *</label>
              <input
                type="text"
                value={formatCurrency(parseFloat(createForm.amount))}
                readOnly
                disabled
                style={{ 
                  backgroundColor: '#f8fafc', 
                  cursor: 'not-allowed',
                  fontWeight: '700',
                  fontSize: '1.1rem',
                  color: '#059669'
                }}
              />
            </div>

            {/* Informations supplémentaires de la commande */}
            <div className="order-info-card">
              <h4>Order Details</h4>
              <div className="order-info-grid">
                <div className="info-item">
                  <span className="label">Status:</span>
                  <span className="value">{createForm.selectedOrder.status}</span>
                </div>
                <div className="info-item">
                  <span className="label">Payment Status:</span>
                  <span className="value">{createForm.selectedOrder.paymentStatus}</span>
                </div>
                <div className="info-item">
                  <span className="label">Delivery Address:</span>
                  <span className="value">{createForm.selectedOrder.deliveryAddress}</span>
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Payment Method *</label>
              <select
                value={createForm.paymentMethod}
                onChange={(e) => setCreateForm(prev => ({ ...prev, paymentMethod: e.target.value }))}
              >
                <option value="cash">Cash</option>
                <option value="mobile-money">Mobile Money</option>
                <option value="credit-card">Credit Card</option>
                <option value="bank-transfer">Bank Transfer</option>
              </select>
            </div>

            <div className="form-group">
              <label>Notes (Optional)</label>
              <textarea
                rows="3"
                placeholder="Additional notes about this payment..."
                value={createForm.notes}
                onChange={(e) => setCreateForm(prev => ({ ...prev, notes: e.target.value }))}
              />
            </div>
          </>
        )}
      </div>
      <div className="modal-footer">
        <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
          Cancel
        </button>
        <button 
          className="btn btn-primary" 
          onClick={handleCreatePayment}
          disabled={!createForm.orderId || !createForm.amount}
        >
          <CreditCard size={18} /> Create Payment
        </button>
      </div>
    </div>
  </div>
)}




        {/* Statistics Modal */}
        {showStatisticsModal && paymentStatistics && (
          <div className="modal-overlay" onClick={() => setShowStatisticsModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Payment Statistics</h2>
                <button className="close-btn" onClick={() => setShowStatisticsModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="stats-modal-content">
                  {/* Summary Statistics */}
                  <div className="stats-summary">
                    <div className="stat-item">
                      <div className="stat-icon">
                        <DollarSign size={24} />
                      </div>
                      <div className="stat-content">
                        <h3>{formatCurrency(paymentStatistics.totalSpent || 0)}</h3>
                        <p>Total Spent</p>
                      </div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-icon">
                        <CheckCircle size={24} />
                      </div>
                      <div className="stat-content">
                        <h3>{paymentStatistics.successfulPayments || 0}</h3>
                        <p>Successful Payments</p>
                      </div>
                    </div>
                    <div className="stat-item">
                      <div className="stat-icon">
                        <Activity size={24} />
                      </div>
                      <div className="stat-content">
                        <h3>{paymentStatistics.averageTransaction || formatCurrency(0)}</h3>
                        <p>Average Transaction</p>
                      </div>
                    </div>
                  </div>

                  {/* Method Distribution */}
                  {paymentStatistics.methodDistribution && (
                    <div className="method-distribution">
                      <h3>Payment Methods</h3>
                      <div className="distribution-chart">
                        {paymentStatistics.methodDistribution.map((method, index) => (
                          <div key={index} className="method-bar">
                            <div className="method-label">
                              {getPaymentMethodIcon(method.method)}
                              <span>{method.method}</span>
                            </div>
                            <div className="bar-container">
                              <div 
                                className="bar-fill"
                                style={{ 
                                  width: `${method.percentage}%`,
                                  backgroundColor: getPaymentMethodColor(method.method)
                                }}
                              ></div>
                            </div>
                            <div className="method-stats">
                              <span>{method.count} payments</span>
                              <span>{formatCurrency(method.total)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Monthly Trend */}
                  {paymentStatistics.monthlyTrend && (
                    <div className="monthly-trend">
                      <h3>Monthly Spending Trend</h3>
                      <div className="trend-chart">
                        {paymentStatistics.monthlyTrend.map((month, index) => (
                          <div key={index} className="trend-bar">
                            <div className="trend-label">{month.month}</div>
                            <div className="bar-container">
                              <div 
                                className="bar-fill"
                                style={{ 
                                  height: `${(month.amount / paymentStatistics.maxMonthlyAmount) * 100}%`,
                                  backgroundColor: '#3b82f6'
                                }}
                              ></div>
                            </div>
                            <div className="trend-amount">{formatCurrency(month.amount)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-primary" onClick={() => setShowStatisticsModal(false)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  // ============= CUSTOM STYLES =============
  const customStyles = `
    .payments-management {
      animation: fadeIn 0.6s ease;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    /* Page Header */
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 2.5rem;
      flex-wrap: wrap;
      gap: 1.5rem;
    }

    .header-left h1 {
      font-size: 2.5rem;
      font-weight: 800;
      margin-bottom: 0.75rem;
      background: linear-gradient(135deg, #00A8E8, #003459);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .header-left p {
      color: #007EA7;
      font-size: 1.125rem;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2.5rem;
    }

    .stat-card {
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(12px);
      border-radius: 20px;
      padding: 1.5rem;
      box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 48px rgba(0, 168, 232, 0.2);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .stat-content h3 {
      font-size: 2rem;
      font-weight: 800;
      margin-bottom: 0.25rem;
      color: #003459;
    }

    .stat-content p {
      color: #007EA7;
      font-size: 0.95rem;
      font-weight: 500;
    }

    /* Recent Transactions */
    .recent-transactions {
      margin-bottom: 2.5rem;
    }

    .recent-transactions h2 {
      font-size: 1.5rem;
      margin-bottom: 1.5rem;
      color: #003459;
    }

    .transactions-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .transaction-card {
      background: #fff;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
      border: 1px solid #e2e8f0;
      transition: all 0.3s ease;
    }

    .transaction-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 168, 232, 0.15);
      border-color: #00A8E8;
    }

    .transaction-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #f1f5f9;
    }

    .transaction-info {
      flex: 1;
    }

    .transaction-id {
      font-weight: 600;
      color: #1e293b;
      font-size: 0.95rem;
    }

    .transaction-date {
      color: #64748b;
      font-size: 0.85rem;
    }

    .transaction-body {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .transaction-amount {
      font-size: 1.5rem;
      font-weight: 700;
      color: #059669;
    }

    .transaction-order {
      color: #64748b;
      font-size: 0.9rem;
    }

    .transaction-actions {
      display: flex;
      gap: 0.5rem;
    }

    /* Status Badges */
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.375rem 0.875rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .status-completed {
      background: #d1fae5;
      color: #059669;
    }

    .status-pending {
      background: #fef3c7;
      color: #d97706;
    }

    .status-failed {
      background: #fee2e2;
      color: #dc2626;
    }

    .status-refunded {
      background: #e0e7ff;
      color: #4f46e5;
    }

    /* Filters */
    .filters-section {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      align-items: center;
    }

    .search-box {
      flex: 1;
      min-width: 250px;
      position: relative;
    }

    .search-box .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #007EA7;
    }

    .search-box input {
      width: 100%;
      padding: 0.875rem 1rem 0.875rem 3rem;
      border: 2px solid rgba(0, 168, 232, 0.2);
      border-radius: 12px;
      background: #fff;
      font-size: 1rem;
      transition: all 0.3s ease;
      color: #003459;
    }

    .search-box input:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    .filters-section select,
    .filters-section input[type="date"] {
      padding: 0.875rem 1rem;
      border: 2px solid rgba(0, 168, 232, 0.2);
      border-radius: 12px;
      background: #fff;
      font-size: 1rem;
      color: #003459;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .filters-section select:focus,
    .filters-section input[type="date"]:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    /* Table Styles */
    .table-container {
      background: #fff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
      margin-bottom: 2rem;
    }

    .payments-table {
      width: 100%;
      border-collapse: collapse;
    }

    .payments-table th {
      text-align: left;
      padding: 1.25rem;
      font-weight: 700;
      color: #007EA7;
      font-size: 0.9rem;
      border-bottom: 2px solid rgba(0, 168, 232, 0.15);
      white-space: nowrap;
      background: rgba(232, 244, 248, 0.5);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .payments-table td {
      padding: 1.25rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.08);
      color: #003459;
    }

    .payments-table tbody tr {
      transition: all 0.3s ease;
    }

    .payments-table tbody tr:hover {
      background: rgba(0, 168, 232, 0.06);
    }

    .transaction-cell, .order-cell, .method-cell {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .copy-btn {
      opacity: 0.5;
      transition: opacity 0.3s ease;
    }

    .copy-btn:hover {
      opacity: 1;
    }

    .amount {
      color: #059669;
      font-weight: 700;
      font-size: 1.1rem;
    }

    .date {
      color: #64748b;
      white-space: nowrap;
    }

    /* Action Buttons */
    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    .btn-icon {
      background: none;
      border: none;
      padding: 0.5rem;
      cursor: pointer;
      color: #007EA7;
      transition: all 0.3s ease;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .btn-icon:hover {
      background: rgba(0, 168, 232, 0.1);
      color: #00A8E8;
    }

    .btn-icon.warning {
      color: #f59e0b;
    }

    .btn-icon.warning:hover {
      background: rgba(245, 158, 11, 0.1);
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #64748b;
    }

    .empty-state h3 {
      margin-top: 1rem;
      font-size: 1.5rem;
      color: #003459;
    }

    .empty-state p {
      margin-top: 0.5rem;
      margin-bottom: 2rem;
      opacity: 0.7;
    }

    /* Pagination */
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 1.5rem;
      margin-top: 2rem;
    }

    .page-info {
      color: #64748b;
      font-weight: 500;
    }

    /* Loading */
    .loading-screen {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2rem;
      padding: 4rem;
    }

    .payment-spinner {
      width: 50px;
      height: 50px;
      border: 3px solid rgba(0, 168, 232, 0.1);
      border-top-color: #00A8E8;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    /* Modals */
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 23, 31, 0.8);
      backdrop-filter: blur(8px);
      z-index: 2000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
    }

    .modal {
      background: #fff;
      border-radius: 24px;
      max-width: 1000px;
      width: 100%;
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 72px rgba(0, 0, 0, 0.3);
    }

    .modal.small {
      max-width: 500px;
    }

    .receipt-modal {
      max-width: 600px;
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2.5rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.15);
    }

    .modal-header h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #003459;
    }

    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #007EA7;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .close-btn:hover {
      background: rgba(0, 168, 232, 0.1);
      color: #00A8E8;
    }

    .modal-body {
      flex: 1;
      overflow-y: auto;
      padding: 2.5rem;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding: 2rem 2.5rem;
      border-top: 1px solid rgba(0, 168, 232, 0.15);
    }

    /* Payment Details */
    .payment-details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .details-section {
      padding: 1.5rem;
      background: rgba(232, 244, 248, 0.3);
      border-radius: 16px;
      border: 1px solid rgba(0, 168, 232, 0.15);
    }

    .details-section.full-width {
      grid-column: 1 / -1;
    }

    .details-section h3 {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      font-size: 1.125rem;
      color: #003459;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.1);
    }

    .detail-label {
      color: #64748b;
      font-weight: 500;
    }

    .detail-value {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      color: #1e293b;
    }

    .copy-icon {
      background: none;
      border: none;
      cursor: pointer;
      color: #64748b;
      padding: 0.25rem;
      border-radius: 4px;
      transition: all 0.3s ease;
    }

    .copy-icon:hover {
      color: #00A8E8;
      background: rgba(0, 168, 232, 0.1);
    }

    .notes-content {
      padding: 1rem;
      background: #f8fafc;
      border-radius: 8px;
      line-height: 1.6;
      color: #475569;
    }

    /* Receipt Styles */
    .receipt-container {
      background: #fff;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }

    .receipt-header {
      text-align: center;
      margin-bottom: 2rem;
      padding-bottom: 2rem;
      border-bottom: 2px solid #e2e8f0;
    }

    .receipt-logo img {
      max-width: 120px;
      height: auto;
      margin-bottom: 1rem;
    }

    .receipt-company-info h2 {
      color: #003459;
      margin-bottom: 0.5rem;
    }

    .receipt-company-info p {
      color: #64748b;
      margin-bottom: 0.25rem;
    }

    .receipt-content {
      font-family: 'Courier New', monospace;
    }

    .receipt-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.75rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px dashed #e2e8f0;
    }

    .receipt-divider {
      height: 2px;
      background: #1e293b;
      margin: 1.5rem 0;
    }

    .amount-row {
      border-bottom: 2px solid #1e293b;
      padding-bottom: 1rem;
      margin-bottom: 1.5rem;
    }

    .status {
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.85rem;
    }

    .status.completed {
      background: #d1fae5;
      color: #059669;
    }

    .status.pending {
      background: #fef3c7;
      color: #d97706;
    }

    .qr-section {
      text-align: center;
      margin: 2rem 0;
      padding: 1.5rem;
      background: #f8fafc;
      border-radius: 12px;
    }

    .qr-placeholder {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 120px;
      height: 120px;
      background: #fff;
      border-radius: 8px;
      margin-bottom: 1rem;
      border: 2px dashed #cbd5e1;
    }

    .receipt-footer {
      text-align: center;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 2px solid #e2e8f0;
      color: #64748b;
      font-size: 0.9rem;
    }

    /* Form Styles */
    .alert {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.5rem;
      border-radius: 12px;
      margin-bottom: 1.5rem;
    }

    .alert.warning {
      background: rgba(254, 243, 199, 0.3);
      border: 1px solid rgba(245, 158, 11, 0.2);
    }

    .alert.info {
      background: rgba(219, 234, 254, 0.3);
      border: 1px solid rgba(59, 130, 246, 0.2);
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.75rem;
      color: #003459;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 1rem 1.25rem;
      border: 2px solid rgba(0, 168, 232, 0.2);
      border-radius: 12px;
      font-size: 0.95rem;
      background: #fff;
      color: #003459;
      transition: all 0.3s ease;
      font-family: inherit;
    }

    .form-group textarea {
      resize: vertical;
      min-height: 100px;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    /* Statistics Modal */
    .stats-modal-content {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .stats-summary {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 1.5rem;
    }

    .stats-summary .stat-item {
      background: #f8fafc;
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stats-summary .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(0, 168, 232, 0.1);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #00A8E8;
    }

    .stats-summary .stat-content h3 {
      font-size: 1.5rem;
      margin-bottom: 0.25rem;
    }

    .method-distribution,
    .monthly-trend {
      background: #f8fafc;
      border-radius: 12px;
      padding: 1.5rem;
    }

    .method-distribution h3,
    .monthly-trend h3 {
      margin-bottom: 1.5rem;
      color: #003459;
    }

    .distribution-chart {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .method-bar {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .method-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 150px;
      font-weight: 500;
    }

    .bar-container {
      flex: 1;
      height: 24px;
      background: #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      border-radius: 12px;
      transition: width 0.5s ease;
    }

    .method-stats {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      min-width: 120px;
      font-size: 0.9rem;
      color: #64748b;
    }

    .trend-chart {
      display: flex;
      align-items: flex-end;
      gap: 1rem;
      height: 200px;
      padding: 1rem 0;
    }

    .trend-bar {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
    }

    .trend-bar .bar-container {
      width: 100%;
      height: 150px;
      background: #e2e8f0;
      border-radius: 8px;
      position: relative;
    }

    .trend-bar .bar-fill {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      border-radius: 8px 8px 0 0;
      transition: height 0.5s ease;
    }

    .trend-label {
      font-size: 0.85rem;
      color: #64748b;
    }

    .trend-amount {
      font-size: 0.9rem;
      font-weight: 600;
      color: #1e293b;
    }

    /* Buttons */
    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #00A8E8, #007EA7);
      color: #fff;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-secondary {
      background: linear-gradient(135deg, #F0B429, #E8A317);
      color: #fff;
    }

    .btn-secondary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(240, 180, 41, 0.35);
    }

    .btn-outline {
      background: transparent;
      color: #007EA7;
      border: 2px solid #007EA7;
    }

    .btn-outline:hover {
      background: #007EA7;
      color: #fff;
      transform: translateY(-2px);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
      }

      .header-actions {
        width: 100%;
      }

      .header-actions button {
        flex: 1;
        min-width: 140px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .transactions-grid {
        grid-template-columns: 1fr;
      }

      .filters-section {
        flex-direction: column;
        align-items: stretch;
      }

      .search-box {
        min-width: 100%;
      }

      .payments-table {
        display: block;
        overflow-x: auto;
      }

      .modal {
        margin: 1rem;
        max-height: 85vh;
      }

      .modal-header,
      .modal-body,
      .modal-footer {
        padding: 1.5rem;
      }

      .stats-summary {
        grid-template-columns: 1fr;
      }

      .method-bar {
        flex-direction: column;
        align-items: stretch;
        gap: 0.5rem;
      }

      .method-label {
        min-width: auto;
      }

      .method-stats {
        align-items: flex-start;
        min-width: auto;
      }

      .trend-chart {
        overflow-x: auto;
        padding-bottom: 1rem;
      }

      .trend-bar {
        min-width: 60px;
      }

      .modal-footer {
        flex-direction: column;
      }

      .modal-footer .btn {
        width: 100%;
      }
    }

    @media (max-width: 480px) {
      .header-left h1 {
        font-size: 2rem;
      }

      .stat-card {
        flex-direction: column;
        text-align: center;
      }

      .action-buttons {
        flex-wrap: wrap;
      }

      .modal-header h2 {
        font-size: 1.5rem;
      }

      .receipt-header h2 {
        font-size: 1.25rem;
      }
    }

    /* Print Styles for Receipt */
    @media print {
      body * {
        visibility: hidden;
      }
      .receipt-modal,
      .receipt-modal * {
        visibility: visible;
      }
      .receipt-modal {
        position: absolute;
        left: 0;
        top: 0;
        width: 100%;
        max-width: 100%;
        box-shadow: none;
        border-radius: 0;
      }
      .modal-header,
      .modal-footer {
        display: none;
      }
      .modal-body {
        padding: 0;
        overflow: visible;
      }
      .receipt-container {
        box-shadow: none;
        padding: 0;
      }
    }



    // Ajoutez ces styles dans la section customStyles (après .form-group textarea:focus):

.order-info-card {
  background: linear-gradient(135deg, rgba(232, 244, 248, 0.5), rgba(219, 234, 254, 0.3));
  border: 1px solid rgba(0, 168, 232, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.order-info-card h4 {
  color: #003459;
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.order-info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info-item .label {
  color: #64748b;
  font-size: 0.85rem;
  font-weight: 500;
}



/* =========== NOUVEAUX STYLES POUR LA ROSÉE =========== */

/* Logo et en-tête */
.company-logo-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.logo-circle {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #00A8E8, #007EA7);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(0, 168, 232, 0.25);
}

.customer-welcome {
  margin-top: 0.5rem;
}

.welcome-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: rgba(0, 168, 232, 0.1);
  border-radius: 20px;
  color: #007EA7;
  font-size: 0.9rem;
  font-weight: 500;
}

/* Header modal reçu */
.receipt-header-blue {
  background: linear-gradient(135deg, #00A8E8, #007EA7);
  color: white;
  border-radius: 24px 24px 0 0;
}

.receipt-company-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.receipt-company-brand h2 {
  color: white;
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}

.receipt-company-brand p {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.9rem;
}

.receipt-logo {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(10px);
}

/* Contenu du reçu amélioré */
.watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  opacity: 0.05;
  pointer-events: none;
  z-index: 0;
}

.receipt-header-info {
  display: flex;
  justify-content: space-between;
  background: rgba(232, 244, 248, 0.5);
  padding: 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  position: relative;
  z-index: 1;
}

.receipt-id, .receipt-date {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.receipt-id span, .receipt-date span {
  color: #64748b;
  font-size: 0.9rem;
}

.receipt-id strong, .receipt-date strong {
  color: #003459;
  font-size: 1.1rem;
}

.receipt-divider {
  height: 2px;
  background: linear-gradient(to right, transparent, #00A8E8, transparent);
  margin: 2rem 0;
}

.receipt-section {
  background: #fff;
  padding: 1.5rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  border: 1px solid rgba(0, 168, 232, 0.1);
  box-shadow: 0 2px 8px rgba(0, 168, 232, 0.05);
  position: relative;
  z-index: 1;
}

.receipt-section h3 {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  color: #007EA7;
  margin-bottom: 1.25rem;
  font-size: 1.125rem;
}

.receipt-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.875rem;
  padding-bottom: 0.875rem;
  border-bottom: 1px solid rgba(0, 168, 232, 0.1);
}

.receipt-row:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.receipt-row span:first-child {
  color: #64748b;
  font-weight: 500;
}

.receipt-row span:last-child {
  color: #003459;
  font-weight: 600;
}

.transaction-id, .order-number {
  font-family: 'Courier New', monospace;
  background: rgba(0, 168, 232, 0.05);
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  border: 1px solid rgba(0, 168, 232, 0.1);
}

.payment-method {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.receipt-amount-section {
  background: linear-gradient(135deg, rgba(0, 168, 232, 0.05), rgba(0, 126, 167, 0.05));
  padding: 2rem;
  border-radius: 16px;
  margin: 2rem 0;
  border: 2px solid rgba(0, 168, 232, 0.1);
  position: relative;
  z-index: 1;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.amount-row span {
  font-size: 1.25rem;
  color: #003459;
}

.amount-row .amount {
  font-size: 2rem;
  font-weight: 800;
  color: #059669;
  background: linear-gradient(135deg, #059669, #047857);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.verification-section {
  text-align: center;
  padding: 2rem;
  background: #f8fafc;
  border-radius: 12px;
  margin: 2rem 0;
}

.qr-code-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.qr-placeholder {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 160px;
  height: 160px;
  background: white;
  border-radius: 12px;
  border: 3px solid #00A8E8;
  padding: 1rem;
}

.verification-info {
  margin-top: 1rem;
}

.verification-code {
  font-family: 'Courier New', monospace;
  font-size: 1.1rem;
  font-weight: 700;
  color: #007EA7;
  background: rgba(0, 168, 232, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  display: inline-block;
  margin: 0.5rem 0;
}

.receipt-footer {
  text-align: center;
  padding-top: 2rem;
  margin-top: 2rem;
  border-top: 2px solid rgba(0, 168, 232, 0.2);
}

.thank-you {
  font-size: 1.25rem;
  font-weight: 600;
  color: #007EA7;
  margin-bottom: 0.5rem;
}

.footer-note {
  color: #059669;
  font-style: italic;
  margin-bottom: 1rem;
}

.contact-info {
  color: #64748b;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.official-stamp {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1.5rem;
  border: 2px dashed #00A8E8;
  border-radius: 12px;
  color: #007EA7;
  font-weight: 600;
}

.stamp-circle {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(0, 168, 232, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #00A8E8;
}

/* Amélioration des boutons */
.btn-primary {
  background: linear-gradient(135deg, #00A8E8, #007EA7);
  color: white;
  border: none;
  position: relative;
  overflow: hidden;
}

.btn-primary::after {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
  transition: 0.5s;
}

.btn-primary:hover::after {
  left: 100%;
}

.btn-secondary {
  background: linear-gradient(135deg, #059669, #047857);
  color: white;
  border: none;
}

/* Amélioration des cartes de statistiques */
.stat-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.95));
  backdrop-filter: blur(12px);
  border: 1px solid rgba(0, 168, 232, 0.15);
}

.stat-card:hover .stat-icon {
  transform: scale(1.1) rotate(5deg);
}

.stat-icon {
  transition: all 0.3s ease;
}

/* Amélioration du tableau */
.payments-table tbody tr {
  transition: all 0.3s ease;
}

.payments-table tbody tr:hover {
  background: linear-gradient(90deg, rgba(0, 168, 232, 0.05), transparent);
  transform: translateX(4px);
}

/* Animation pour les nouveaux paiements */
@keyframes highlightNew {
  0% { background-color: rgba(0, 168, 232, 0.3); }
  100% { background-color: transparent; }
}

.new-payment {
  animation: highlightNew 2s ease;
}

.info-item .value {
  color: #003459;
  font-weight: 600;
  font-size: 0.95rem;
}
  `;

  return (
    <CustomerLayout activePage="payments">
      <div className="payments-management">
        <PaymentsContent />
        <style>{customStyles}</style>
      </div>
    </CustomerLayout>
  );
};

export default CustomerPayment;