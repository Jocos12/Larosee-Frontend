// ManagerPayment.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  CreditCard, DollarSign, TrendingUp, RefreshCw, Search,
  BarChart3, PieChart, Calendar, Clock, CheckCircle,
  XCircle, AlertCircle, Download, Filter, ArrowUp,
  ArrowDown, ShoppingCart, Package, Users, Activity,
  Target, Award, TrendingDown, TrendingFlat, ArrowRight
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

  // Paiements
  getAllPayments: (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'DESC') => 
    apiService.fetchWithAuth(`${API_BASE_URL}/payments?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`),
  
  getPaymentById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}`),
  
  getPaymentStatistics: () => apiService.fetchWithAuth(`${API_BASE_URL}/payments/statistics`),
  
  getPaymentMethodStatistics: () => apiService.fetchWithAuth(`${API_BASE_URL}/payments/statistics/by-method`),
  
  updatePaymentStatus: (id, statusData) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/payments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(statusData)
    })
};

// ============= STAT CARD COMPONENT =============
const StatCard = ({ title, value, change, icon: Icon, color, loading, prefix = '' }) => (
  <div className="stat-card" style={{ '--card-color': color }}>
    <div className="stat-icon" style={{ backgroundColor: `${color}20` }}>
      <Icon size={28} color={color} />
    </div>
    <div className="stat-content">
      <h3>{loading ? '...' : `${prefix}${value}`}</h3>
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

// ============= PAYMENT DETAILS MODAL =============
const PaymentDetailsModal = ({ payment, onClose, onStatusUpdate }) => {
  const [status, setStatus] = useState(payment?.status || 'PENDING');
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState('');

  const handleStatusUpdate = async () => {
    if (!payment || status === payment.status) return;
    
    try {
      setLoading(true);
      await apiService.updatePaymentStatus(payment.id, {
        status,
        note: note || `Status changed to ${status}`
      });
      
      if (onStatusUpdate) {
        await onStatusUpdate();
      }
      
      onClose();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update payment status');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'COMPLETED':
        return <CheckCircle size={20} color="#10B981" />;
      case 'PENDING':
        return <Clock size={20} color="#F59E0B" />;
      case 'FAILED':
        return <XCircle size={20} color="#EF4444" />;
      case 'REFUNDED':
        return <ArrowRight size={20} color="#8B5CF6" />;
      default:
        return <AlertCircle size={20} color="#6B7280" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'COMPLETED': return '#10B981';
      case 'PENDING': return '#F59E0B';
      case 'FAILED': return '#EF4444';
      case 'REFUNDED': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!payment) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Payment Details</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            {/* Header */}
            <div className="user-details-header" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  borderRadius: '12px',
                  background: `linear-gradient(135deg, ${getStatusColor(payment.status)}20, ${getStatusColor(payment.status)}10)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {getStatusIcon(payment.status)}
                </div>
                <div>
                  <h3 style={{ color: getStatusColor(payment.status) }}>
                    Payment #{payment.id}
                  </h3>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <span className={`status-badge`} style={{ 
                      background: `${getStatusColor(payment.status)}15`,
                      color: getStatusColor(payment.status)
                    }}>
                      {payment.status}
                    </span>
                    <span className="user-id-badge" style={{ background: '#00A8E815', color: '#00A8E8' }}>
                      {formatCurrency(payment.amount)}
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Status Update Section */}
              <div style={{ width: '100%', marginTop: '1rem', padding: '1rem', background: '#F9FAFB', borderRadius: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                  <Filter size={20} color="#6B7280" />
                  <span style={{ fontWeight: 600, color: '#374151' }}>Update Status</span>
                </div>
                
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'].map((statusOption) => (
                    <button
                      key={statusOption}
                      onClick={() => setStatus(statusOption)}
                      style={{
                        padding: '0.5rem 1rem',
                        border: `2px solid ${status === statusOption ? getStatusColor(statusOption) : '#E5E7EB'}`,
                        background: status === statusOption ? `${getStatusColor(statusOption)}10` : 'white',
                        color: status === statusOption ? getStatusColor(statusOption) : '#6B7280',
                        borderRadius: '8px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                      }}
                    >
                      {getStatusIcon(statusOption)}
                      {statusOption}
                    </button>
                  ))}
                </div>
                
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, color: '#374151' }}>
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note for this status change..."
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #E5E7EB',
                      borderRadius: '8px',
                      fontSize: '0.95rem'
                    }}
                  />
                </div>
                
                <button
                  onClick={handleStatusUpdate}
                  disabled={loading || status === payment.status}
                  style={{
                    padding: '0.75rem 1.5rem',
                    background: loading ? '#9CA3AF' : '#10B981',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontWeight: 600,
                    cursor: loading || status === payment.status ? 'not-allowed' : 'pointer',
                    opacity: loading || status === payment.status ? 0.7 : 1,
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  {loading ? 'Updating...' : 'Update Status'}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </div>
            </div>

            {/* Details Grid */}
            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <CreditCard size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Payment Method</span>
                  <span className="detail-value">{payment.paymentMethod || 'Credit Card'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <ShoppingCart size={20} color="#10B981" />
                </div>
                <div>
                  <span className="detail-label">Order ID</span>
                  <span className="detail-value">#{payment.order?.id || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Users size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Customer</span>
                  <span className="detail-value">
                    {payment.user?.firstName} {payment.user?.lastName}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Calendar size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Transaction Date</span>
                  <span className="detail-value">{formatDate(payment.createdAt)}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Clock size={20} color="#EF4444" />
                </div>
                <div>
                  <span className="detail-label">Last Updated</span>
                  <span className="detail-value">
                    {payment.updatedAt ? formatDate(payment.updatedAt) : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Activity size={20} color="#3B82F6" />
                </div>
                <div>
                  <span className="detail-label">Transaction ID</span>
                  <span className="detail-value" style={{ fontSize: '0.9rem' }}>
                    {payment.transactionId || 'N/A'}
                  </span>
                </div>
              </div>

              {payment.note && (
                <div className="detail-item" style={{ gridColumn: 'span 2' }}>
                  <div className="detail-icon">
                    <AlertCircle size={20} color="#6B7280" />
                  </div>
                  <div>
                    <span className="detail-label">Note</span>
                    <span className="detail-value">{payment.note}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= PAYMENT LIST COMPONENT =============
const PaymentList = ({ payments, loading, onViewPayment, currentPage, totalPages, onPageChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredPayments, setFilteredPayments] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  useEffect(() => {
    if (payments && payments.length > 0) {
      let filtered = payments.filter(payment => {
        const matchesSearch = 
          payment.transactionId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          payment.order?.id?.toString().includes(searchTerm) ||
          payment.amount?.toString().includes(searchTerm);

        const matchesStatus = statusFilter === 'all' || payment.status === statusFilter;
        const matchesMethod = methodFilter === 'all' || payment.paymentMethod === methodFilter;

        return matchesSearch && matchesStatus && matchesMethod;
      });
      setFilteredPayments(filtered);
    }
  }, [payments, searchTerm, statusFilter, methodFilter]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'COMPLETED':
        return <CheckCircle size={14} color="#10B981" />;
      case 'PENDING':
        return <Clock size={14} color="#F59E0B" />;
      case 'FAILED':
        return <XCircle size={14} color="#EF4444" />;
      case 'REFUNDED':
        return <ArrowRight size={14} color="#8B5CF6" />;
      default:
        return <AlertCircle size={14} color="#6B7280" />;
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'COMPLETED': return '#10B981';
      case 'PENDING': return '#F59E0B';
      case 'FAILED': return '#EF4444';
      case 'REFUNDED': return '#8B5CF6';
      default: return '#6B7280';
    }
  };

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>
          <CreditCard size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Payment Directory ({filteredPayments.length} payments)
        </h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by ID, customer, amount..."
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
            <option value="COMPLETED">Completed</option>
            <option value="FAILED">Failed</option>
            <option value="REFUNDED">Refunded</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Filter by Method:</label>
          <select 
            className="filter-select" 
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
          >
            <option value="all">All Methods</option>
            <option value="CREDIT_CARD">Credit Card</option>
            <option value="DEBIT_CARD">Debit Card</option>
            <option value="PAYPAL">PayPal</option>
            <option value="CASH">Cash</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </select>
        </div>
      </div>

      <div className="users-grid-list">
        {loading ? (
          <div className="loading-cell">
            <div className="loading-spinner"></div>
            Loading payments...
          </div>
        ) : filteredPayments.length === 0 ? (
          <div className="empty-cell">
            <CreditCard size={48} color="#007EA7" style={{ opacity: 0.3 }} />
            <p>No payments found matching your criteria</p>
          </div>
        ) : (
          filteredPayments.map((payment) => (
            <div 
              key={payment.id} 
              className="user-card"
              onClick={() => onViewPayment(payment)}
            >
              <div className="user-card-header">
                <span className="user-id-badge">#{payment.id}</span>
                <span className="status-badge" style={{ 
                  background: `${getStatusColor(payment.status)}15`,
                  color: getStatusColor(payment.status)
                }}>
                  {getStatusIcon(payment.status)}
                  {payment.status}
                </span>
              </div>

              <div className="user-card-body">
                <div className="user-avatar-medium" style={{ 
                  background: `linear-gradient(135deg, ${getStatusColor(payment.status)}, ${getStatusColor(payment.status)}80)`
                }}>
                  <DollarSign size={28} color="white" />
                </div>
                <h4 className="user-card-name">
                  {formatCurrency(payment.amount)}
                </h4>
                <span className="role-badge" style={{ 
                  background: '#00A8E815',
                  color: '#00A8E8'
                }}>
                  {payment.paymentMethod || 'Credit Card'}
                </span>
              </div>

              <div className="user-card-info">
                <div className="info-row">
                  <Users size={16} color="#007EA7" />
                  <span>
                    {payment.user?.firstName} {payment.user?.lastName}
                  </span>
                </div>
                <div className="info-row">
                  <ShoppingCart size={16} color="#10B981" />
                  <span>Order #{payment.order?.id || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <Calendar size={16} color="#8B5CF6" />
                  <span>
                    {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
                <div className="info-row">
                  <Activity size={16} color="#F59E0B" />
                  <span style={{ fontSize: '0.8rem', fontFamily: 'monospace' }}>
                    {payment.transactionId?.slice(0, 12) || 'No Transaction ID'}
                  </span>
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
const PaymentCharts = ({ analytics, loading }) => {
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

  const colors = ['#00A8E8', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#8B5CF6'];

  return (
    <div className="charts-section">
      {/* First Row - Status Distribution Donut Chart */}
      <div className="chart-row-single">
        <div className="chart-container chart-large">
          <div className="chart-header">
            <div>
              <h3>Payment Status Distribution</h3>
              <p className="chart-subtitle">Interactive status breakdown with percentages</p>
            </div>
            <PieChart size={24} color="#007EA7" />
          </div>
          <div className="donut-chart-container">
            <div className="donut-chart-wrapper">
              {analytics.statusDistribution && Object.entries(analytics.statusDistribution).map(([status, count], index) => {
                const percentage = ((count / analytics.totalPayments) * 100).toFixed(1);
                return (
                  <div key={status} className="donut-segment" style={{ '--segment-color': colors[index % colors.length] }}>
                    <div className="donut-segment-visual">
                      <div 
                        className="donut-circle"
                        style={{ 
                          background: `conic-gradient(${colors[index % colors.length]} ${percentage}%, transparent 0)`,
                          transform: `rotate(${index * 72}deg)`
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
                        <span className="donut-count">{count} payments</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Second Row - Bar Chart & Method Distribution */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Monthly Revenue</h3>
              <p className="chart-subtitle">Last 6 months revenue trend</p>
            </div>
            <BarChart3 size={24} color="#007EA7" />
          </div>
          <div className="bar-chart-modern">
            {analytics.monthlyRevenue && analytics.monthlyRevenue.map((month, index) => {
              const maxRevenue = Math.max(...analytics.monthlyRevenue.map(m => m.revenue));
              const heightPercent = maxRevenue > 0 ? (month.revenue / maxRevenue) * 100 : 0;
              return (
                <div key={index} className="bar-item">
                  <div className="bar-value-top">${(month.revenue / 1000).toFixed(1)}k</div>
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
              <h3>Payment Methods Usage</h3>
              <p className="chart-subtitle">Distribution by payment method</p>
            </div>
            <CreditCard size={24} color="#007EA7" />
          </div>
          <div className="histogram-chart">
            {analytics.methodDistribution && Object.entries(analytics.methodDistribution).map(([method, data], index) => {
              const percentage = ((data.count / analytics.totalPayments) * 100).toFixed(1);
              return (
                <div key={method} className="histogram-item">
                  <div className="histogram-label">{method}</div>
                  <div className="histogram-bar-container">
                    <div 
                      className="histogram-bar"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: colors[index % colors.length]
                      }}
                    >
                      <span className="histogram-value">{data.count} ({percentage}%)</span>
                    </div>
                  </div>
                  <div className={`histogram-variance ${data.revenueTrend >= 0 ? 'positive' : 'negative'}`}>
                    {data.revenueTrend >= 0 ? '+' : ''}{data.revenueTrend}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Third Row - Circle Progress & Comparison */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Success Rate & Metrics</h3>
              <p className="chart-subtitle">Key performance indicators</p>
            </div>
            <Target size={24} color="#007EA7" />
          </div>
          <div className="circle-progress-grid">
            {analytics.performanceMetrics && Object.entries(analytics.performanceMetrics).map(([metric, value], index) => {
              const metricData = {
                'Success Rate': { value: value, color: '#10B981', suffix: '%' },
                'Avg Amount': { value: value, color: '#00A8E8', prefix: '$' },
                'Transactions/Day': { value: value, color: '#8B5CF6', suffix: '' }
              }[metric];
              
              if (!metricData) return null;
              
              const circumference = 2 * Math.PI * 70;
              const strokeDashoffset = circumference - (value / 100) * circumference;
              
              return (
                <div key={metric} className="circle-progress-item">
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
                        stroke: metricData.color,
                        strokeDasharray: circumference,
                        strokeDashoffset: metric === 'Avg Amount' ? circumference - (value / 500) * circumference : strokeDashoffset
                      }}
                    />
                    <text x="80" y="75" className="circle-progress-percent">
                      {metricData.prefix || ''}{value}{metricData.suffix || ''}
                    </text>
                    <text x="80" y="95" className="circle-progress-label">{metric}</text>
                  </svg>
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
              const target = analytics.monthlyTargets?.[index] || month.revenue * 1.2;
              const achievement = ((month.revenue / target) * 100).toFixed(0);
              const isAboveTarget = month.revenue >= target;
              
              return (
                <div key={index} className="comparison-row">
                  <div className="comparison-month-label">{month.month}</div>
                  <div className="comparison-bar-dual">
                    <div className="comparison-bar-actual" style={{ width: `${Math.min((month.revenue / analytics.maxRevenue) * 100, 100)}%` }}>
                      <span>${(month.revenue / 1000).toFixed(0)}k</span>
                    </div>
                    <div className="comparison-bar-target" style={{ left: `${(target / analytics.maxRevenue) * 100}%` }}></div>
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
const ManagerPaymentContent = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalPayments: 0,
    avgTransaction: 0,
    successRate: 0,
    pendingPayments: 0,
    monthlyGrowth: 0
  });
  
  const [payments, setPayments] = useState([]);
  const [analytics, setAnalytics] = useState({
    statusDistribution: {},
    monthlyRevenue: [],
    methodDistribution: {},
    performanceMetrics: {},
    totalPayments: 0,
    maxRevenue: 0,
    monthlyTargets: []
  });
  
  const [loading, setLoading] = useState({
    stats: true,
    payments: true,
    analytics: true
  });
  
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  const fetchAllData = useCallback(async () => {
    try {
      // Fetch payments
      const paymentsResponse = await apiService.getAllPayments(0, 100);
      const paymentsData = paymentsResponse?.data || [];
      
      // Fetch statistics
      const statsResponse = await apiService.getPaymentStatistics();
      const statsData = statsResponse?.data || {};
      
      // Fetch method statistics
      const methodStatsResponse = await apiService.getPaymentMethodStatistics();
      const methodStatsData = methodStatsResponse?.data || [];

      // Calculate stats
      const totalRevenue = statsData.totalRevenue || 0;
      const totalPayments = statsData.totalTransactions || paymentsData.length;
      const avgTransaction = totalPayments > 0 ? totalRevenue / totalPayments : 0;
      const successRate = statsData.successRate || 0;
      const pendingPayments = paymentsData.filter(p => p.status === 'PENDING').length;
      
      // Calculate monthly growth (simplified)
      const lastMonthRevenue = totalRevenue * 0.85; // Simulated
      const monthlyGrowth = totalRevenue > 0 ? ((totalRevenue - lastMonthRevenue) / lastMonthRevenue * 100).toFixed(1) : 0;

      setStats({
        totalRevenue,
        totalPayments,
        avgTransaction,
        successRate,
        pendingPayments,
        monthlyGrowth: parseFloat(monthlyGrowth)
      });

      setPayments(paymentsData);

      // Prepare analytics data
      const statusDistribution = {};
      paymentsData.forEach(payment => {
        statusDistribution[payment.status] = (statusDistribution[payment.status] || 0) + 1;
      });

      // Method distribution
      const methodDistribution = {};
      methodStatsData.forEach(method => {
        methodDistribution[method.method] = {
          count: method.count,
          revenueTrend: Math.random() > 0.5 ? Math.random() * 20 : -Math.random() * 10
        };
      });

      // Monthly revenue (last 6 months - simulated)
      const monthlyRevenue = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const monthName = date.toLocaleString('default', { month: 'short' });
        const revenue = totalRevenue * (0.8 + Math.random() * 0.4) / 6;
        return { month: monthName, revenue };
      }).reverse();

      const maxRevenue = Math.max(...monthlyRevenue.map(m => m.revenue));

      // Performance metrics
      const performanceMetrics = {
        'Success Rate': successRate,
        'Avg Amount': avgTransaction,
        'Transactions/Day': (totalPayments / 30).toFixed(1)
      };

      // Monthly targets (simulated)
      const monthlyTargets = monthlyRevenue.map(month => month.revenue * 1.2);

      setAnalytics({
        statusDistribution,
        monthlyRevenue,
        methodDistribution,
        performanceMetrics,
        totalPayments,
        maxRevenue,
        monthlyTargets
      });

      setLoading({
        stats: false,
        payments: false,
        analytics: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load payment data. Please check your connection and permissions.');
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleExportExcel = () => {
    try {
      const exportData = payments.map(payment => ({
        'Payment ID': payment.id,
        'Transaction ID': payment.transactionId || '',
        'Amount': payment.amount,
        'Currency': payment.currency || 'USD',
        'Status': payment.status,
        'Payment Method': payment.paymentMethod,
        'Customer': `${payment.user?.firstName || ''} ${payment.user?.lastName || ''}`.trim(),
        'Order ID': payment.order?.id || '',
        'Created Date': payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : '',
        'Last Updated': payment.updatedAt ? new Date(payment.updatedAt).toLocaleDateString() : '',
        'Note': payment.note || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Payments');
      XLSX.writeFile(workbook, `payments-export-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file');
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const dashboardStats = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      change: `+${stats.monthlyGrowth}%`,
      icon: DollarSign,
      color: '#10B981'
    },
    {
      title: 'Total Payments',
      value: stats.totalPayments.toLocaleString(),
      change: '+15.2%',
      icon: CreditCard,
      color: '#00A8E8'
    },
    {
      title: 'Avg Transaction',
      value: formatCurrency(stats.avgTransaction),
      change: '+8.7%',
      icon: TrendingUp,
      color: '#8B5CF6'
    },
    {
      title: 'Success Rate',
      value: `${stats.successRate}%`,
      change: '+2.3%',
      icon: CheckCircle,
      color: '#10B981'
    },
    {
      title: 'Pending Payments',
      value: stats.pendingPayments.toString(),
      change: '-5.1%',
      icon: Clock,
      color: '#F59E0B'
    },
    {
      title: 'Monthly Growth',
      value: `${stats.monthlyGrowth}%`,
      change: stats.monthlyGrowth >= 0 ? '+3.4%' : '-2.1%',
      icon: stats.monthlyGrowth >= 0 ? TrendingUp : TrendingDown,
      color: stats.monthlyGrowth >= 0 ? '#10B981' : '#EF4444'
    }
  ];

  const totalPages = Math.ceil(payments.length / itemsPerPage);
  const paginatedPayments = payments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="manager-users">
      {/* Header */}
      <div className="users-header">
        <div className="header-left">
          <h1>Payment Management Dashboard</h1>
          <p>View and manage all payments with advanced analytics</p>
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
      <PaymentCharts analytics={analytics} loading={loading.analytics} />

      {/* Payment List */}
      <PaymentList
        payments={paginatedPayments}
        loading={loading.payments}
        onViewPayment={setSelectedPayment}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Payment Details Modal */}
      {selectedPayment && (
        <PaymentDetailsModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onStatusUpdate={fetchAllData}
        />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerPayment = () => {
  return (
    <ManagerLayout activePage="payments">
      <ManagerPaymentContent />
    </ManagerLayout>
  );
};

export default ManagerPayment;