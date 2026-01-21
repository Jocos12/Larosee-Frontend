// ManagerDelivery.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  Truck, Package, Download, RefreshCw, Search,
  BarChart3, PieChart, TrendingUp, ArrowUp, ArrowDown,
  Calendar, MapPin, Clock, CheckCircle, XCircle,
  AlertCircle, Activity, Target, Award, Filter, Eye, Edit,
  Users, Navigation, FileText
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  BarChart, Bar, LineChart, Line, PieChart as RechartsPieChart,
  Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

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

  getAllDeliveries: () => apiService.fetchWithAuth(`${API_BASE_URL}/deliveries`),
  getDeliveryById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}`),
  updateDeliveryStatus: (id, status, notes) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status, deliveryNotes: notes })
    }),
  getDeliveryStats: () => apiService.fetchWithAuth(`${API_BASE_URL}/deliveries/stats`)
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

// ============= DELIVERY DETAILS MODAL =============
const DeliveryDetailsModal = ({ delivery, onClose, onStatusUpdate }) => {
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState(delivery.deliveryNotes || '');
  const [newStatus, setNewStatus] = useState(delivery.status);
  
  const statusOptions = [
    { value: 'PENDING', label: 'Pending', color: '#F59E0B' },
    { value: 'ASSIGNED', label: 'Assigned', color: '#3B82F6' },
    { value: 'IN-TRANSIT', label: 'In Transit', color: '#8B5CF6' },
    { value: 'DELIVERED', label: 'Delivered', color: '#10B981' },
    { value: 'FAILED', label: 'Failed', color: '#EF4444' }
  ];

  const getStatusColor = (status) => {
    const statusUpper = (status || '').toUpperCase();
    const statusOption = statusOptions.find(s => s.value.toUpperCase() === statusUpper);
    if (statusOption) return statusOption.color;
    
    // Fallback mapping
    switch(statusUpper) {
      case 'PENDING': return '#F59E0B';
      case 'ASSIGNED': return '#3B82F6';
      case 'IN-TRANSIT':
      case 'IN_TRANSIT':
      case 'OUT_FOR_DELIVERY':
      case 'OUT-FOR-DELIVERY': return '#8B5CF6';
      case 'DELIVERED': return '#10B981';
      case 'FAILED': return '#EF4444';
      default: return '#007EA7';
    }
  };

  const handleStatusUpdate = async () => {
    if (newStatus === delivery.status && notes === (delivery.deliveryNotes || '')) {
      return;
    }
    
    setUpdating(true);
    try {
      // Convert status to lowercase for backend (backend expects: pending, assigned, in-transit, delivered, failed)
      const statusForBackend = newStatus.toLowerCase().replace('_', '-');
      console.log('Updating delivery status:', { id: delivery.id, status: statusForBackend, notes });
      await apiService.updateDeliveryStatus(delivery.id, statusForBackend, notes);
      if (onStatusUpdate) {
        onStatusUpdate(delivery.id, newStatus, notes);
      }
      alert('Delivery status updated successfully!');
    } catch (error) {
      console.error('Error updating status:', error);
      alert(`Failed to update delivery status: ${error.message || 'Unknown error'}`);
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <h2>Delivery Details - {delivery.trackingNumber}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            <div className="user-details-header">
              <div className="user-avatar-large" style={{ 
                background: `linear-gradient(135deg, ${getStatusColor(delivery.status)}, #003459)` 
              }}>
                <Truck size={32} color="white" />
              </div>
              <div>
                <h3>Tracking: {delivery.trackingNumber}</h3>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  <span className="status-badge" style={{ 
                    background: `${getStatusColor(delivery.status)}20`,
                    color: getStatusColor(delivery.status),
                    border: `1px solid ${getStatusColor(delivery.status)}40`
                  }}>
                    {(() => {
                      const status = (delivery.status || '').toUpperCase();
                      if (status === 'IN-TRANSIT' || status === 'IN_TRANSIT') return 'In Transit';
                      if (status === 'OUT_FOR_DELIVERY' || status === 'OUT-FOR-DELIVERY') return 'Out for Delivery';
                      return delivery.status?.replace('_', ' ').replace('-', ' ') || 'Unknown';
                    })()}
                  </span>
                  <span className="role-badge customer">
                    Order #{delivery.orderId || delivery.order?.id}
                  </span>
                </div>
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <Users size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Customer Name</span>
                  <span className="detail-value">
                    {delivery.recipientName || delivery.order?.user?.firstName + ' ' + delivery.order?.user?.lastName || 'N/A'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <MapPin size={20} color="#10B981" />
                </div>
                <div>
                  <span className="detail-label">Delivery Address</span>
                  <span className="detail-value">
                    {delivery.deliveryAddress || delivery.order?.shippingAddress || 'Not provided'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Truck size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Assigned Driver</span>
                  <span className="detail-value">
                    {delivery.deliveryPerson?.name || delivery.deliveryPersonName || 'Not assigned'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Calendar size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Estimated Delivery</span>
                  <span className="detail-value">
                    {formatDate(delivery.estimatedDeliveryDate)}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Clock size={20} color="#3B82F6" />
                </div>
                <div>
                  <span className="detail-label">Created Date</span>
                  <span className="detail-value">
                    {formatDate(delivery.createdAt)}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Activity size={20} color="#EF4444" />
                </div>
                <div>
                  <span className="detail-label">Current Location</span>
                  <span className="detail-value">
                    {delivery.currentLocation || 'Not available'}
                  </span>
                </div>
              </div>
            </div>

            {/* Delivery Timeline */}
            {delivery.timeline && delivery.timeline.length > 0 && (
              <div style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#003459' }}>Delivery Timeline</h3>
                <div style={{ 
                  background: 'rgba(232, 244, 248, 0.3)', 
                  borderRadius: '12px',
                  padding: '1rem'
                }}>
                  {delivery.timeline.map((event, index) => (
                    <div key={index} style={{
                      display: 'flex',
                      gap: '1rem',
                      padding: '0.75rem',
                      borderBottom: index < delivery.timeline.length - 1 ? '1px solid rgba(0, 168, 232, 0.1)' : 'none'
                    }}>
                      <div style={{ 
                        width: '12px', 
                        height: '12px', 
                        borderRadius: '50%', 
                        background: '#00A8E8',
                        marginTop: '0.25rem',
                        flexShrink: 0
                      }}></div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: '600', color: '#003459' }}>
                          {event.status || event.event}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#007EA7' }}>
                          {formatDate(event.timestamp || event.date)}
                        </div>
                        {event.notes && (
                          <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                            {event.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Status Update Section */}
            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#003459' }}>Update Delivery Status</h3>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#007EA7', fontWeight: '600' }}>
                  New Status:
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  disabled={updating}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid rgba(0, 168, 232, 0.2)',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    color: '#003459',
                    background: 'white'
                  }}
                >
                  {statusOptions.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: '#007EA7', fontWeight: '600' }}>
                  Delivery Notes:
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  disabled={updating}
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '2px solid rgba(0, 168, 232, 0.2)',
                    borderRadius: '10px',
                    fontSize: '0.95rem',
                    color: '#003459',
                    background: 'white',
                    resize: 'vertical'
                  }}
                  placeholder="Add delivery notes or updates..."
                />
              </div>
              <button
                onClick={handleStatusUpdate}
                disabled={updating || newStatus === delivery.status}
                style={{
                  width: '100%',
                  padding: '0.875rem',
                  background: updating ? '#94a3b8' : 'linear-gradient(135deg, #00A8E8, #007EA7)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontWeight: '700',
                  cursor: updating ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease'
                }}
              >
                {updating ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= DELIVERY LIST COMPONENT =============
const DeliveryList = ({ deliveries, loading, onViewDelivery, currentPage, totalPages, onPageChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredDeliveries, setFilteredDeliveries] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (deliveries && deliveries.length > 0) {
      let filtered = deliveries.filter(delivery => {
        const matchesSearch = 
          delivery.trackingNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          delivery.orderId?.toString().includes(searchTerm) ||
          delivery.recipientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          delivery.order?.user?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          delivery.order?.user?.lastName?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'all' || 
          (delivery.status || '').toUpperCase() === statusFilter.toUpperCase();

        const matchesDate = () => {
          if (dateFilter === 'all') return true;
          if (dateFilter === 'custom' && startDate && endDate) {
            const deliveryDate = new Date(delivery.createdAt);
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59);
            return deliveryDate >= start && deliveryDate <= end;
          }
          
          const deliveryDate = new Date(delivery.createdAt);
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          
          switch(dateFilter) {
            case 'today':
              return deliveryDate.toDateString() === today.toDateString();
            case 'week':
              const weekAgo = new Date(today);
              weekAgo.setDate(today.getDate() - 7);
              return deliveryDate >= weekAgo;
            case 'month':
              const monthAgo = new Date(today);
              monthAgo.setMonth(today.getMonth() - 1);
              return deliveryDate >= monthAgo;
            default:
              return true;
          }
        };

        return matchesSearch && matchesStatus && matchesDate();
      });
      
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setFilteredDeliveries(filtered);
    }
  }, [deliveries, searchTerm, statusFilter, dateFilter, startDate, endDate]);

  const getStatusColor = (status) => {
    const statusUpper = (status || '').toUpperCase();
    switch(statusUpper) {
      case 'PENDING': return '#F59E0B';
      case 'PROCESSING': return '#3B82F6';
      case 'OUT_FOR_DELIVERY':
      case 'OUT-FOR-DELIVERY':
      case 'IN-TRANSIT':
      case 'IN_TRANSIT':
      case 'ASSIGNED': return '#8B5CF6';
      case 'DELIVERED': return '#10B981';
      case 'FAILED': return '#EF4444';
      default: return '#007EA7';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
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
          <Truck size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Delivery Directory ({filteredDeliveries.length} deliveries)
        </h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by tracking number, order ID, or customer name..."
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
            <option value="ASSIGNED">Assigned</option>
            <option value="IN-TRANSIT">In Transit</option>
            <option value="DELIVERED">Delivered</option>
            <option value="FAILED">Failed</option>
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
            <option value="custom">Custom Range</option>
          </select>
        </div>

        {dateFilter === 'custom' && (
          <>
            <div className="filter-group">
              <label>Start Date:</label>
              <input
                type="date"
                className="filter-select"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="filter-group">
              <label>End Date:</label>
              <input
                type="date"
                className="filter-select"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </>
        )}
      </div>

      {/* Data Table */}
      <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'rgba(232, 244, 248, 0.8)', borderBottom: '2px solid rgba(0, 168, 232, 0.15)' }}>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Tracking #</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Order ID</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Customer</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Address</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Driver</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Est. Delivery</th>
              <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="8" className="loading-cell">
                  <div className="loading-spinner"></div>
                  Loading deliveries...
                </td>
              </tr>
            ) : filteredDeliveries.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-cell">
                  <Truck size={48} color="#007EA7" style={{ opacity: 0.3 }} />
                  <p>No deliveries found matching your criteria</p>
                </td>
              </tr>
            ) : (
              filteredDeliveries.map((delivery) => (
                <tr key={delivery.id} style={{ borderBottom: '1px solid rgba(0, 168, 232, 0.08)', transition: 'all 0.3s ease' }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(232, 244, 248, 0.5)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '1rem', color: '#003459', fontWeight: '700' }}>
                    {delivery.trackingNumber || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem', color: '#003459' }}>
                    #{delivery.orderId || delivery.order?.id || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem', color: '#003459' }}>
                    {delivery.recipientName || delivery.order?.user?.firstName + ' ' + delivery.order?.user?.lastName || 'N/A'}
                  </td>
                  <td style={{ padding: '1rem', color: '#003459', maxWidth: '200px' }}>
                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {delivery.deliveryAddress || delivery.order?.shippingAddress || 'N/A'}
                    </div>
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <span className="status-badge" style={{ 
                      background: `${getStatusColor(delivery.status)}20`,
                      color: getStatusColor(delivery.status),
                      border: `1px solid ${getStatusColor(delivery.status)}40`,
                      padding: '0.4rem 0.9rem',
                      borderRadius: '20px',
                      fontSize: '0.8rem',
                      fontWeight: '700',
                      textTransform: 'uppercase'
                    }}>
                      {(() => {
                        const status = (delivery.status || '').toUpperCase();
                        if (status === 'OUT_FOR_DELIVERY' || status === 'OUT-FOR-DELIVERY' || status === 'IN-TRANSIT' || status === 'IN_TRANSIT') {
                          return 'Out for Delivery';
                        }
                        return delivery.status?.replace('_', ' ').replace('-', ' ') || 'UNKNOWN';
                      })()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: '#003459' }}>
                    {delivery.deliveryPerson?.name || delivery.deliveryPersonName || 'Not assigned'}
                  </td>
                  <td style={{ padding: '1rem', color: '#003459' }}>
                    {formatDate(delivery.estimatedDeliveryDate)}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => onViewDelivery(delivery)}
                        style={{
                          padding: '0.5rem',
                          background: 'rgba(0, 168, 232, 0.1)',
                          border: '1px solid rgba(0, 168, 232, 0.2)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: '#00A8E8',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(0, 168, 232, 0.2)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(0, 168, 232, 0.1)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => onViewDelivery(delivery)}
                        style={{
                          padding: '0.5rem',
                          background: 'rgba(16, 185, 129, 0.1)',
                          border: '1px solid rgba(16, 185, 129, 0.2)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: '#10B981',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                        title="Update Status"
                      >
                        <Edit size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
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

// ============= DELIVERY CHARTS COMPONENT =============
const DeliveryCharts = ({ analytics, loading }) => {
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

  const COLORS = ['#00A8E8', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444', '#3B82F6'];

  // Prepare chart data
  const statusDistributionData = analytics.statusDistribution ? 
    Object.entries(analytics.statusDistribution).map(([name, value]) => ({ name, value })) : [];

  const trendData = analytics.deliveryTrend || [];
  const successRateData = analytics.successRate ? [
    { name: 'Delivered', value: analytics.successRate.delivered || 0 },
    { name: 'Failed', value: analytics.successRate.failed || 0 },
    { name: 'In Progress', value: analytics.successRate.inProgress || 0 }
  ] : [];

  return (
    <div className="charts-section">
      {/* First Row - Status Distribution Bar Chart */}
      <div className="chart-row-single">
        <div className="chart-container chart-large">
          <div className="chart-header">
            <div>
              <h3>Delivery Status Distribution</h3>
              <p className="chart-subtitle">Bar chart showing delivery status breakdown</p>
            </div>
            <BarChart3 size={24} color="#007EA7" />
          </div>
          <div style={{ padding: '2rem', height: '400px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusDistributionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 168, 232, 0.1)" />
                <XAxis dataKey="name" stroke="#007EA7" />
                <YAxis stroke="#007EA7" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid rgba(0, 168, 232, 0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Bar dataKey="value" fill="#00A8E8" radius={[8, 8, 0, 0]}>
                  {statusDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Second Row - Trend Line Chart & Success Rate Pie Chart */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Delivery Trends Over Time</h3>
              <p className="chart-subtitle">Line chart - Last 30 days</p>
            </div>
            <TrendingUp size={24} color="#007EA7" />
          </div>
          <div style={{ padding: '2rem', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 168, 232, 0.1)" />
                <XAxis dataKey="date" stroke="#007EA7" />
                <YAxis stroke="#007EA7" />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid rgba(0, 168, 232, 0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="delivered" stroke="#10B981" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="failed" stroke="#EF4444" strokeWidth={3} dot={{ r: 5 }} />
                <Line type="monotone" dataKey="inProgress" stroke="#00A8E8" strokeWidth={3} dot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Delivery Success Rate</h3>
              <p className="chart-subtitle">Pie chart - Overall performance</p>
            </div>
            <PieChart size={24} color="#007EA7" />
          </div>
          <div style={{ padding: '2rem', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <Pie
                  data={successRateData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {successRateData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid rgba(0, 168, 232, 0.2)',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= MAP VIEW COMPONENT =============
const MapView = ({ activeDeliveries, loading }) => {
  if (loading) {
    return (
      <div className="data-card">
        <div className="card-header">
          <h3>
            <Navigation size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
            Active Deliveries Map
          </h3>
        </div>
        <div className="loading-placeholder" style={{ minHeight: '400px' }}>
          <div className="loading-spinner"></div>
          Loading map...
        </div>
      </div>
    );
  }

  const active = activeDeliveries.filter(d => 
    d.status === 'OUT_FOR_DELIVERY' || d.status === 'PROCESSING'
  );

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>
          <Navigation size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          Active Deliveries Map ({active.length} active)
        </h3>
      </div>
      <div style={{ 
        height: '400px', 
        background: 'linear-gradient(135deg, rgba(232, 244, 248, 0.5), rgba(192, 224, 236, 0.3))',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        marginTop: '1rem'
      }}>
        {/* Placeholder for Google Maps integration */}
        <div style={{ textAlign: 'center', zIndex: 1 }}>
          <Navigation size={64} color="#007EA7" style={{ opacity: 0.3, marginBottom: '1rem' }} />
          <p style={{ color: '#007EA7', fontSize: '1.1rem', fontWeight: '600' }}>
            Map View Placeholder
          </p>
          <p style={{ color: '#64748b', fontSize: '0.9rem', marginTop: '0.5rem' }}>
            {active.length > 0 
              ? `Integrate Google Maps API to show ${active.length} active deliveries`
              : 'No active deliveries to display'}
          </p>
        </div>
        {/* Grid pattern background */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: `
            linear-gradient(rgba(0, 168, 232, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 168, 232, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '20px 20px',
          opacity: 0.3
        }}></div>
      </div>
      {active.length > 0 && (
        <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(232, 244, 248, 0.3)', borderRadius: '12px' }}>
          <h4 style={{ marginBottom: '0.75rem', color: '#003459' }}>Active Deliveries:</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {active.map(delivery => (
              <div key={delivery.id} style={{
                padding: '0.75rem',
                background: 'white',
                borderRadius: '8px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontWeight: '600', color: '#003459' }}>
                    {delivery.trackingNumber}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: '#007EA7' }}>
                    {delivery.deliveryAddress || 'Address not available'}
                  </div>
                </div>
                <span className="status-badge" style={{ 
                  background: '#8B5CF620',
                  color: '#8B5CF6',
                  border: '1px solid #8B5CF640',
                  padding: '0.4rem 0.9rem',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: '700'
                }}>
                  {delivery.status === 'OUT_FOR_DELIVERY' ? 'Out for Delivery' : delivery.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ============= MAIN COMPONENT =============
const ManagerDeliveryContent = () => {
  const [stats, setStats] = useState({
    totalDeliveries: 0,
    inTransit: 0,
    deliveredSuccessfully: 0,
    failedPending: 0
  });
  
  const [deliveries, setDeliveries] = useState([]);
  const [analytics, setAnalytics] = useState({
    statusDistribution: {},
    deliveryTrend: [],
    successRate: {
      delivered: 0,
      failed: 0,
      inProgress: 0
    }
  });
  
  const [loading, setLoading] = useState({
    stats: true,
    deliveries: true,
    analytics: true
  });
  
  const [selectedDelivery, setSelectedDelivery] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  const fetchAllData = useCallback(async () => {
    try {
      setLoading({ stats: true, deliveries: true, analytics: true });
      
      // Fetch deliveries
      console.log('🔄 Fetching deliveries from:', `${API_BASE_URL}/deliveries`);
      const deliveriesResponse = await apiService.getAllDeliveries();
      console.log('✅ Deliveries response received:', deliveriesResponse);
      
      // Handle different response formats
      let deliveriesArray = [];
      if (Array.isArray(deliveriesResponse)) {
        deliveriesArray = deliveriesResponse;
      } else if (deliveriesResponse && deliveriesResponse.data) {
        deliveriesArray = Array.isArray(deliveriesResponse.data) ? deliveriesResponse.data : [];
      } else if (deliveriesResponse && deliveriesResponse.content) {
        deliveriesArray = Array.isArray(deliveriesResponse.content) ? deliveriesResponse.content : [];
      } else if (deliveriesResponse && deliveriesResponse.success && deliveriesResponse.data) {
        deliveriesArray = Array.isArray(deliveriesResponse.data) ? deliveriesResponse.data : [];
      }
      
      console.log('📦 Processed deliveries array:', deliveriesArray.length, 'deliveries');
      
      // Fetch statistics
      let statsData;
      try {
        statsData = await apiService.getDeliveryStats();
      } catch (error) {
        console.warn('Stats endpoint not available, calculating from data');
        statsData = null;
      }

      // Calculate stats (handle both uppercase and lowercase status values)
      const totalDeliveries = deliveriesArray.length;
      const inTransit = deliveriesArray.filter(d => {
        const status = (d.status || '').toUpperCase();
        return status === 'OUT_FOR_DELIVERY' || status === 'PROCESSING' || 
               status === 'IN-TRANSIT' || status === 'IN_TRANSIT' || 
               status === 'ASSIGNED';
      }).length;
      const deliveredSuccessfully = deliveriesArray.filter(d => {
        const status = (d.status || '').toUpperCase();
        return status === 'DELIVERED';
      }).length;
      const failedPending = deliveriesArray.filter(d => {
        const status = (d.status || '').toUpperCase();
        return status === 'FAILED' || status === 'PENDING';
      }).length;

      setStats({
        totalDeliveries,
        inTransit,
        deliveredSuccessfully,
        failedPending
      });

      setDeliveries(deliveriesArray);

      // Prepare analytics data
      const statusDistribution = {};
      deliveriesArray.forEach(delivery => {
        const status = (delivery.status || 'UNKNOWN').toUpperCase();
        statusDistribution[status] = (statusDistribution[status] || 0) + 1;
      });

      // Generate trend data (last 30 days)
      const last30Days = Array.from({ length: 30 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - i);
        return {
          date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          delivered: 0,
          failed: 0,
          inProgress: 0
        };
      }).reverse();

      deliveriesArray.forEach(delivery => {
        if (delivery.createdAt) {
          const deliveryDate = new Date(delivery.createdAt);
          const dayIndex = Math.floor((new Date() - deliveryDate) / (1000 * 60 * 60 * 24));
          if (dayIndex >= 0 && dayIndex < 30) {
            const status = (delivery.status || '').toUpperCase();
            if (status === 'DELIVERED') {
              last30Days[dayIndex].delivered++;
            } else if (status === 'FAILED') {
              last30Days[dayIndex].failed++;
            } else {
              last30Days[dayIndex].inProgress++;
            }
          }
        }
      });

      const successRate = {
        delivered: deliveredSuccessfully,
        failed: deliveriesArray.filter(d => (d.status || '').toUpperCase() === 'FAILED').length,
        inProgress: inTransit
      };

      setAnalytics({
        statusDistribution,
        deliveryTrend: last30Days,
        successRate
      });

      setLoading({
        stats: false,
        deliveries: false,
        analytics: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      console.error('Error details:', error.message);
      
      // More specific error messages
      let errorMessage = 'Failed to load delivery data. ';
      if (error.message.includes('401') || error.message.includes('Authentication')) {
        errorMessage += 'Please login again.';
        localStorage.clear();
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
        errorMessage += 'You do not have permission to access this resource.';
      } else if (error.message.includes('404')) {
        errorMessage += 'Delivery endpoint not found. Please contact administrator.';
      } else {
        errorMessage += 'Please check your connection and try again.';
      }
      
      alert(errorMessage);
      setLoading({
        stats: false,
        deliveries: false,
        analytics: false
      });
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleDeliveryStatusUpdate = (deliveryId, newStatus, notes) => {
    setDeliveries(prevDeliveries => 
      prevDeliveries.map(delivery => 
        delivery.id === deliveryId ? { ...delivery, status: newStatus, deliveryNotes: notes } : delivery
      )
    );
    
    setAnalytics(prevAnalytics => {
      const newStatusDistribution = { ...prevAnalytics.statusDistribution };
      const oldDelivery = deliveries.find(d => d.id === deliveryId);
      
      if (oldDelivery) {
        // Decrement old status count
        newStatusDistribution[oldDelivery.status] = Math.max((newStatusDistribution[oldDelivery.status] || 1) - 1, 0);
        // Increment new status count
        newStatusDistribution[newStatus] = (newStatusDistribution[newStatus] || 0) + 1;
      }
      
      return {
        ...prevAnalytics,
        statusDistribution: newStatusDistribution
      };
    });
    
    setSelectedDelivery(prev => prev ? { ...prev, status: newStatus, deliveryNotes: notes } : null);
  };

  const handleExportExcel = () => {
    try {
      const exportData = deliveries.map(delivery => ({
        'Tracking Number': delivery.trackingNumber || '',
        'Order ID': delivery.orderId || delivery.order?.id || '',
        'Customer Name': delivery.recipientName || delivery.order?.user?.firstName + ' ' + delivery.order?.user?.lastName || '',
        'Delivery Address': delivery.deliveryAddress || delivery.order?.shippingAddress || '',
        'Status': delivery.status || '',
        'Assigned Driver': delivery.deliveryPerson?.name || delivery.deliveryPersonName || 'Not assigned',
        'Estimated Delivery': delivery.estimatedDeliveryDate ? new Date(delivery.estimatedDeliveryDate).toLocaleDateString() : '',
        'Created Date': delivery.createdAt ? new Date(delivery.createdAt).toLocaleDateString() : '',
        'Current Location': delivery.currentLocation || '',
        'Notes': delivery.deliveryNotes || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Deliveries');
      XLSX.writeFile(workbook, `deliveries-export-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file');
    }
  };

  const dashboardStats = [
    {
      title: 'Total Deliveries',
      value: stats.totalDeliveries.toLocaleString(),
      change: '+12.5%',
      icon: Truck,
      color: '#00A8E8'
    },
    {
      title: 'In Transit',
      value: stats.inTransit.toString(),
      change: '+8.2%',
      icon: Package,
      color: '#8B5CF6'
    },
    {
      title: 'Delivered Successfully',
      value: stats.deliveredSuccessfully.toString(),
      change: '+15.7%',
      icon: CheckCircle,
      color: '#10B981'
    },
    {
      title: 'Failed/Pending',
      value: stats.failedPending.toString(),
      change: '-3.1%',
      icon: AlertCircle,
      color: '#EF4444'
    }
  ];

  const totalPages = Math.ceil(deliveries.length / itemsPerPage);
  const paginatedDeliveries = deliveries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const activeDeliveries = deliveries.filter(d => {
    const status = (d.status || '').toUpperCase();
    return status === 'OUT_FOR_DELIVERY' || status === 'PROCESSING' || 
           status === 'IN-TRANSIT' || status === 'IN_TRANSIT' || 
           status === 'ASSIGNED';
  });

  return (
    <div className="manager-users">
      {/* Header Actions */}
      <div className="users-header" style={{ justifyContent: 'flex-end', marginBottom: '2rem' }}>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportExcel}>
            <Download size={18} />
            Export CSV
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
      <DeliveryCharts analytics={analytics} loading={loading.analytics} />

      {/* Map View */}
      <MapView activeDeliveries={activeDeliveries} loading={loading.deliveries} />

      {/* Delivery List */}
      <DeliveryList
        deliveries={paginatedDeliveries}
        loading={loading.deliveries}
        onViewDelivery={setSelectedDelivery}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* Delivery Details Modal */}
      {selectedDelivery && (
        <DeliveryDetailsModal
          delivery={selectedDelivery}
          onClose={() => setSelectedDelivery(null)}
          onStatusUpdate={handleDeliveryStatusUpdate}
        />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerDelivery = () => {
  return (
    <ManagerLayout activePage="deliveries">
      <ManagerDeliveryContent />
    </ManagerLayout>
  );
};

export default ManagerDelivery;