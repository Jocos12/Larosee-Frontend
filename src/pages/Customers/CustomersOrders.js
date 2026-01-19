import React, { useState, useEffect, useCallback } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import {
  Search,
  Filter,
  Eye,
  Download,
  RefreshCw,
  Package,
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Calendar,
  DollarSign,
  CreditCard,
  FileText,
  AlertCircle,
  Check,
  X,
  MapPin,
  User,
  Phone,
  Mail
} from 'lucide-react';

// API Service avec gestion d'authentification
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

const customerOrdersAPI = {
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

  getMyOrders: async (page = 0, size = 10, params = {}) => {
    const user = getCurrentUser();
    if (!user) {
      throw new Error('User not found - Please login');
    }

    const queryParams = new URLSearchParams({
      page,
      size,
      ...params
    }).toString();
    
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/my-orders?${queryParams}`);
    return response.json();
  },

  getOrderById: async (id) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/${id}`);
    return response.json();
  },

  getOrderItems: async (orderId) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/order-items/order/${orderId}`);
    return response.json();
  },

  cancelOrder: async (id, reason) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/${id}/cancel`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    });
    return response.json();
  },

  repeatOrder: async (orderId) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/repeat`, {
      method: 'POST'
    });
    return response.json();
  },

  downloadInvoice: async (orderId) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/invoice`);
    return response.blob();
  },

  reportIssue: async (orderId, issue) => {
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/report-issue`, {
      method: 'POST',
      body: JSON.stringify({ issue })
    });
    return response.json();
  },

  getMyStatistics: async () => {
    const user = getCurrentUser();
    if (!user) return null;
    
    const response = await customerOrdersAPI.fetchWithAuth(`${API_BASE_URL}/orders/stats/customer/${user.id}`);
    return response.json();
  }
};

const CustomersOrders = () => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  const [page, setPage] = useState(0);
  const [size] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [customerStats, setCustomerStats] = useState(null);
  
  // Form states
  const [cancelReason, setCancelReason] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
  }, []);

  const fetchMyOrders = useCallback(async () => {
    try {
      setLoading(true);
      const response = await customerOrdersAPI.getMyOrders(page, size, {
        sortBy: 'createdAt',
        sortDir: 'DESC'
      });
      
      if (response.success) {
        const ordersData = response.data?.content || response.data || [];
        const total = response.data?.totalElements || ordersData.length;
        
        setOrders(ordersData);
        setFilteredOrders(ordersData);
        setTotalPages(response.data?.totalPages || 1);
        setTotalOrders(total);
      } else {
        setOrders([]);
        setFilteredOrders([]);
      }
    } catch (error) {
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setOrders([]);
      setFilteredOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, size]);

  const fetchMyStatistics = async () => {
    try {
      const response = await customerOrdersAPI.getMyStatistics();
      if (response.success) {
        setCustomerStats(response.data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  };

  const fetchOrderItems = async (orderId) => {
    try {
      const response = await customerOrdersAPI.getOrderItems(orderId);
      if (response.success) {
        setOrderItems(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching order items:', error);
      setOrderItems([]);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchMyOrders();
      fetchMyStatistics();
    }
  }, [currentUser, fetchMyOrders]);

  const filterOrders = useCallback(() => {
    let filtered = [...orders];

    if (searchTerm) {
      filtered = filtered.filter(order =>
        order.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (order.totalAmount?.toString() || '').includes(searchTerm)
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status === statusFilter);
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
  }, [orders, searchTerm, statusFilter, dateRange]);

  useEffect(() => {
    filterOrders();
  }, [filterOrders]);

  const handleViewDetails = async (order) => {
    setSelectedOrder(order);
    await fetchOrderItems(order.id);
    setShowDetailsModal(true);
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

      const response = await customerOrdersAPI.cancelOrder(selectedOrder.id, cancelReason);
      if (response.success) {
        alert('Order cancellation requested!');
        setShowCancelModal(false);
        fetchMyOrders();
      } else {
        alert(response.message || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order: ' + error.message);
    }
  };

  const handleRepeatOrder = async (orderId) => {
    if (window.confirm('Would you like to repeat this order with the same items?')) {
      try {
        const response = await customerOrdersAPI.repeatOrder(orderId);
        if (response.success) {
          alert('Order repeated successfully!');
          fetchMyOrders();
        } else {
          alert(response.message || 'Failed to repeat order');
        }
      } catch (error) {
        console.error('Error repeating order:', error);
        alert('Failed to repeat order: ' + error.message);
      }
    }
  };

  const handleDownloadInvoice = async (orderId) => {
    try {
      const blob = await customerOrdersAPI.downloadInvoice(orderId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${selectedOrder?.orderNumber || orderId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading invoice:', error);
      alert('Failed to download invoice: ' + error.message);
    }
  };

  const handleReportIssue = (order) => {
    setSelectedOrder(order);
    setIssueDescription('');
    setShowIssueModal(true);
  };

  const handleSubmitIssue = async () => {
    try {
      if (!issueDescription.trim()) {
        alert('Please describe the issue');
        return;
      }

      const response = await customerOrdersAPI.reportIssue(selectedOrder.id, issueDescription);
      if (response.success) {
        alert('Issue reported successfully! We will contact you soon.');
        setShowIssueModal(false);
      } else {
        alert(response.message || 'Failed to report issue');
      }
    } catch (error) {
      console.error('Error reporting issue:', error);
      alert('Failed to report issue: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredOrders);
    downloadCSV(csvContent, `my-orders_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['Order Number', 'Date', 'Amount', 'Status', 'Payment Method', 'Payment Status', 'Delivery Status'];
    const rows = data.map(order => [
      order.orderNumber,
      new Date(order.createdAt).toLocaleDateString(),
      formatCurrency(order.totalAmount),
      order.status,
      order.paymentMethod,
      order.paymentStatus,
      order.deliveryStatus || 'N/A'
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
    return colors[status?.toLowerCase()] || '#757575';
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
    return icons[status?.toLowerCase()] || <ShoppingCart size={18} />;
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

  const canCancelOrder = (order) => {
    return order.status === 'pending' || order.status === 'confirmed';
  };

  const canRepeatOrder = (order) => {
    return order.status === 'delivered';
  };

  // ============= MAIN CONTENT COMPONENT =============
  const OrdersContent = () => {
    if (!currentUser) {
      return (
        <div className="loading-screen">
          <div>Please login to view your orders</div>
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
          <div className="loading-spinner"></div>
          <div>Loading your orders...</div>
        </div>
      );
    }

    return (
      <>
        {/* Header */}
        <div className="page-header">
          <div className="header-left">
            <h1>My Orders</h1>
            <p>Track and manage all your orders</p>
            {currentUser && (
              <div style={{ marginTop: '0.5rem', color: '#64748b' }}>
                Welcome back, {currentUser.firstName} {currentUser.lastName}!
              </div>
            )}
          </div>
          <div className="header-actions">
            <button className="btn btn-outline" onClick={handleExport}>
              <Download size={18} /> Export CSV
            </button>
            <button className="btn btn-secondary" onClick={fetchMyOrders}>
              <RefreshCw size={18} /> Refresh
            </button>
          </div>
        </div>

        {/* Customer Statistics */}
        {customerStats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                <ShoppingCart size={24} color="#2196f3" />
              </div>
              <div className="stat-content">
                <h3>{totalOrders || 0}</h3>
                <p>Total Orders</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#fff3e0' }}>
                <Clock size={24} color="#ff9800" />
              </div>
              <div className="stat-content">
                <h3>{customerStats.pendingOrders || 0}</h3>
                <p>Pending Orders</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#e8f5e9' }}>
                <CheckCircle size={24} color="#4caf50" />
              </div>
              <div className="stat-content">
                <h3>{customerStats.deliveredOrders || 0}</h3>
                <p>Delivered Orders</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: '#f3e5f5' }}>
                <DollarSign size={24} color="#9c27b0" />
              </div>
              <div className="stat-content">
                <h3>{formatCurrency(customerStats.totalSpent || 0)}</h3>
                <p>Total Spent</p>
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
              placeholder="Search by order number, amount..."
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
              <p>You haven't placed any orders yet. Start shopping to see your orders here!</p>
            </div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td>
                      <strong className="order-number">{order.orderNumber}</strong>
                    </td>
                    <td className="date">{formatDate(order.createdAt)}</td>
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
                      <div className={`payment-badge payment-${order.paymentStatus?.toLowerCase()}`}>
                        {order.paymentStatus}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          onClick={() => handleViewDetails(order)} 
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleDownloadInvoice(order.id)} 
                          title="Download Invoice"
                        >
                          <Download size={16} />
                        </button>
                        {canCancelOrder(order) && (
                          <button 
                            className="btn-icon danger" 
                            onClick={() => handleCancelOrder(order)} 
                            title="Cancel Order"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                        {canRepeatOrder(order) && (
                          <button 
                            className="btn-icon success" 
                            onClick={() => handleRepeatOrder(order.id)} 
                            title="Repeat Order"
                          >
                            <RefreshCw size={16} />
                          </button>
                        )}
                        {order.status === 'delivered' && (
                          <button 
                            className="btn-icon warning" 
                            onClick={() => handleReportIssue(order)} 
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
              Page {page + 1} of {totalPages} ({totalOrders} total orders)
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

        {/* Order Details Modal */}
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
                                  <img 
                                    src={item.productImageUrl} 
                                    alt={item.productName} 
                                    className="item-image"
                                  />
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
                <button 
                  className="btn btn-secondary" 
                  onClick={() => handleDownloadInvoice(selectedOrder.id)}
                >
                  <Download size={18} /> Download Invoice
                </button>
                {canRepeatOrder(selectedOrder) && (
                  <button 
                    className="btn btn-primary" 
                    onClick={() => handleRepeatOrder(selectedOrder.id)}
                  >
                    <RefreshCw size={18} /> Repeat Order
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Cancel Order Modal */}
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
                <div className="alert warning">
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

        {/* Report Issue Modal */}
        {showIssueModal && selectedOrder && (
          <div className="modal-overlay" onClick={() => setShowIssueModal(false)}>
            <div className="modal small" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Report Issue</h2>
                <button className="close-btn" onClick={() => setShowIssueModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="alert warning">
                  <AlertCircle size={20} />
                  <p>Reporting an issue with order <strong>{selectedOrder.orderNumber}</strong>. Our team will contact you within 24 hours.</p>
                </div>
                <div className="form-group">
                  <label>Issue Description *</label>
                  <textarea
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Please describe the issue you encountered..."
                    rows={6}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline" onClick={() => setShowIssueModal(false)}>
                  Cancel
                </button>
                <button 
                  className="btn btn-primary" 
                  onClick={handleSubmitIssue}
                  disabled={!issueDescription.trim()}
                >
                  <Check size={18} /> Submit Issue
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
    .orders-management {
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

    .btn-danger {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: #fff;
    }

    .btn-danger:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(239, 68, 68, 0.35);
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

    .btn-icon.danger {
      color: #ef4444;
    }

    .btn-icon.danger:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .btn-icon.success {
      color: #10b981;
    }

    .btn-icon.success:hover {
      background: rgba(16, 185, 129, 0.1);
    }

    .btn-icon.warning {
      color: #f59e0b;
    }

    .btn-icon.warning:hover {
      background: rgba(245, 158, 11, 0.1);
    }

    .action-buttons {
      display: flex;
      gap: 0.5rem;
    }

    /* Table */
    .table-container {
      background: #fff;
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
      margin-bottom: 2rem;
    }

    .orders-table {
      width: 100%;
      border-collapse: collapse;
    }

    .orders-table th {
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

    .orders-table td {
      padding: 1.25rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.08);
      color: #003459;
    }

    .orders-table tbody tr {
      transition: all 0.3s ease;
    }

    .orders-table tbody tr:hover {
      background: rgba(0, 168, 232, 0.06);
    }

    .order-number {
      color: #003459;
      font-size: 1rem;
    }

    .date {
      color: #64748b;
      white-space: nowrap;
    }

    .amount {
      color: #2196f3;
      font-size: 1.1rem;
    }

    .payment-badge {
      padding: 0.375rem 0.875rem;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 500;
      display: inline-block;
      text-transform: capitalize;
    }

    .payment-paid, .payment-completed {
      background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
      color: #059669;
    }

    .payment-pending {
      background: linear-gradient(135deg, #FEF3C7, #FDE68A);
      color: #D97706;
    }

    .payment-failed {
      background: linear-gradient(135deg, #FEE2E2, #FECACA);
      color: #DC2626;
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

    .loading-spinner {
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
      animation: fadeIn 0.3s ease;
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

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2.5rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.15);
      background: linear-gradient(135deg, rgba(232, 244, 248, 0.8), transparent);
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

    .modal-body::-webkit-scrollbar {
      width: 8px;
    }

    .modal-body::-webkit-scrollbar-thumb {
      background: rgba(0, 168, 232, 0.3);
      border-radius: 4px;
    }

    .details-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .details-section {
      padding: 1.5rem;
      background: rgba(232, 244, 248, 0.3);
      border-radius: 16px;
      border: 1px solid rgba(0, 168, 232, 0.15);
    }

    .details-section h3 {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      font-size: 1.125rem;
      color: #003459;
    }

    .details-section p {
      margin-bottom: 0.75rem;
      color: #003459;
      line-height: 1.6;
    }

    .details-section p strong {
      color: #007EA7;
      margin-right: 0.5rem;
    }

    .order-items-section {
      margin-top: 2rem;
    }

    .order-items-section h3 {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      font-size: 1.25rem;
      color: #003459;
    }

    .items-table {
      width: 100%;
      border-collapse: collapse;
      background: #fff;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .items-table th {
      text-align: left;
      padding: 1rem;
      background: rgba(0, 168, 232, 0.1);
      color: #007EA7;
      font-weight: 600;
    }

    .items-table td {
      padding: 1rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.1);
    }

    .item-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .item-image {
      width: 50px;
      height: 50px;
      object-fit: cover;
      border-radius: 8px;
    }

    .notes-section {
      margin-top: 2rem;
      padding: 1.5rem;
      background: rgba(232, 244, 248, 0.3);
      border-radius: 16px;
      border: 1px solid rgba(0, 168, 232, 0.15);
    }

    .notes-section.alert {
      background: rgba(254, 226, 226, 0.3);
      border-color: rgba(239, 68, 68, 0.2);
    }

    .notes-section h3 {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
      font-size: 1.125rem;
      color: #003459;
    }

    .alert {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1.5rem;
      background: rgba(254, 226, 226, 0.3);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 12px;
      margin-bottom: 1.5rem;
    }

    .alert.warning {
      background: rgba(254, 243, 199, 0.3);
      border-color: rgba(245, 158, 11, 0.2);
    }

    .alert p {
      margin: 0;
      color: #4b5563;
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
      resize: vertical;
    }

    .form-group textarea:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding: 2rem 2.5rem;
      border-top: 1px solid rgba(0, 168, 232, 0.15);
      background: linear-gradient(135deg, transparent, rgba(232, 244, 248, 0.5));
    }

    /* Responsive */
    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
      }

      .header-actions {
        width: 100%;
      }

      .header-actions button {
        flex: 1;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .filters-section {
        flex-direction: column;
        align-items: stretch;
      }

      .search-box {
        min-width: 100%;
      }

      .orders-table {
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

      .details-grid {
        grid-template-columns: 1fr;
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
    }
  `;

  return (
    <CustomerLayout activePage="orders">
      <OrdersContent />
      <style>{customStyles}</style>
    </CustomerLayout>
  );
};

export default CustomersOrders;