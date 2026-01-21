import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  ShoppingCart, Package, Download, RefreshCw, Search,
  BarChart3, PieChart, TrendingUp, ArrowUp, ArrowDown,
  Calendar, DollarSign, Clock, MapPin, Truck, CheckCircle,
  XCircle, Activity, Target, Award, Filter, Eye, Edit,
  CreditCard, Percent, Users, Star
} from 'lucide-react';
import * as XLSX from 'xlsx';

// ============= API SERVICE =============
const API_BASE_URL = 'http://localhost:8080/api';

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Authentication required');

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(url, { ...options, headers });
    
    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      throw new Error('Authentication failed');
    }
    
    if (!response.ok) {
      let errorText = '';
      let errorMessage = `API Error: ${response.status}`;
      
      try {
        errorText = await response.text();
        console.error(`API Error [${response.status}]:`, errorText);
        
        if (errorText) {
          try {
            const errorJson = JSON.parse(errorText);
            errorMessage = errorJson.message || errorJson.error || errorJson.errorMessage || errorText;
            
            // If it's a Spring Security error, extract the actual message
            if (errorJson.message && errorJson.message.includes('Access Denied')) {
              errorMessage = `Access Denied: The backend may need to be restarted after permission changes. Status: ${response.status}`;
            }
          } catch (parseError) {
            // If it's not JSON, use the text directly
            errorMessage = errorText;
          }
        }
      } catch (readError) {
        console.error('Error reading response:', readError);
      }
      
      // Provide specific messages based on status code
      if (response.status === 403) {
        errorMessage = 'Access denied. You do not have permission to access this resource. Please ensure the backend has been restarted after permission changes.';
      } else if (response.status === 404) {
        errorMessage = 'Resource not found.';
      } else if (response.status === 401) {
        errorMessage = 'Authentication failed. Please login again.';
      } else if (response.status === 500) {
        if (errorMessage.includes('Access Denied') || errorText.includes('Access Denied')) {
          errorMessage = 'Access Denied (500): The backend may need to be restarted, or there may be a permission configuration issue. Please check backend logs.';
        } else {
          errorMessage = `Server Error (500): ${errorMessage}. Please check backend logs for details.`;
        }
      }
      
      throw new Error(errorMessage);
    }
    
    const data = await response.json();
    return data;
  },

  getAllOrders: async (page = 0, size = 50) => {
    try {
      // Try with pagination first
      return await apiService.fetchWithAuth(`${API_BASE_URL}/orders?page=${page}&size=${size}`);
    } catch (error) {
      // Fallback to non-paginated endpoint
      console.warn('Paginated endpoint failed, trying non-paginated:', error);
      return await apiService.fetchWithAuth(`${API_BASE_URL}/orders`);
    }
  },
  
  getOrderById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}`),
  
  updateOrderStatus: (id, status) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/orders/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  
  getOrderStatistics: async () => {
    try {
      // Try the correct endpoint first
      return await apiService.fetchWithAuth(`${API_BASE_URL}/orders/stats/overview`);
    } catch (error) {
      // Fallback to old endpoint name
      try {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/orders/statistics`);
      } catch (retryError) {
        console.warn('Statistics endpoint not available:', retryError);
        return null;
      }
    }
  },
  
  getOrdersByDateRange: (startDate, endDate) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/orders/date-range?startDate=${startDate}&endDate=${endDate}`)
};

// ============= STAT CARD COMPONENT =============
const StatCard = ({ title, value, change, icon: Icon, color, loading }) => (
  <div className="stat-card" style={{ '--card-color': color }}>
    <div className="stat-icon" style={{ backgroundColor: `${color}20` }}>
      <Icon size={28} color={color} />
    </div>
    <div className="stat-content">
      <h3>{loading ? '...' : value}</h3>
      <p>{title}</p>
      {change && (
        <div className={`stat-change ${change.startsWith('+') ? 'positive' : 'negative'}`}>
          {change.startsWith('+') ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          <span>{change}</span>
        </div>
      )}
    </div>
  </div>
);

// ============= ORDER DETAILS MODAL =============
const OrderDetailsModal = ({ order, onClose, onStatusUpdate }) => {
  const [updating, setUpdating] = useState(false);
  
  const statusOptions = [
    'PENDING',
    'PROCESSING', 
    'SHIPPED',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED'
  ];

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return '#F59E0B';
      case 'PROCESSING': return '#3B82F6';
      case 'SHIPPED': return '#8B5CF6';
      case 'DELIVERED': return '#10B981';
      case 'CANCELLED': return '#EF4444';
      case 'REFUNDED': return '#6B7280';
      default: return '#007EA7';
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!order || order.status === newStatus) return;
    
    setUpdating(true);
    try {
      await apiService.updateOrderStatus(order.id, newStatus);
      if (onStatusUpdate) {
        onStatusUpdate(order.id, newStatus);
      }
      alert('Order status updated successfully!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  if (!order) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <h2>Order Details - #{order.id}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            {/* Order Header */}
            <div className="user-details-header">
              <div className="user-avatar-large" style={{ 
                background: `linear-gradient(135deg, ${getStatusColor(order.status)}, #003459)` 
              }}>
                <ShoppingCart size={32} color="white" />
              </div>
              <div>
                <h3>Order #{order.id}</h3>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <span className="status-badge" style={{ 
                    background: `${getStatusColor(order.status)}20`,
                    color: getStatusColor(order.status),
                    border: `1px solid ${getStatusColor(order.status)}40`
                  }}>
                    {order.status}
                  </span>
                  <span className="role-badge customer">
                    <DollarSign size={12} />
                    ${order.totalAmount?.toFixed(2) || '0.00'}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Info Grid */}
            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <Calendar size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Order Date</span>
                  <span className="detail-value">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    }) : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Users size={20} color="#10B981" />
                </div>
                <div>
                  <span className="detail-label">Customer</span>
                  <span className="detail-value">
                    {order.user?.firstName} {order.user?.lastName}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <CreditCard size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Payment Status</span>
                  <span className="detail-value">
                    {order.paymentStatus || 'PENDING'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <MapPin size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Shipping Address</span>
                  <span className="detail-value">
                    {order.shippingAddress || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Package size={20} color="#3B82F6" />
                </div>
                <div>
                  <span className="detail-label">Items Count</span>
                  <span className="detail-value">
                    {order.items?.length || 0} items
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Truck size={20} color="#EF4444" />
                </div>
                <div>
                  <span className="detail-label">Shipping Method</span>
                  <span className="detail-value">
                    {order.shippingMethod || 'Standard'}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#003459' }}>Order Items</h3>
                <div style={{ 
                  background: 'rgba(232, 244, 248, 0.3)', 
                  borderRadius: '12px',
                  padding: '1rem'
                }}>
                  {order.items.map((item, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.75rem',
                      borderBottom: index < order.items.length - 1 ? '1px solid rgba(0, 168, 232, 0.1)' : 'none'
                    }}>
                      <div>
                        <div style={{ fontWeight: '600', color: '#003459' }}>
                          {item.productName || `Product ${item.productId}`}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#007EA7' }}>
                          Quantity: {item.quantity} × ${item.price?.toFixed(2)}
                        </div>
                      </div>
                      <div style={{ fontWeight: '700', color: '#10B981' }}>
                        ${(item.quantity * item.price)?.toFixed(2)}
                      </div>
                    </div>
                  ))}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '1rem',
                    marginTop: '1rem',
                    borderTop: '2px solid rgba(0, 168, 232, 0.2)'
                  }}>
                    <div style={{ fontWeight: '800', color: '#003459' }}>Total</div>
                    <div style={{ fontWeight: '900', fontSize: '1.2rem', color: '#00A8E8' }}>
                      ${order.totalAmount?.toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Status Update Section */}
            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#003459' }}>Update Order Status</h3>
              <div style={{ 
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                {statusOptions.map((status) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={updating || order.status === status}
                    style={{
                      padding: '0.75rem 1.25rem',
                      background: order.status === status ? getStatusColor(status) : `${getStatusColor(status)}20`,
                      color: order.status === status ? 'white' : getStatusColor(status),
                      border: `2px solid ${getStatusColor(status)}`,
                      borderRadius: '10px',
                      fontWeight: '700',
                      cursor: order.status === status ? 'default' : 'pointer',
                      opacity: updating ? 0.6 : 1,
                      transition: 'all 0.3s ease',
                      minWidth: '120px'
                    }}
                    onMouseEnter={(e) => {
                      if (order.status !== status && !updating) {
                        e.target.style.background = getStatusColor(status);
                        e.target.style.color = 'white';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (order.status !== status && !updating) {
                        e.target.style.background = `${getStatusColor(status)}20`;
                        e.target.style.color = getStatusColor(status);
                      }
                    }}
                  >
                    {updating && order.status === status ? 'Updating...' : status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= ORDER LIST COMPONENT =============
const OrderList = ({ orders, loading, onViewOrder, currentPage, totalPages, onPageChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');

  useEffect(() => {
    if (orders && orders.length > 0) {
      let filtered = orders.filter(order => {
        const matchesSearch = 
          order.id?.toString().includes(searchTerm) ||
          order.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          order.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;

        const matchesDate = () => {
          if (dateFilter === 'all') return true;
          
          const orderDate = new Date(order.createdAt);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          switch(dateFilter) {
            case 'today':
              return orderDate.toDateString() === today.toDateString();
            case 'week':
              const weekAgo = new Date(today);
              weekAgo.setDate(today.getDate() - 7);
              return orderDate >= weekAgo;
            case 'month':
              const monthAgo = new Date(today);
              monthAgo.setMonth(today.getMonth() - 1);
              return orderDate >= monthAgo;
            default:
              return true;
          }
        };

        return matchesSearch && matchesStatus && matchesDate();
      });
      
      // Sort by date (newest first)
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      setFilteredOrders(filtered);
    }
  }, [orders, searchTerm, statusFilter, dateFilter]);

  const getStatusColor = (status) => {
    switch(status) {
      case 'PENDING': return '#F59E0B';
      case 'PROCESSING': return '#3B82F6';
      case 'SHIPPED': return '#8B5CF6';
      case 'DELIVERED': return '#10B981';
      case 'CANCELLED': return '#EF4444';
      case 'REFUNDED': return '#6B7280';
      default: return '#007EA7';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>
          <ShoppingCart size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Order Directory ({filteredOrders.length} orders)
        </h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by ID, customer name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search size={18} />
        </div>
      </div>

      <div className="filter-controls">
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select 
            className="filter-select" 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="PROCESSING">Processing</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
        
        <div className="filter-group">
          <label>Filter by Date:</label>
          <select 
            className="filter-select" 
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          >
            <option value="all">All Time</option>
            <option value="today">Today</option>
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
          </select>
        </div>
      </div>

      <div className="users-grid-list">
        {loading ? (
          <div className="loading-cell">
            <div className="loading-spinner"></div>
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-cell">
            <ShoppingCart size={48} color="#007EA7" style={{ opacity: 0.3 }} />
            <p>No orders found matching your criteria</p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div 
              key={order.id} 
              className="user-card"
              onClick={() => onViewOrder(order)}
            >
              <div className="user-card-header">
                <span className="user-id-badge">#{order.id}</span>
                <span className="status-badge" style={{ 
                  background: `${getStatusColor(order.status)}20`,
                  color: getStatusColor(order.status),
                  border: `1px solid ${getStatusColor(order.status)}40`
                }}>
                  {order.status === 'DELIVERED' ? <CheckCircle size={14} /> : 
                   order.status === 'CANCELLED' ? <XCircle size={14} /> :
                   <Clock size={14} />}
                  {order.status}
                </span>
              </div>

              <div className="user-card-body">
                <div className="user-avatar-medium" style={{ 
                  background: `linear-gradient(135deg, ${getStatusColor(order.status)}, #007EA7)` 
                }}>
                  <ShoppingCart size={28} color="white" />
                </div>
                <h4 className="user-card-name">
                  {order.user?.firstName} {order.user?.lastName}
                </h4>
                <div style={{ 
                  background: 'linear-gradient(135deg, rgba(0, 168, 232, 0.15), rgba(0, 126, 167, 0.1))',
                  padding: '0.5rem 1rem',
                  borderRadius: '20px',
                  color: '#00A8E8',
                  fontWeight: '700',
                  fontSize: '0.9rem'
                }}>
                  <DollarSign size={12} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                  ${order.totalAmount?.toFixed(2) || '0.00'}
                </div>
              </div>

              <div className="user-card-info">
                <div className="info-row">
                  <Calendar size={16} color="#007EA7" />
                  <span>{formatDate(order.createdAt)}</span>
                </div>
                <div className="info-row">
                  <Package size={16} color="#10B981" />
                  <span>{order.items?.length || 0} items</span>
                </div>
                <div className="info-row">
                  <CreditCard size={16} color="#8B5CF6" />
                  <span>{order.paymentStatus || 'PENDING'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button 
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// ============= ADVANCED CHARTS COMPONENT =============
const OrderCharts = ({ analytics, loading }) => {
  if (loading) {
    return (
      <div className="charts-section">
        <div className="loading-placeholder">
          <div className="loading-spinner"></div>
          Loading analytics...
        </div>
      </div>
    );
  }

  const statusColors = {
    'PENDING': '#F59E0B',
    'PROCESSING': '#3B82F6',
    'SHIPPED': '#8B5CF6',
    'DELIVERED': '#10B981',
    'CANCELLED': '#EF4444',
    'REFUNDED': '#6B7280'
  };

  const revenueColors = ['#00A8E8', '#10B981', '#F59E0B', '#8B5CF6', '#3B82F6'];

  return (
    <div className="charts-section">
      {/* First Row - Status Distribution with Donut Chart */}
      <div className="chart-row-single">
        <div className="chart-container chart-large">
          <div className="chart-header">
            <div>
              <h3>Order Status Distribution</h3>
              <p className="chart-subtitle">Interactive status breakdown with percentages</p>
            </div>
            <PieChart size={24} color="#007EA7" />
          </div>
          <div className="donut-chart-container">
            <div className="donut-chart-wrapper">
              {analytics.statusDistribution && Object.entries(analytics.statusDistribution).map(([status, count], index) => {
                const percentage = ((count / analytics.totalOrders) * 100).toFixed(1);
                const color = statusColors[status] || revenueColors[index % revenueColors.length];
                
                return (
                  <div key={status} className="donut-segment" style={{ '--segment-color': color }}>
                    <div className="donut-segment-visual">
                      <div 
                        className="donut-circle"
                        style={{ 
                          background: `conic-gradient(${color} ${percentage}%, transparent 0)`,
                          transform: `rotate(${index * 60}deg)`
                        }}
                      >
                        <div className="donut-center">
                          <span className="donut-percentage">{percentage}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="donut-segment-info">
                      <div 
                        className="donut-color-indicator" 
                        style={{ backgroundColor: color }}
                      ></div>
                      <div>
                        <span className="donut-role">{status}</span>
                        <span className="donut-count">{count} orders</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Second Row - Revenue Chart & Histogram */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Monthly Revenue</h3>
              <p className="chart-subtitle">Bar chart - Last 6 months revenue</p>
            </div>
            <TrendingUp size={24} color="#007EA7" />
          </div>
          <div className="bar-chart-modern">
            {analytics.monthlyRevenue && analytics.monthlyRevenue.slice(-6).map((month, index) => {
              const maxRevenue = Math.max(...analytics.monthlyRevenue.map(m => m.revenue));
              const heightPercent = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
              return (
                <div key={index} className="bar-item">
                  <div className="bar-value-top">${(month.revenue / 1000).toFixed(1)}K</div>
                  <div 
                    className="bar-fill-modern" 
                    style={{ 
                      height: `${Math.max(heightPercent, 5)}%`,
                      background: `linear-gradient(180deg, ${revenueColors[index % revenueColors.length]}, ${revenueColors[(index + 1) % revenueColors.length]})`
                    }}
                  >
                    <div className="bar-shine"></div>
                  </div>
                  <div className="bar-label-modern">{month.month}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Order Volume Histogram</h3>
              <p className="chart-subtitle">Distribution pattern</p>
            </div>
            <Activity size={24} color="#007EA7" />
          </div>
          <div className="histogram-chart">
            {analytics.monthlyOrders && analytics.monthlyOrders.slice(-6).map((month, index) => {
              const avgOrders = analytics.totalOrders / 6;
              const variance = ((month.count - avgOrders) / avgOrders * 100).toFixed(1);
              const isPositive = variance >= 0;
              return (
                <div key={index} className="histogram-item">
                  <div className="histogram-label">{month.month}</div>
                  <div className="histogram-bar-container">
                    <div 
                      className="histogram-bar"
                      style={{ 
                        width: `${(month.count / Math.max(...analytics.monthlyOrders.map(m => m.count))) * 100}%`,
                        backgroundColor: isPositive ? '#10B981' : '#EF4444'
                      }}
                    >
                      <span className="histogram-value">{month.count}</span>
                    </div>
                  </div>
                  <div className={`histogram-variance ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? '+' : ''}{variance}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Third Row - Average Order Value & Comparison */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Average Order Value</h3>
              <p className="chart-subtitle">Circle progress indicators</p>
            </div>
            <Target size={24} color="#007EA7" />
          </div>
          <div className="circle-progress-grid">
            {analytics.monthlyAOV && analytics.monthlyAOV.slice(-3).map((month, index) => {
              const targetAOV = 150; // Target average order value
              const percentage = Math.min((month.aov / targetAOV) * 100, 100);
              const circumference = 2 * Math.PI * 70;
              const strokeDashoffset = circumference - (percentage / 100) * circumference;
              const color = month.aov >= targetAOV ? '#10B981' : '#00A8E8';
              
              return (
                <div key={index} className="circle-progress-item">
                  <svg className="circle-progress-svg" viewBox="0 0 160 160">
                    <circle
                      className="circle-progress-bg"
                      cx="80"
                      cy="80"
                      r="70"
                    />
                    <circle
                      className="circle-progress-fill"
                      cx="80"
                      cy="80"
                      r="70"
                      style={{
                        stroke: color,
                        strokeDasharray: circumference,
                        strokeDashoffset: strokeDashoffset
                      }}
                    />
                    <text x="80" y="75" className="circle-progress-percent">${month.aov.toFixed(0)}</text>
                    <text x="80" y="95" className="circle-progress-label">AOV</text>
                  </svg>
                  <div className="circle-progress-info">
                    <span className="circle-progress-count">{month.month}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Revenue vs Target</h3>
              <p className="chart-subtitle">Monthly performance comparison</p>
            </div>
            <Award size={24} color="#007EA7" />
          </div>
          <div className="comparison-chart-modern">
            {analytics.monthlyRevenue && analytics.monthlyRevenue.slice(-6).map((month, index) => {
              const targetRevenue = 50000; // Monthly target revenue
              const achievement = ((month.revenue / targetRevenue) * 100).toFixed(0);
              const isAboveTarget = month.revenue >= targetRevenue;
              
              return (
                <div key={index} className="comparison-row">
                  <div className="comparison-month-label">{month.month}</div>
                  <div className="comparison-bar-dual">
                    <div className="comparison-bar-actual" style={{ 
                      width: `${Math.min((month.revenue / targetRevenue) * 100, 100)}%`,
                      background: isAboveTarget ? 
                        'linear-gradient(90deg, #10B981, #059669)' : 
                        'linear-gradient(90deg, #00A8E8, #007EA7)'
                    }}>
                      <span>${(month.revenue / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="comparison-bar-target" style={{ left: '100%' }}></div>
                  </div>
                  <div className={`comparison-achievement ${isAboveTarget ? 'above' : 'below'}`}>
                    {achievement}%
                    {isAboveTarget ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= MAIN COMPONENT =============
const ManagerOrdersContent = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    growthRate: 0
  });
  
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState({
    statusDistribution: {},
    monthlyRevenue: [],
    monthlyOrders: [],
    monthlyAOV: [],
    totalOrders: 0,
    totalRevenue: 0
  });
  
  const [loading, setLoading] = useState({
    stats: true,
    orders: true,
    analytics: true
  });
  
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading({ stats: true, orders: true, analytics: true });
      
      // Fetch orders - handle different response formats
      const ordersData = await apiService.getAllOrders(0, 100);
      
      // Parse orders array from different response formats
      let ordersArray = [];
      if (Array.isArray(ordersData)) {
        ordersArray = ordersData;
      } else if (ordersData?.data) {
        if (Array.isArray(ordersData.data)) {
          ordersArray = ordersData.data;
        } else if (ordersData.data?.content && Array.isArray(ordersData.data.content)) {
          ordersArray = ordersData.data.content;
        } else if (ordersData.data?.data && Array.isArray(ordersData.data.data)) {
          ordersArray = ordersData.data.data;
        }
      } else if (ordersData?.content && Array.isArray(ordersData.content)) {
        ordersArray = ordersData.content;
      } else if (ordersData?.orders && Array.isArray(ordersData.orders)) {
        ordersArray = ordersData.orders;
      } else if (ordersData?.success && ordersData?.data) {
        ordersArray = Array.isArray(ordersData.data) ? ordersData.data : [];
      }
      
      if (!Array.isArray(ordersArray) || ordersArray.length === 0) {
        console.warn('No orders found or invalid response format:', ordersData);
        ordersArray = [];
      }
      
      // Fetch statistics - make it optional if it fails
      let statsData = null;
      try {
        statsData = await apiService.getOrderStatistics();
      } catch (error) {
        console.warn('Statistics endpoint not available, calculating from orders:', error);
        // We'll calculate stats from orders data instead
      }
      
      // Calculate stats
      const today = new Date().toISOString().split('T')[0];
      const newToday = ordersArray.filter(order => 
        order.createdAt && order.createdAt.startsWith(today)
      ).length;

      const deliveredOrders = ordersArray.filter(order => order.status === 'DELIVERED').length;
      const pendingOrders = ordersArray.filter(order => order.status === 'PENDING').length;
      
      const totalRevenue = ordersArray
        .filter(order => order.status === 'DELIVERED')
        .reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      
      const avgOrderValue = deliveredOrders > 0 ? totalRevenue / deliveredOrders : 0;

      setStats({
        totalOrders: ordersArray.length,
        totalRevenue: totalRevenue.toFixed(2),
        avgOrderValue: avgOrderValue.toFixed(2),
        pendingOrders,
        deliveredOrders,
        growthRate: ordersArray.length > 0 ? ((deliveredOrders / ordersArray.length) * 100).toFixed(1) : 0,
        newToday
      });

      setOrders(ordersArray);

      // Prepare analytics data
      const statusDistribution = {};
      ordersArray.forEach(order => {
        statusDistribution[order.status] = (statusDistribution[order.status] || 0) + 1;
      });

      // Generate monthly data
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return {
          month: date.toLocaleString('default', { month: 'short' }),
          revenue: 0,
          count: 0,
          aov: 0
        };
      }).reverse();

      ordersArray.forEach(order => {
        if (order.createdAt) {
          const orderDate = new Date(order.createdAt);
          const monthIndex = last6Months.findIndex(m => 
            m.month === orderDate.toLocaleString('default', { month: 'short' })
          );
          if (monthIndex !== -1) {
            last6Months[monthIndex].count++;
            if (order.status === 'DELIVERED') {
              last6Months[monthIndex].revenue += order.totalAmount || 0;
            }
          }
        }
      });

      // Calculate AOV for each month
      last6Months.forEach(month => {
        month.aov = month.count > 0 ? month.revenue / month.count : 0;
      });

      setAnalytics({
        statusDistribution,
        monthlyRevenue: last6Months,
        monthlyOrders: last6Months.map(m => ({ month: m.month, count: m.count })),
        monthlyAOV: last6Months,
        totalOrders: ordersArray.length,
        totalRevenue: totalRevenue
      });

      setLoading({
        stats: false,
        orders: false,
        analytics: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading({ stats: false, orders: false, analytics: false });
      
      // Show more specific error message
      const errorMessage = error.message || 'Failed to load order data. Please check your connection and permissions.';
      alert(errorMessage);
      
      // Set empty state
      setOrders([]);
      setStats({
        totalOrders: 0,
        totalRevenue: '0.00',
        avgOrderValue: '0.00',
        pendingOrders: 0,
        deliveredOrders: 0,
        growthRate: '0',
        newToday: 0
      });
      setAnalytics({
        statusDistribution: {},
        monthlyRevenue: [],
        monthlyOrders: [],
        monthlyAOV: [],
        totalOrders: 0,
        totalRevenue: 0
      });
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleOrderStatusUpdate = (orderId, newStatus) => {
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    
    setAnalytics(prevAnalytics => {
      const newStatusDistribution = { ...prevAnalytics.statusDistribution };
      const oldOrder = orders.find(o => o.id === orderId);
      
      if (oldOrder) {
        // Decrement old status count
        newStatusDistribution[oldOrder.status] = Math.max((newStatusDistribution[oldOrder.status] || 1) - 1, 0);
        // Increment new status count
        newStatusDistribution[newStatus] = (newStatusDistribution[newStatus] || 0) + 1;
      }
      
      return {
        ...prevAnalytics,
        statusDistribution: newStatusDistribution
      };
    });
    
    setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
  };

  const handleExportExcel = () => {
    try {
      const exportData = orders.map(order => ({
        'Order ID': order.id,
        'Customer': `${order.user?.firstName} ${order.user?.lastName}`,
        'Email': order.user?.email,
        'Order Date': order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '',
        'Status': order.status,
        'Items Count': order.items?.length || 0,
        'Total Amount': `$${order.totalAmount?.toFixed(2)}`,
        'Payment Status': order.paymentStatus || 'PENDING',
        'Shipping Method': order.shippingMethod || 'Standard',
        'Shipping Address': order.shippingAddress || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');
      XLSX.writeFile(workbook, `orders-export-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file');
    }
  };

  const dashboardStats = [
    {
      title: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      change: '+15.2%',
      icon: ShoppingCart,
      color: '#00A8E8'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue}`,
      change: '+18.7%',
      icon: DollarSign,
      color: '#10B981'
    },
    {
      title: 'Avg Order Value',
      value: `$${stats.avgOrderValue}`,
      change: '+5.3%',
      icon: TrendingUp,
      color: '#F59E0B'
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders.toString(),
      change: '-2.1%',
      icon: Clock,
      color: '#EF4444'
    },
    {
      title: 'Delivered Orders',
      value: stats.deliveredOrders.toString(),
      change: '+12.5%',
      icon: CheckCircle,
      color: '#10B981'
    },
    {
      title: 'Success Rate',
      value: `${stats.growthRate}%`,
      change: '+3.4%',
      icon: Percent,
      color: '#8B5CF6'
    }
  ];

  const totalPages = Math.ceil(orders.length / itemsPerPage);
  const paginatedOrders = orders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="manager-users">
      {/* Header */}
      <div className="users-header">
        <div className="header-left">
          <p>View and manage all orders with advanced analytics</p>
        </div>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportExcel}>
            <Download size={18} />
            Export Excel
          </button>
          <button className="action-btn refresh-btn" onClick={fetchAllData}>
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {dashboardStats.map((stat, index) => (
          <StatCard key={index} {...stat} loading={loading.stats} />
        ))}
      </div>

      {/* Charts */}
      <OrderCharts analytics={analytics} loading={loading.analytics} />

      {/* Order List */}
      <OrderList
        orders={paginatedOrders}
        loading={loading.orders}
        onViewOrder={setSelectedOrder}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={handleOrderStatusUpdate}
        />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerOrders = () => {
  return (
    <ManagerLayout activePage="orders">
      <ManagerOrdersContent />
    </ManagerLayout>
  );
};

export default ManagerOrders;