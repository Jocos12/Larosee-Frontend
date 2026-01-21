// ManagerInventory.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  Package, PackagePlus, PackageMinus, Settings, AlertTriangle,
  Download, RefreshCw, Search, Filter, Eye, Plus, Calendar,
  TrendingUp, TrendingDown, X, Check, User, Clock, FileText,
  Activity, ArrowUp, ArrowDown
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

  getAllMovements: () => apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements`),
  getMovementById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/${id}`),
  getAllProducts: () => apiService.fetchWithAuth(`${API_BASE_URL}/products`),
  createMovement: (data) => apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements`, {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  recordStockIn: (data) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      recordedByUserId: data.recordedByUserId,
      ...(data.referenceNumber && { referenceNumber: data.referenceNumber }),
      ...(data.reason && { reason: data.reason })
    });
    return apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/stock-in?${params}`, {
      method: 'POST'
    });
  },
  recordStockOut: (data) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      recordedByUserId: data.recordedByUserId,
      ...(data.referenceNumber && { referenceNumber: data.referenceNumber }),
      ...(data.reason && { reason: data.reason })
    });
    return apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/stock-out?${params}`, {
      method: 'POST'
    });
  },
  recordAdjustment: (data) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      reason: data.reason,
      recordedByUserId: data.recordedByUserId
    });
    return apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/adjustment?${params}`, {
      method: 'POST'
    });
  },
  recordDamage: (data) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      reason: data.reason,
      recordedByUserId: data.recordedByUserId
    });
    return apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/damage?${params}`, {
      method: 'POST'
    });
  },
  getMovementsByDateRange: (startDate, endDate) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/date-range?startDate=${startDate}&endDate=${endDate}`)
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

// ============= MOVEMENT DETAILS MODAL =============
const MovementDetailsModal = ({ movement, onClose }) => {
  const getMovementTypeBadge = (type) => {
    const styles = {
      IN: { bg: '#d1fae5', color: '#059669', text: 'Stock In' },
      OUT: { bg: '#fee2e2', color: '#dc2626', text: 'Stock Out' },
      ADJUSTMENT: { bg: '#e0e7ff', color: '#4f46e5', text: 'Adjustment' },
      DAMAGE: { bg: '#fef3c7', color: '#92400e', text: 'Damage' }
    };
    const style = styles[type] || { bg: '#f1f5f9', color: '#64748b', text: type };
    
    return (
      <span className="status-badge" style={{ 
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.color}40`,
        padding: '0.4rem 0.9rem',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: '700',
        textTransform: 'uppercase'
      }}>
        {style.text}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Movement Details - #{movement.id}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            <div className="user-details-header">
              <div className="user-avatar-large" style={{ 
                background: `linear-gradient(135deg, #00A8E8, #003459)` 
              }}>
                <Package size={32} color="white" />
              </div>
              <div>
                <h3>{movement.productName || 'N/A'}</h3>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
                  {getMovementTypeBadge(movement.movementType)}
                  <span className="role-badge customer">
                    SKU: {movement.productSku || 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <Package size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Product Name</span>
                  <span className="detail-value">{movement.productName || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Activity size={20} color="#10B981" />
                </div>
                <div>
                  <span className="detail-label">Movement Type</span>
                  <span className="detail-value">{getMovementTypeBadge(movement.movementType)}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <TrendingUp size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Quantity</span>
                  <span className="detail-value" style={{
                    color: ['IN', 'PRODUCTION', 'PURCHASE'].includes(movement.movementType) ? '#059669' : '#dc2626',
                    fontWeight: '700',
                    fontSize: '1.1rem'
                  }}>
                    {['IN', 'PRODUCTION', 'PURCHASE'].includes(movement.movementType) ? '+' : '-'}
                    {movement.quantity}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <FileText size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Reference Number</span>
                  <span className="detail-value">{movement.referenceNumber || 'N/A'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Package size={20} color="#007EA7" />
                </div>
                <div>
                  <span className="detail-label">Stock Before</span>
                  <span className="detail-value">{movement.stockBefore || 0}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Package size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Stock After</span>
                  <span className="detail-value" style={{
                    color: movement.stockAfter > movement.stockBefore ? '#059669' : '#dc2626',
                    fontWeight: '700'
                  }}>
                    {movement.stockAfter || 0}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <FileText size={20} color="#EF4444" />
                </div>
                <div>
                  <span className="detail-label">Reason</span>
                  <span className="detail-value">{movement.reason || 'N/A'}</span>
                </div>
              </div>

              {movement.notes && (
                <div className="detail-item">
                  <div className="detail-icon">
                    <FileText size={20} color="#64748b" />
                  </div>
                  <div>
                    <span className="detail-label">Notes</span>
                    <span className="detail-value">{movement.notes}</span>
                  </div>
                </div>
              )}

              <div className="detail-item">
                <div className="detail-icon">
                  <Clock size={20} color="#003459" />
                </div>
                <div>
                  <span className="detail-label">Created Date</span>
                  <span className="detail-value">{formatDate(movement.createdAt)}</span>
                </div>
              </div>

              {movement.recordedByUserName && (
                <div className="detail-item">
                  <div className="detail-icon">
                    <User size={20} color="#007EA7" />
                  </div>
                  <div>
                    <span className="detail-label">Performed By</span>
                    <span className="detail-value">{movement.recordedByUserName}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ============= QUICK ACTION MODAL =============
const QuickActionModal = ({ 
  actionType, 
  onClose, 
  onSubmit, 
  formData, 
  setFormData, 
  products,
  loading 
}) => {
  const actionLabels = {
    'stock-in': { title: 'Stock In', label: 'RECEIVE INVENTORY', icon: PackagePlus, color: '#059669' },
    'stock-out': { title: 'Stock Out', label: 'REMOVE INVENTORY', icon: PackageMinus, color: '#dc2626' },
    'adjustment': { title: 'Stock Adjustment', label: 'CORRECT INVENTORY', icon: Settings, color: '#2563eb' },
    'damage': { title: 'Report Damage', label: 'REPORT DAMAGES', icon: AlertTriangle, color: '#ea580c' }
  };

  const action = actionLabels[actionType] || actionLabels['stock-in'];
  const Icon = action.icon;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.productId) {
      alert('Please select a product');
      return;
    }
    if (!formData.quantity || formData.quantity <= 0) {
      alert('Please enter a valid quantity');
      return;
    }
    if ((actionType === 'adjustment' || actionType === 'damage') && !formData.reason) {
      alert('Reason is required for ' + action.title);
      return;
    }
    onSubmit();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
        <div className="modal-header">
          <h2>{action.title}</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Product *</label>
              <select 
                value={formData.productId} 
                onChange={(e) => setFormData({...formData, productId: e.target.value})}
                required
                disabled={loading}
              >
                <option value="">-- Select a product --</option>
                {products.map(product => (
                  <option key={product.id} value={product.id}>
                    {product.name} - Stock: {product.stockQuantity || 0} (SKU: {product.sku || 'N/A'})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Quantity *</label>
              <input
                type="number"
                min="1"
                placeholder="Enter quantity..."
                value={formData.quantity || ''}
                onChange={(e) => setFormData({...formData, quantity: parseInt(e.target.value) || 0})}
                required
                disabled={loading}
              />
            </div>

            {(actionType === 'stock-in' || actionType === 'stock-out') && (
              <div className="form-group">
                <label>Reference Number</label>
                <input
                  type="text"
                  placeholder="e.g., PO-001, INV-123"
                  value={formData.referenceNumber || ''}
                  onChange={(e) => setFormData({...formData, referenceNumber: e.target.value})}
                  disabled={loading}
                />
              </div>
            )}

            <div className="form-group">
              <label>
                Reason {(actionType === 'adjustment' || actionType === 'damage') && '*'}
              </label>
              <textarea
                rows="3"
                placeholder="Enter reason..."
                value={formData.reason || ''}
                onChange={(e) => setFormData({...formData, reason: e.target.value})}
                required={actionType === 'adjustment' || actionType === 'damage'}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label>Date</label>
              <input
                type="datetime-local"
                value={formData.date || ''}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                disabled={loading}
              />
            </div>
          </form>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleSubmit}
            disabled={loading}
            style={{ backgroundColor: action.color }}
          >
            <Check size={18} /> {loading ? 'Recording...' : 'Record'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ============= MAIN CONTENT COMPONENT =============
const ManagerInventoryContent = () => {
  const [movements, setMovements] = useState([]);
  const [filteredMovements, setFilteredMovements] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState({ movements: true, products: false, action: false });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showQuickActionModal, setShowQuickActionModal] = useState(false);
  const [showDateRangeModal, setShowDateRangeModal] = useState(false);
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [quickActionType, setQuickActionType] = useState('');
  
  // Form state
  const [quickActionForm, setQuickActionForm] = useState({
    productId: '',
    quantity: 0,
    referenceNumber: '',
    reason: '',
    date: ''
  });

  // Get current user from localStorage
  const getCurrentUser = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        return JSON.parse(userStr);
      }
    } catch (e) {
      console.error('Error parsing user from localStorage:', e);
    }
    return null;
  };

  const fetchMovements = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, movements: true }));
      const data = await apiService.getAllMovements();
      const movementsArray = Array.isArray(data) ? data : (data.data || data.content || []);
      setMovements(movementsArray);
      setFilteredMovements(movementsArray);
    } catch (error) {
      console.error('Error fetching movements:', error);
      alert('Failed to load inventory movements. Please check your connection and permissions.');
      setMovements([]);
      setFilteredMovements([]);
    } finally {
      setLoading(prev => ({ ...prev, movements: false }));
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(prev => ({ ...prev, products: true }));
      const response = await apiService.getAllProducts();
      let productsData = [];
      if (Array.isArray(response)) {
        productsData = response;
      } else if (response && response.data) {
        productsData = Array.isArray(response.data) ? response.data : [];
      } else if (response && response.content) {
        productsData = Array.isArray(response.content) ? response.content : [];
      }
      setProducts(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(prev => ({ ...prev, products: false }));
    }
  }, []);

  useEffect(() => {
    fetchMovements();
    fetchProducts();
  }, [fetchMovements, fetchProducts]);

  // Filter movements
  useEffect(() => {
    let filtered = [...movements];

    if (searchTerm) {
      filtered = filtered.filter(movement =>
        movement.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movement.productSku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movement.referenceNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        movement.reason?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      filtered = filtered.filter(movement => movement.movementType === filterType);
    }

    if (dateRange.start && dateRange.end) {
      filtered = filtered.filter(movement => {
        const movementDate = new Date(movement.createdAt);
        const start = new Date(dateRange.start);
        const end = new Date(dateRange.end);
        return movementDate >= start && movementDate <= end;
      });
    }

    setFilteredMovements(filtered);
  }, [movements, searchTerm, filterType, dateRange]);

  const handleOpenQuickAction = async (actionType) => {
    const user = getCurrentUser();
    if (!user || !user.id) {
      alert('⚠️ User not authenticated. Please login again.');
      return;
    }
    
    setQuickActionType(actionType);
    setQuickActionForm({
      productId: '',
      quantity: 0,
      referenceNumber: '',
      reason: '',
      date: new Date().toISOString().slice(0, 16)
    });
    setShowQuickActionModal(true);
    await fetchProducts();
  };

  const handleQuickAction = async () => {
    try {
      setLoading(prev => ({ ...prev, action: true }));
      const user = getCurrentUser();
      if (!user || !user.id) {
        alert('⚠️ User not authenticated. Please login again.');
        return;
      }

      const actionData = {
        productId: parseInt(quickActionForm.productId),
        quantity: parseInt(quickActionForm.quantity),
        referenceNumber: quickActionForm.referenceNumber || undefined,
        reason: quickActionForm.reason || undefined,
        recordedByUserId: parseInt(user.id)
      };

      let data;
      switch (quickActionType) {
        case 'stock-in':
          data = await apiService.recordStockIn(actionData);
          break;
        case 'stock-out':
          data = await apiService.recordStockOut(actionData);
          break;
        case 'adjustment':
          if (!quickActionForm.reason) {
            alert('Reason is required for adjustments');
            return;
          }
          data = await apiService.recordAdjustment(actionData);
          break;
        case 'damage':
          if (!quickActionForm.reason) {
            alert('Reason is required for damage reports');
            return;
          }
          data = await apiService.recordDamage(actionData);
          break;
        default:
          throw new Error('Invalid action type');
      }

      alert('Movement recorded successfully!');
      setShowQuickActionModal(false);
      fetchMovements();
    } catch (error) {
      console.error('Error recording action:', error);
      alert('Failed to record movement: ' + error.message);
    } finally {
      setLoading(prev => ({ ...prev, action: false }));
    }
  };

  const handleViewDetails = (movement) => {
    setSelectedMovement(movement);
    setShowDetailsModal(true);
  };

  const handleDateRangeFilter = async () => {
    try {
      if (!dateRange.start || !dateRange.end) {
        alert('Please select both start and end dates');
        return;
      }

      const data = await apiService.getMovementsByDateRange(dateRange.start, dateRange.end);
      const movementsArray = Array.isArray(data) ? data : (data.data || data.content || []);
      setMovements(movementsArray);
      setFilteredMovements(movementsArray);
      setShowDateRangeModal(false);
      alert(`Showing ${movementsArray.length} movements in selected date range`);
    } catch (error) {
      console.error('Error filtering by date range:', error);
      alert('Failed to filter by date range: ' + error.message);
    }
  };

  const handleExportExcel = () => {
    try {
      const exportData = filteredMovements.map(movement => ({
        'ID': movement.id,
        'Date': movement.createdAt ? new Date(movement.createdAt).toLocaleDateString() : '',
        'Product Name': movement.productName || '',
        'SKU': movement.productSku || '',
        'Type': movement.movementType || '',
        'Quantity': movement.quantity || 0,
        'Stock Before': movement.stockBefore || 0,
        'Stock After': movement.stockAfter || 0,
        'Reference': movement.referenceNumber || '',
        'Reason': movement.reason || '',
        'Notes': movement.notes || '',
        'Performed By': movement.recordedByUserName || 'N/A'
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory Movements');
      XLSX.writeFile(workbook, `inventory-movements-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file');
    }
  };

  const calculateStats = () => {
    const totalIn = filteredMovements
      .filter(m => ['IN', 'PRODUCTION', 'PURCHASE'].includes(m.movementType))
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    const totalOut = filteredMovements
      .filter(m => ['OUT', 'SALE', 'DAMAGE'].includes(m.movementType))
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    const damages = filteredMovements
      .filter(m => m.movementType === 'DAMAGE')
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    return { totalIn, totalOut, damages };
  };

  const stats = calculateStats();

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMovementTypeBadge = (type) => {
    const styles = {
      IN: { bg: '#d1fae5', color: '#059669', text: 'Stock In' },
      OUT: { bg: '#fee2e2', color: '#dc2626', text: 'Stock Out' },
      ADJUSTMENT: { bg: '#e0e7ff', color: '#4f46e5', text: 'Adjustment' },
      DAMAGE: { bg: '#fef3c7', color: '#92400e', text: 'Damage' }
    };
    const style = styles[type] || { bg: '#f1f5f9', color: '#64748b', text: type };
    
    return (
      <span className="status-badge" style={{ 
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.color}40`,
        padding: '0.4rem 0.9rem',
        borderRadius: '20px',
        fontSize: '0.8rem',
        fontWeight: '700',
        textTransform: 'uppercase'
      }}>
        {style.text}
      </span>
    );
  };

  const dashboardStats = [
    {
      title: 'Total Movements',
      value: filteredMovements.length.toLocaleString(),
      icon: Package,
      color: '#00A8E8'
    },
    {
      title: 'Total Stock In',
      value: `+${stats.totalIn}`,
      change: '+0',
      icon: TrendingUp,
      color: '#10B981'
    },
    {
      title: 'Total Stock Out',
      value: `-${stats.totalOut}`,
      change: '-0',
      icon: TrendingDown,
      color: '#EF4444'
    },
    {
      title: 'Damaged Items',
      value: stats.damages.toString(),
      icon: AlertTriangle,
      color: '#F59E0B'
    }
  ];

  return (
    <div className="manager-users">
      {/* Header Actions */}
      <div className="users-header" style={{ justifyContent: 'flex-end', marginBottom: '2rem' }}>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportExcel}>
            <Download size={18} />
            Export CSV
          </button>
          <button className="action-btn refresh-btn" onClick={() => setShowDateRangeModal(true)}>
            <Calendar size={18} />
            Date Range
          </button>
          <button className="action-btn refresh-btn" onClick={fetchMovements}>
            <RefreshCw size={18} />
            Refresh
          </button>
          <button className="action-btn export-btn" onClick={() => handleOpenQuickAction('stock-in')} style={{ backgroundColor: '#10B981' }}>
            <Plus size={18} />
            Add Movement
          </button>
        </div>
      </div>

      {/* Action Cards */}
      <div className="stats-grid" style={{ marginBottom: '2rem' }}>
        <button 
          className="stat-card" 
          onClick={() => handleOpenQuickAction('stock-in')}
          style={{ cursor: 'pointer', border: '2px solid #e2e8f0', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#059669'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <PackagePlus size={28} color="#059669" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Stock In</h3>
            <p style={{ fontSize: '0.85rem' }}>RECEIVE INVENTORY</p>
          </div>
        </button>

        <button 
          className="stat-card" 
          onClick={() => handleOpenQuickAction('stock-out')}
          style={{ cursor: 'pointer', border: '2px solid #e2e8f0', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#dc2626'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <div className="stat-icon" style={{ background: '#fee2e2' }}>
            <PackageMinus size={28} color="#dc2626" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Stock Out</h3>
            <p style={{ fontSize: '0.85rem' }}>REMOVE INVENTORY</p>
          </div>
        </button>

        <button 
          className="stat-card" 
          onClick={() => handleOpenQuickAction('adjustment')}
          style={{ cursor: 'pointer', border: '2px solid #e2e8f0', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#2563eb'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <div className="stat-icon" style={{ background: '#dbeafe' }}>
            <Settings size={28} color="#2563eb" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Adjustment</h3>
            <p style={{ fontSize: '0.85rem' }}>CORRECT INVENTORY</p>
          </div>
        </button>

        <button 
          className="stat-card" 
          onClick={() => handleOpenQuickAction('damage')}
          style={{ cursor: 'pointer', border: '2px solid #e2e8f0', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#ea580c'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <div className="stat-icon" style={{ background: '#fed7aa' }}>
            <AlertTriangle size={28} color="#ea580c" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Damage</h3>
            <p style={{ fontSize: '0.85rem' }}>REPORT DAMAGES</p>
          </div>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        {dashboardStats.map((stat, index) => (
          <StatCard key={index} {...stat} loading={loading.movements} />
        ))}
      </div>

      {/* Filters */}
      <div className="data-card" style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
        <div className="card-header">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search by product, reference, or reason..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={18} />
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <select 
              className="filter-select" 
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="IN">Stock In</option>
              <option value="OUT">Stock Out</option>
              <option value="ADJUSTMENT">Adjustment</option>
              <option value="DAMAGE">Damage</option>
            </select>
            <button 
              className="action-btn export-btn" 
              onClick={() => {
                setSearchTerm('');
                setFilterType('all');
                setDateRange({ start: '', end: '' });
              }}
            >
              <Filter size={18} />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Movements Table */}
      <div className="data-card">
        <div className="card-header">
          <h3>
            <Package size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
            Inventory Movements ({filteredMovements.length} movements)
          </h3>
        </div>
        <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
          {loading.movements ? (
            <div className="loading-cell">
              <div className="loading-spinner"></div>
              Loading movements...
            </div>
          ) : filteredMovements.length === 0 ? (
            <div className="empty-cell">
              <Package size={48} color="#007EA7" style={{ opacity: 0.3 }} />
              <h3>No movements found</h3>
              <p>Start tracking inventory by creating your first movement</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(232, 244, 248, 0.8)', borderBottom: '2px solid rgba(0, 168, 232, 0.15)' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Date</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Product Name</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Reference/SKU</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Type</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Quantity</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Reason/Notes</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Performed By</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMovements.map((movement) => (
                  <tr key={movement.id} style={{ borderBottom: '1px solid rgba(0, 168, 232, 0.08)', transition: 'all 0.3s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(232, 244, 248, 0.5)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      {formatDate(movement.createdAt)}
                    </td>
                    <td style={{ padding: '1rem', color: '#003459', fontWeight: '500' }}>
                      {movement.productName || 'N/A'}
                    </td>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>
                        {movement.referenceNumber || 'N/A'}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                        SKU: {movement.productSku || 'N/A'}
                      </div>
                    </td>
                    <td style={{ padding: '1rem' }}>
                      {getMovementTypeBadge(movement.movementType)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <span style={{ 
                        fontWeight: '700',
                        fontSize: '1rem',
                        color: ['IN', 'PRODUCTION', 'PURCHASE'].includes(movement.movementType) ? '#059669' : '#dc2626'
                      }}>
                        {['IN', 'PRODUCTION', 'PURCHASE'].includes(movement.movementType) ? '+' : '-'}
                        {movement.quantity}
                      </span>
                    </td>
                    <td style={{ padding: '1rem', color: '#003459', maxWidth: '200px' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {movement.reason || movement.notes || 'N/A'}
                      </div>
                    </td>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      {movement.recordedByUserName || 'N/A'}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={() => handleViewDetails(movement)}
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Movement Details Modal */}
      {showDetailsModal && selectedMovement && (
        <MovementDetailsModal
          movement={selectedMovement}
          onClose={() => setShowDetailsModal(false)}
        />
      )}

      {/* Quick Action Modal */}
      {showQuickActionModal && (
        <QuickActionModal
          actionType={quickActionType}
          onClose={() => setShowQuickActionModal(false)}
          onSubmit={handleQuickAction}
          formData={quickActionForm}
          setFormData={setQuickActionForm}
          products={products}
          loading={loading.action}
        />
      )}

      {/* Date Range Filter Modal */}
      {showDateRangeModal && (
        <div className="modal-overlay" onClick={() => setShowDateRangeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Filter by Date Range</h2>
              <button className="close-btn" onClick={() => setShowDateRangeModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Start Date *</label>
                <input
                  type="datetime-local"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date *</label>
                <input
                  type="datetime-local"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDateRangeModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleDateRangeFilter}>
                <Check size={18} /> Apply Filter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerInventory = () => {
  return (
    <ManagerLayout activePage="inventory">
      <ManagerInventoryContent />
    </ManagerLayout>
  );
};

export default ManagerInventory;
