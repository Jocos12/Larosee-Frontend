// ManagerReview.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  ShoppingBag, Package, Download, RefreshCw, Search,
  BarChart3, PieChart, TrendingUp, ArrowUp, ArrowDown,
  Calendar, DollarSign, Clock, MapPin, Truck, CheckCircle,
  XCircle, AlertCircle, Filter, TrendingDown, Users,
  CreditCard, Target, Award, Activity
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
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }
    
    return response.json();
  },

  getAllOrders: () => apiService.fetchWithAuth(`${API_BASE_URL}/orders`),
  getOrderStatistics: () => apiService.fetchWithAuth(`${API_BASE_URL}/orders/statistics`),
  updateOrderStatus: (orderId, status) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    })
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
    { value: 'PENDING', label: 'Pending', color: '#F59E0B' },
    { value: 'PROCESSING', label: 'Processing', color: '#3B82F6' },
    { value: 'SHIPPED', label: 'Shipped', color: '#8B5CF6' },
    { value: 'DELIVERED', label: 'Delivered', color: '#10B981' },
    { value: 'CANCELLED', label: 'Cancelled', color: '#EF4444' }
  ];

  const getStatusIcon = (status) => {
    switch(status) {
      case 'DELIVERED': return <CheckCircle size={16} />;
      case 'CANCELLED': return <XCircle size={16} />;
      default: return <AlertCircle size={16} />;
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (updating || !order || order.status === newStatus) return;
    
    try {
      setUpdating(true);
      await apiService.updateOrderStatus(order.id, newStatus);
      if (onStatusUpdate) {
        onStatusUpdate(order.id, newStatus);
      }
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update order status');
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option ? option.color : '#6B7280';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Order Details</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            <div className="user-details-header">
              <div className="user-avatar-large" style={{ background: `linear-gradient(135deg, ${getStatusColor(order.status)}, #003459)` }}>
                <ShoppingBag size={32} color="white" />
              </div>
              <div>
                <h3>Order #{order.id}</h3>
                <span 
                  className="status-badge" 
                  style={{ 
                    background: `linear-gradient(135deg, ${getStatusColor(order.status)}20, ${getStatusColor(order.status)}10)`,
                    color: getStatusColor(order.status)
                  }}
                >
                  {getStatusIcon(order.status)}
                  {statusOptions.find(opt => opt.value === order.status)?.label || order.status}
                </span>
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <DollarSign size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Total Amount</span>
                  <span className="detail-value">${order.totalAmount?.toFixed(2) || '0.00'}</span>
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
                  <Calendar size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Order Date</span>
                  <span className="detail-value">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <CreditCard size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Payment Method</span>
                  <span className="detail-value">{order.paymentMethod || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <MapPin size={20} color="#EF4444" />
                </div>
                <div>
                  <span className="detail-label">Shipping Address</span>
                  <span className="detail-value">{order.shippingAddress || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Truck size={20} color="#3B82F6" />
                </div>
                <div>
                  <span className="detail-label">Items Count</span>
                  <span className="detail-value">{order.items?.length || 0} items</span>
                </div>
              </div>
            </div>

            {/* Status Update Section */}
            <div className="data-card" style={{ marginTop: '2rem' }}>
              <div className="card-header">
                <h3>Update Order Status</h3>
              </div>
              <div className="filter-controls">
                <div className="filter-group">
                  <label>Select New Status:</label>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    {statusOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => handleStatusChange(option.value)}
                        disabled={updating || order.status === option.value}
                        style={{
                          padding: '0.75rem 1.5rem',
                          border: `2px solid ${order.status === option.value ? option.color : option.color}30`,
                          borderRadius: '12px',
                          background: order.status === option.value 
                            ? `${option.color}20` 
                            : 'white',
                          color: order.status === option.value ? option.color : '#003459',
                          cursor: order.status === option.value ? 'default' : 'pointer',
                          fontWeight: 600,
                          transition: 'all 0.3s ease',
                          opacity: updating ? 0.6 : 1,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem'
                        }}
                        onMouseOver={(e) => {
                          if (order.status !== option.value && !updating) {
                            e.currentTarget.style.background = `${option.color}15`;
                          }
                        }}
                        onMouseOut={(e) => {
                          if (order.status !== option.value && !updating) {
                            e.currentTarget.style.background = 'white';
                          }
                        }}
                      >
                        {getStatusIcon(option.value)}
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              {updating && (
                <div style={{ textAlign: 'center', padding: '1rem', color: '#007EA7' }}>
                  Updating status...
                </div>
              )}
            </div>

            {/* Order Items */}
            {order.items && order.items.length > 0 && (
              <div className="data-card" style={{ marginTop: '2rem' }}>
                <div className="card-header">
                  <h3>Order Items</h3>
                </div>
                <div className="users-grid-list">
                  {order.items.map((item, index) => (
                    <div key={index} className="user-card">
                      <div className="user-card-body">
                        <h4 className="user-card-name">{item.productName || `Product ${item.productId}`}</h4>
                        <div className="user-card-info">
                          <div className="info-row">
                            <Package size={16} color="#007EA7" />
                            <span>Quantity: {item.quantity}</span>
                          </div>
                          <div className="info-row">
                            <DollarSign size={16} color="#10B981" />
                            <span>Price: ${item.price?.toFixed(2)}</span>
                          </div>
                          <div className="info-row">
                            <DollarSign size={16} color="#8B5CF6" />
                            <span>Subtotal: ${(item.quantity * item.price)?.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= ORDER LIST COMPONENT =============
const OrderList = ({ orders, loading, onViewOrder, currentPage, totalPages, onPageChange, onStatusUpdate }) => {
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

        const matchesDate = dateFilter === 'all' || (
          order.createdAt && new Date(order.createdAt) > getDateFilter(dateFilter)
        );

        return matchesSearch && matchesStatus && matchesDate;
      });
      setFilteredOrders(filtered);
    }
  }, [orders, searchTerm, statusFilter, dateFilter]);

  const getDateFilter = (filter) => {
    const now = new Date();
    switch(filter) {
      case 'today':
        now.setHours(0, 0, 0, 0);
        return now;
      case 'week':
        now.setDate(now.getDate() - 7);
        return now;
      case 'month':
        now.setMonth(now.getMonth() - 1);
        return now;
      default:
        return new Date(0);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'PENDING': '#F59E0B',
      'PROCESSING': '#3B82F6',
      'SHIPPED': '#8B5CF6',
      'DELIVERED': '#10B981',
      'CANCELLED': '#EF4444'
    };
    return colors[status] || '#6B7280';
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'DELIVERED': return <CheckCircle size={14} />;
      case 'CANCELLED': return <XCircle size={14} />;
      default: return <AlertCircle size={14} />;
    }
  };

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>
          <ShoppingBag size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Orders Directory ({filteredOrders.length} orders)
        </h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by order ID, customer name, or email..."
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
            <ShoppingBag size={48} color="#007EA7" style={{ opacity: 0.3 }} />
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
                <span 
                  className="status-badge"
                  style={{ 
                    background: `linear-gradient(135deg, ${getStatusColor(order.status)}20, ${getStatusColor(order.status)}10)`,
                    color: getStatusColor(order.status)
                  }}
                >
                  {getStatusIcon(order.status)}
                  {order.status}
                </span>
              </div>

              <div className="user-card-body">
                <div className="user-avatar-medium" style={{ background: `linear-gradient(135deg, ${getStatusColor(order.status)}, #003459)` }}>
                  <ShoppingBag size={24} color="white" />
                </div>
                <h4 className="user-card-name">Order #{order.id}</h4>
                <span className="role-badge" style={{ background: 'rgba(0, 168, 232, 0.15)', color: '#00A8E8' }}>
                  <DollarSign size={12} />
                  ${order.totalAmount?.toFixed(2)}
                </span>
              </div>

              <div className="user-card-info">
                <div className="info-row">
                  <Users size={16} color="#007EA7" />
                  <span>{order.user?.firstName} {order.user?.lastName}</span>
                </div>
                <div className="info-row">
                  <Calendar size={16} color="#10B981" />
                  <span>{order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
                <div className="info-row">
                  <Package size={16} color="#8B5CF6" />
                  <span>{order.items?.length || 0} items</span>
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

  const colors = ['#00A8E8', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#3B82F6'];

  return (
    <div className="charts-section">
      {/* First Row - Status Distribution with Donut Chart */}
      <div className="chart-row-single">
        <div className="chart-container chart-large">
          <div className="chart-header">
            <div>
              <h3>Order Distribution by Status</h3>
              <p className="chart-subtitle">Interactive status breakdown with percentages</p>
            </div>
            <PieChart size={24} color="#007EA7" />
          </div>
          <div className="donut-chart-container">
            <div className="donut-chart-wrapper">
              {analytics.statusDistribution && Object.entries(analytics.statusDistribution).map(([status, count], index) => {
                const percentage = ((count / analytics.totalOrders) * 100).toFixed(1);
                return (
                  <div key={status} className="donut-segment" style={{ '--segment-color': colors[index % colors.length] }}>
                    <div className="donut-segment-visual">
                      <div 
                        className="donut-circle"
                        style={{ 
                          background: `conic-gradient(${colors[index % colors.length]} ${percentage}%, transparent 0)`,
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
                        style={{ backgroundColor: colors[index % colors.length] }}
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
            <BarChart3 size={24} color="#007EA7" />
          </div>
          <div className="bar-chart-modern">
            {analytics.monthlyRevenue && analytics.monthlyRevenue.map((month, index) => {
              const maxRevenue = Math.max(...analytics.monthlyRevenue.map(m => m.revenue));
              const heightPercent = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
              return (
                <div key={index} className="bar-item">
                  <div className="bar-value-top">${month.revenue?.toFixed(0)}</div>
                  <div 
                    className="bar-fill-modern" 
                    style={{ 
                      height: `${Math.max(heightPercent, 5)}%`,
                      background: `linear-gradient(180deg, ${colors[index % colors.length]}, ${colors[(index + 1) % colors.length]})`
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
            {analytics.monthlyOrders && analytics.monthlyOrders.map((month, index) => {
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
                        width: `${(month.count / analytics.totalOrders) * 100}%`,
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
              <p className="chart-subtitle">Circle progress visualization</p>
            </div>
            <Target size={24} color="#007EA7" />
          </div>
          <div className="circle-progress-grid">
            {analytics.monthlyRevenue && analytics.monthlyRevenue.map((month, index) => {
              const avgValue = month.revenue / (analytics.monthlyOrders?.[index]?.count || 1);
              const maxAvg = Math.max(...analytics.monthlyRevenue.map((m, idx) => 
                m.revenue / (analytics.monthlyOrders?.[idx]?.count || 1)
              ));
              const percentage = maxAvg > 0 ? (avgValue / maxAvg) * 100 : 0;
              const circumference = 2 * Math.PI * 70;
              const strokeDashoffset = circumference - (percentage / 100) * circumference;
              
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
                        stroke: colors[index % colors.length],
                        strokeDasharray: circumference,
                        strokeDashoffset: strokeDashoffset
                      }}
                    />
                    <text x="80" y="75" className="circle-progress-percent">${avgValue.toFixed(0)}</text>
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
            {analytics.monthlyRevenue && analytics.monthlyRevenue.map((month, index) => {
              const target = analytics.monthlyRevenue.reduce((sum, m) => sum + m.revenue, 0) / 6;
              const achievement = ((month.revenue / target) * 100).toFixed(0);
              const isAboveTarget = month.revenue >= target;
              
              return (
                <div key={index} className="comparison-row">
                  <div className="comparison-month-label">{month.month}</div>
                  <div className="comparison-bar-dual">
                    <div className="comparison-bar-actual" style={{ width: `${Math.min((month.revenue / target) * 50, 100)}%` }}>
                      <span>${month.revenue.toFixed(0)}</span>
                    </div>
                    <div className="comparison-bar-target" style={{ left: '50%' }}></div>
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
const ManagerReviewContent = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
    pendingOrders: 0,
    deliveredOrders: 0,
    cancelledOrders: 0
  });
  
  const [orders, setOrders] = useState([]);
  const [analytics, setAnalytics] = useState({
    statusDistribution: {},
    monthlyRevenue: [],
    monthlyOrders: [],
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
      const ordersData = await apiService.getAllOrders();
      const statisticsData = await apiService.getOrderStatistics();

      if (!Array.isArray(ordersData)) {
        throw new Error('Invalid orders data format');
      }

      const ordersArray = ordersData;

      // Calculate statistics
      const totalRevenue = ordersArray.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      const pendingOrders = ordersArray.filter(order => order.status === 'PENDING').length;
      const deliveredOrders = ordersArray.filter(order => order.status === 'DELIVERED').length;
      const cancelledOrders = ordersArray.filter(order => order.status === 'CANCELLED').length;
      const avgOrderValue = ordersArray.length > 0 ? totalRevenue / ordersArray.length : 0;

      setStats({
        totalOrders: ordersArray.length,
        totalRevenue,
        avgOrderValue: avgOrderValue.toFixed(2),
        pendingOrders,
        deliveredOrders,
        cancelledOrders
      });

      setOrders(ordersArray);

      // Calculate analytics
      const statusDistribution = {};
      ordersArray.forEach(order => {
        statusDistribution[order.status] = (statusDistribution[order.status] || 0) + 1;
      });

      // Last 6 months data
      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return {
          month: date.toLocaleString('default', { month: 'short' }),
          revenue: 0,
          count: 0
        };
      }).reverse();

      ordersArray.forEach(order => {
        if (order.createdAt) {
          const orderDate = new Date(order.createdAt);
          const monthIndex = last6Months.findIndex(m => 
            m.month === orderDate.toLocaleString('default', { month: 'short' })
          );
          if (monthIndex !== -1) {
            last6Months[monthIndex].revenue += order.totalAmount || 0;
            last6Months[monthIndex].count++;
          }
        }
      });

      setAnalytics({
        statusDistribution,
        monthlyRevenue: last6Months.map(m => ({ month: m.month, revenue: m.revenue })),
        monthlyOrders: last6Months.map(m => ({ month: m.month, count: m.count })),
        totalOrders: ordersArray.length,
        totalRevenue
      });

      setLoading({
        stats: false,
        orders: false,
        analytics: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load order data. Please check your connection and permissions.');
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleStatusUpdate = (orderId, newStatus) => {
    setOrders(prevOrders => 
      prevOrders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      )
    );
    
    // Update analytics
    setAnalytics(prev => {
      const newStatusDistribution = { ...prev.statusDistribution };
      const oldStatus = orders.find(o => o.id === orderId)?.status;
      
      if (oldStatus) {
        newStatusDistribution[oldStatus] = Math.max(0, (newStatusDistribution[oldStatus] || 0) - 1);
      }
      newStatusDistribution[newStatus] = (newStatusDistribution[newStatus] || 0) + 1;
      
      return {
        ...prev,
        statusDistribution: newStatusDistribution
      };
    });
  };

  const handleExportExcel = () => {
    try {
      const exportData = orders.map(order => ({
        'Order ID': order.id,
        'Customer Name': `${order.user?.firstName || ''} ${order.user?.lastName || ''}`,
        'Customer Email': order.user?.email || '',
        'Total Amount': order.totalAmount?.toFixed(2) || '0.00',
        'Status': order.status,
        'Order Date': order.createdAt ? new Date(order.createdAt).toLocaleDateString() : '',
        'Payment Method': order.paymentMethod || '',
        'Items Count': order.items?.length || 0,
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
      icon: ShoppingBag,
      color: '#00A8E8'
    },
    {
      title: 'Total Revenue',
      value: `$${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      change: '+22.5%',
      icon: DollarSign,
      color: '#10B981'
    },
    {
      title: 'Avg Order Value',
      value: `$${stats.avgOrderValue}`,
      change: '+8.7%',
      icon: TrendingUp,
      color: '#007EA7'
    },
    {
      title: 'Pending Orders',
      value: stats.pendingOrders.toString(),
      change: '+5.2%',
      icon: Clock,
      color: '#F59E0B'
    },
    {
      title: 'Delivered Orders',
      value: stats.deliveredOrders.toString(),
      change: '+12.3%',
      icon: CheckCircle,
      color: '#8B5CF6'
    },
    {
      title: 'Cancelled Orders',
      value: stats.cancelledOrders.toString(),
      change: '-2.1%',
      icon: XCircle,
      color: '#EF4444'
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
          <h1>Order Management Dashboard</h1>
          <p>View and manage all orders with advanced visualizations</p>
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
        onStatusUpdate={handleStatusUpdate}
      />

      {/* Order Details Modal */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerReview = () => {
  return (
    <ManagerLayout activePage="orders">
      <ManagerReviewContent />
    </ManagerLayout>
  );
};

export default ManagerReview;