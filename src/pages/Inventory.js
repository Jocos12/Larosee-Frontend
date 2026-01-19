// src/pages/Inventory.js
import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css'; 
import { 
  Search, 
  Filter,
  Eye,
  Trash2,
  Download,
  RefreshCw,
  Package,
  TrendingUp,
  TrendingDown,
  Activity,
  AlertTriangle,
  FileText,
  Calendar,
  User,
  Check,
  X,
  Plus,
  BarChart3,
  Clock,
  ArrowUpCircle,
  ArrowDownCircle,
  Settings,
  AlertCircle
} from 'lucide-react';

// Import du contexte d'authentification
import { useAuth } from '../contexts/AuthContext';

// API Service avec authentification
const API_BASE_URL = 'http://localhost:8080/api';

const apiService = {
  // Fonction générique pour les requêtes avec authentification
  fetchWithAuth: async (url, options = {}, auth) => {
    const token = auth?.token || localStorage.getItem('token');
    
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

  // Inventory Movement endpoints
  getAllMovements: async (auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements`, {}, auth);
    return response.json();
  },
  
  getMovementById: async (id, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/${id}`, {}, auth);
    return response.json();
  },
  
  getMovementsByProduct: async (productId, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/product/${productId}`, {}, auth);
    return response.json();
  },
  
  getMovementsByType: async (movementType, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/type/${movementType}`, {}, auth);
    return response.json();
  },
  
  getMovementsByOrder: async (orderId, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/order/${orderId}`, {}, auth);
    return response.json();
  },
  
  getMovementsByDateRange: async (startDate, endDate, auth) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/date-range?startDate=${startDate}&endDate=${endDate}`,
      {},
      auth
    );
    return response.json();
  },
  
  getRecentMovements: async (auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/recent`, {}, auth);
    return response.json();
  },
  
  searchByReferenceNumber: async (referenceNumber, auth) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/search?referenceNumber=${encodeURIComponent(referenceNumber)}`,
      {},
      auth
    );
    return response.json();
  },
  
  getProductStats: async (productId, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/stats/product/${productId}`, {}, auth);
    return response.json();
  },
  
  createMovement: async (movementData, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements`, {
      method: 'POST',
      body: JSON.stringify(movementData)
    }, auth);
    return response.json();
  },
  
  deleteMovement: async (id, auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/inventory-movements/${id}`, {
      method: 'DELETE'
    }, auth);
    return response.json();
  },
  
  recordStockIn: async (data, auth) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      recordedByUserId: data.recordedByUserId,
      ...(data.referenceNumber && { referenceNumber: data.referenceNumber }),
      ...(data.reason && { reason: data.reason })
    });
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/stock-in?${params}`,
      { method: 'POST' },
      auth
    );
    return response.json();
  },
  
  recordStockOut: async (data, auth) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      recordedByUserId: data.recordedByUserId,
      ...(data.referenceNumber && { referenceNumber: data.referenceNumber }),
      ...(data.reason && { reason: data.reason })
    });
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/stock-out?${params}`,
      { method: 'POST' },
      auth
    );
    return response.json();
  },
  
  recordAdjustment: async (data, auth) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      reason: data.reason,
      recordedByUserId: data.recordedByUserId
    });
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/adjustment?${params}`,
      { method: 'POST' },
      auth
    );
    return response.json();
  },
  
  recordDamage: async (data, auth) => {
    const params = new URLSearchParams({
      productId: data.productId,
      quantity: data.quantity,
      reason: data.reason,
      recordedByUserId: data.recordedByUserId
    });
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/inventory-movements/damage?${params}`,
      { method: 'POST' },
      auth
    );
    return response.json();
  },

  // Helper endpoints
  getAllProducts: async (auth) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`, {}, auth);
    return response.json();
  }
};

const InventoryMovementManagement = () => {
  // Utilisation du contexte d'authentification
const { user, token, isAdmin, isManager, loading: authLoading } = useAuth();
  
  const [movements, setMovements] = useState([]);
  const [filteredMovements, setFilteredMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, IN, OUT, ADJUSTMENT, DAMAGE, PRODUCTION, PURCHASE, SALE
  const [dateRange, setDateRange] = useState({ start: '', end: '' });
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showQuickActionModal, setShowQuickActionModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showDateRangeModal, setShowDateRangeModal] = useState(false);
  
  const [selectedMovement, setSelectedMovement] = useState(null);
  const [productStats, setProductStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [quickActionType, setQuickActionType] = useState(''); // stock-in, stock-out, adjustment, damage
  
  // Form states
  const [createForm, setCreateForm] = useState({
    productId: '',
    movementType: 'IN',
    quantity: 0,
    referenceNumber: '',
    reason: '',
    notes: '',
    orderId: null,
    recordedByUserId: ''
  });

  const [quickActionForm, setQuickActionForm] = useState({
    productId: '',
    quantity: 0,
    referenceNumber: '',
    reason: ''
  });

  // Récupérer l'authentification pour les appels API
  const getAuthContext = useCallback(() => ({
    user,
    token,
    isAdmin: isAdmin(),
    isManager: isManager()
  }), [user, token, isAdmin, isManager]);

  const fetchMovements = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching inventory movements...');
      const authContext = getAuthContext();
      console.log('🔑 Auth context for movements:', {
        userId: user?.id,
        username: user?.username,
        email: user?.email,
        roles: user?.roles,
        tokenExists: !!token
      });
      
      const data = await apiService.getAllMovements(authContext);
      
      console.log('✅ Movements response:', data);
      setMovements(data || []);
      setFilteredMovements(data || []);
    } catch (error) {
      console.error('❌ Error fetching movements:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setMovements([]);
      setFilteredMovements([]);
    } finally {
      setLoading(false);
    }
  }, [getAuthContext, user, token]);

  const fetchProducts = useCallback(async () => {
    try {
      console.log('🔄 Fetching products...');
      const authContext = getAuthContext();
      const response = await apiService.getAllProducts(authContext);
      
      console.log('✅ Products raw response:', response);
      
      // Gérer différents formats de réponse
      let productsData = [];
      
      if (Array.isArray(response)) {
        productsData = response;
      } else if (response && response.success && Array.isArray(response.data)) {
        productsData = response.data;
      } else if (response && Array.isArray(response.data)) {
        productsData = response.data;
      } else if (response && response.content && Array.isArray(response.content)) {
        productsData = response.content;
      }
      
      console.log(`✅ Parsed ${productsData.length} products`);
      setProducts(productsData);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      setProducts([]);
    }
  }, [getAuthContext]);






useEffect(() => {
  // Attendre que AuthContext ait fini de charger
if (authLoading) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
      <div>Initializing authentication...</div>
    </div>
  );
}

  // Vérifier si l'utilisateur est authentifié
  if (!user || !token) {
    console.error('❌ User not authenticated or token missing');
    console.log('User:', user);
    console.log('Token exists:', !!token);
    return;
  }

  console.log('🔍 =================================');
  console.log('🔍 INVENTORY COMPONENT MOUNTED');
  console.log('🔍 Authenticated User:', {
    id: user?.id,
    name: user?.name || user?.username,
    email: user?.email,
    roles: user?.roles,
    isAdmin: isAdmin(),
    isManager: isManager()
  });
  console.log('🔍 Token exists:', !!token);
  console.log('🔍 API Base URL:', API_BASE_URL);
  console.log('🔍 =================================');

  fetchMovements();
}, [fetchMovements, user, token, isAdmin, isManager, authLoading]);

















  const filterMovements = useCallback(() => {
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

    setFilteredMovements(filtered);
  }, [movements, searchTerm, filterType]);

  useEffect(() => {
    filterMovements();
  }, [filterMovements]);

  const handleViewDetails = (movement) => {
    setSelectedMovement(movement);
    setShowDetailsModal(true);
  };

  const handleOpenCreateModal = async () => {
    if (!user || !user.id) {
      alert('⚠️ User not authenticated. Please login again.');
      return;
    }
    
    console.log('🔍 Opening create modal for user:', {
      id: user.id,
      name: user.name || user.username,
      email: user.email
    });
    
    setCreateForm({
      productId: '',
      movementType: 'IN',
      quantity: 0,
      referenceNumber: '',
      reason: '',
      notes: '',
      orderId: null,
      recordedByUserId: user.id
    });
    
    setShowCreateModal(true);
    await fetchProducts();
  };

  const handleCreateMovement = async () => {
    try {
      const authContext = getAuthContext();
      
      console.log('🔍 Validating form...');
      console.log('🔍 Current User:', {
        id: user?.id,
        name: user?.name,
        email: user?.email
      });
      console.log('🔍 Form data:', createForm);
      
      if (!user || !user.id) {
        alert('⚠️ User not authenticated. Please login again.');
        return;
      }
      
      if (!createForm.productId) {
        alert('Please select a product');
        return;
      }
      
      if (!createForm.quantity || createForm.quantity === 0) {
        alert('Please enter a valid quantity');
        return;
      }

      const createData = {
        productId: parseInt(createForm.productId),
        movementType: createForm.movementType,
        quantity: parseInt(createForm.quantity),
        referenceNumber: createForm.referenceNumber || null,
        reason: createForm.reason || null,
        notes: createForm.notes || null,
        orderId: createForm.orderId ? parseInt(createForm.orderId) : null,
        recordedByUserId: parseInt(user.id)
      };

      console.log('📤 Sending movement data:', createData);
      console.log('🔑 Using auth context:', {
        userId: user.id,
        token: token ? '***' : 'missing'
      });
      
      const data = await apiService.createMovement(createData, authContext);
      
      console.log('✅ Movement created successfully:', data);
      alert('Movement created successfully!');
      setShowCreateModal(false);
      fetchMovements();
    } catch (error) {
      console.error('❌ Error creating movement:', error);
      alert('Failed to create movement: ' + error.message);
    }
  };

  const handleOpenQuickAction = async (actionType) => {
    if (!user || !user.id) {
      alert('⚠️ User not authenticated. Please login again.');
      return;
    }
    
    console.log('🔍 Opening quick action:', actionType);
    console.log('🔍 Current User ID:', user.id);
    
    setQuickActionType(actionType);
    setQuickActionForm({
      productId: '',
      quantity: 0,
      referenceNumber: '',
      reason: ''
    });
    
    setShowQuickActionModal(true);
    await fetchProducts();
  };

  const handleQuickAction = async () => {
    try {
      const authContext = getAuthContext();
      
      console.log('🔍 Processing quick action:', quickActionType);
      console.log('🔍 Current User:', user);
      console.log('🔍 Form data:', quickActionForm);
      
      if (!user || !user.id) {
        alert('⚠️ User not authenticated. Please login again.');
        return;
      }

      if (!quickActionForm.productId) {
        alert('Please select a product');
        return;
      }
      
      if (!quickActionForm.quantity || quickActionForm.quantity <= 0) {
        alert('Please enter a valid quantity');
        return;
      }

      const actionData = {
        productId: parseInt(quickActionForm.productId),
        quantity: parseInt(quickActionForm.quantity),
        referenceNumber: quickActionForm.referenceNumber || undefined,
        reason: quickActionForm.reason || undefined,
        recordedByUserId: parseInt(user.id)
      };

      console.log('📤 Sending action data:', actionData);

      let data;
      switch (quickActionType) {
        case 'stock-in':
          data = await apiService.recordStockIn(actionData, authContext);
          break;
        case 'stock-out':
          data = await apiService.recordStockOut(actionData, authContext);
          break;
        case 'adjustment':
          if (!quickActionForm.reason) {
            alert('Reason is required for adjustments');
            return;
          }
          data = await apiService.recordAdjustment(actionData, authContext);
          break;
        case 'damage':
          if (!quickActionForm.reason) {
            alert('Reason is required for damage reports');
            return;
          }
          data = await apiService.recordDamage(actionData, authContext);
          break;
        default:
          throw new Error('Invalid action type');
      }

      console.log('✅ Action recorded successfully:', data);
      alert('Action recorded successfully!');
      setShowQuickActionModal(false);
      fetchMovements();
    } catch (error) {
      console.error('❌ Error recording action:', error);
      alert('Failed to record action: ' + error.message);
    }
  };

  const handleDelete = async (movementId) => {
    if (window.confirm('Are you sure you want to delete this movement? This will recalculate the product stock.')) {
      try {
        const authContext = getAuthContext();
        await apiService.deleteMovement(movementId, authContext);
        alert('Movement deleted successfully and stock updated!');
        fetchMovements();
      } catch (error) {
        console.error('Error deleting movement:', error);
        alert('Failed to delete movement: ' + error.message);
      }
    }
  };

  const handleViewProductStats = async (productId) => {
    try {
      console.log('🔄 Fetching product stats for:', productId);
      const authContext = getAuthContext();
      const data = await apiService.getProductStats(productId, authContext);
      console.log('✅ Product stats loaded:', data);
      setProductStats(data);
      setShowStatsModal(true);
    } catch (error) {
      console.error('❌ Error fetching product stats:', error);
      alert('Failed to load product statistics: ' + error.message);
    }
  };

  const handleDateRangeFilter = async () => {
    try {
      if (!dateRange.start || !dateRange.end) {
        alert('Please select both start and end dates');
        return;
      }

      const authContext = getAuthContext();
      const data = await apiService.getMovementsByDateRange(dateRange.start, dateRange.end, authContext);
      setMovements(data || []);
      setFilteredMovements(data || []);
      setShowDateRangeModal(false);
      alert(`Showing ${data.length} movements in selected date range`);
    } catch (error) {
      console.error('Error filtering by date range:', error);
      alert('Failed to filter by date range: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredMovements);
    downloadCSV(csvContent, `inventory-movements_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Product', 'Type', 'Quantity', 'Stock Before', 'Stock After', 'Reference', 'Reason', 'Date'];
    const rows = data.map(movement => [
      movement.id,
      movement.productName || 'N/A',
      movement.movementType,
      movement.quantity,
      movement.stockBefore,
      movement.stockAfter,
      movement.referenceNumber || 'N/A',
      movement.reason || 'N/A',
      new Date(movement.createdAt).toLocaleDateString()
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

  const getMovementTypeIcon = (type) => {
    switch (type) {
      case 'IN':
      case 'PRODUCTION':
      case 'PURCHASE':
        return <ArrowUpCircle size={18} color="#059669" />;
      case 'OUT':
      case 'SALE':
        return <ArrowDownCircle size={18} color="#dc2626" />;
      case 'ADJUSTMENT':
        return <Settings size={18} color="#2563eb" />;
      case 'DAMAGE':
        return <AlertTriangle size={18} color="#ea580c" />;
      default:
        return <Activity size={18} color="#64748b" />;
    }
  };

  const getMovementTypeBadge = (type) => {
    const styles = {
      IN: { bg: '#d1fae5', color: '#059669', text: 'Stock In' },
      OUT: { bg: '#fee2e2', color: '#dc2626', text: 'Stock Out' },
      PRODUCTION: { bg: '#dbeafe', color: '#2563eb', text: 'Production' },
      PURCHASE: { bg: '#e0f2fe', color: '#0369a1', text: 'Purchase' },
      SALE: { bg: '#fed7aa', color: '#ea580c', text: 'Sale' },
      ADJUSTMENT: { bg: '#e0e7ff', color: '#4f46e5', text: 'Adjustment' },
      DAMAGE: { bg: '#fef3c7', color: '#92400e', text: 'Damage' }
    };
    const style = styles[type] || { bg: '#f1f5f9', color: '#64748b', text: type };
    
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
        {getMovementTypeIcon(type)}
        {style.text}
      </div>
    );
  };

  const calculateStats = () => {
    const totalIn = filteredMovements
      .filter(m => ['IN', 'PRODUCTION', 'PURCHASE'].includes(m.movementType))
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    const totalOut = filteredMovements
      .filter(m => ['OUT', 'SALE', 'DAMAGE'].includes(m.movementType))
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    const adjustments = filteredMovements
      .filter(m => m.movementType === 'ADJUSTMENT')
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    const damages = filteredMovements
      .filter(m => m.movementType === 'DAMAGE')
      .reduce((sum, m) => sum + (m.quantity || 0), 0);
    
    return { totalIn, totalOut, adjustments, damages };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading inventory movements...</div>
      </div>
    );
  }











  // Afficher un message si l'utilisateur n'est pas authentifié
  if (!user || !token) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px',
        padding: '2rem'
      }}>
        <AlertCircle size={48} color="#dc2626" />
        <h2 style={{ marginTop: '1rem', marginBottom: '0.5rem' }}>Authentication Required</h2>
        <p style={{ color: '#64748b', textAlign: 'center' }}>
          Please login to access the inventory management system.
        </p>
        <button 
          className="btn btn-primary" 
          onClick={() => window.location.href = '/login'}
          style={{ marginTop: '1rem' }}
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <div className="orders-management">
      {/* Header avec information utilisateur */}
      <div className="page-header">
        <div className="header-left">
         
          <div style={{ 
            marginTop: '0.5rem',
            fontSize: '0.85rem',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            <User size={14} />
            <span>Logged in as: <strong>{user.name || user.username || user.email}</strong></span>
            <span style={{ marginLeft: '0.5rem' }}>({user.roles?.join(', ')})</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <button className="btn btn-outline" onClick={() => setShowDateRangeModal(true)}>
            <Calendar size={18} /> Date Range
          </button>
          <button className="btn btn-secondary" onClick={fetchMovements}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add Movement
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="stats-grid" style={{ marginBottom: '1.5rem' }}>
        <button 
          className="stat-card" 
          onClick={() => handleOpenQuickAction('stock-in')}
          style={{ cursor: 'pointer', border: '2px solid #e2e8f0', transition: 'all 0.2s' }}
          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#059669'}
          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
        >
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <ArrowUpCircle size={24} color="#059669" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Stock In</h3>
            <p style={{ fontSize: '0.85rem' }}>Receive inventory</p>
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
            <ArrowDownCircle size={24} color="#dc2626" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Stock Out</h3>
            <p style={{ fontSize: '0.85rem' }}>Remove inventory</p>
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
            <Settings size={24} color="#2563eb" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Adjustment</h3>
            <p style={{ fontSize: '0.85rem' }}>Correct inventory</p>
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
            <AlertTriangle size={24} color="#ea580c" />
          </div>
          <div className="stat-content">
            <h3 style={{ fontSize: '1rem' }}>Damage</h3>
            <p style={{ fontSize: '0.85rem' }}>Report damages</p>
          </div>
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Package size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredMovements.length}</h3>
            <p>Total Movements</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <TrendingUp size={24} color="#059669" />
          </div>
          <div className="stat-content">
            <h3>+{stats.totalIn}</h3>
            <p>Total Stock In</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fee2e2' }}>
            <TrendingDown size={24} color="#dc2626" />
          </div>
          <div className="stat-content">
            <h3>-{stats.totalOut}</h3>
            <p>Total Stock Out</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fed7aa' }}>
            <AlertTriangle size={24} color="#ea580c" />
          </div>
          <div className="stat-content">
            <h3>{stats.damages}</h3>
            <p>Damaged Items</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by product, reference, or reason..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Types</option>
          <option value="IN">Stock In</option>
          <option value="OUT">Stock Out</option>
          <option value="PRODUCTION">Production</option>
          <option value="PURCHASE">Purchase</option>
          <option value="SALE">Sale</option>
          <option value="ADJUSTMENT">Adjustment</option>
          <option value="DAMAGE">Damage</option>
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterType('all');
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Movements Table */}
      <div className="table-container">
        {filteredMovements.length === 0 ? (
          <div className="empty-state">
            <Activity size={48} color="#cbd5e1" />
            <h3>No movements found</h3>
            <p>Start tracking inventory by creating your first movement</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Stock Change</th>
                <th>Reference</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredMovements.map((movement) => (
                <tr key={movement.id}>
                  <td>
                    <strong>#{movement.id}</strong>
                  </td>
                  <td>
                    <div>
                      <div style={{ fontWeight: '500' }}>{movement.productName}</div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        SKU: {movement.productSku || 'N/A'}
                      </div>
                    </div>
                  </td>
                  <td>
                    {getMovementTypeBadge(movement.movementType)}
                  </td>
                  <td>
                    <div style={{ 
                      display: 'inline-block',
                      padding: '0.35rem 0.75rem',
                      background: '#f1f5f9',
                      borderRadius: '12px',
                      fontWeight: '600',
                      fontSize: '0.95rem'
                    }}>
                      {['IN', 'PRODUCTION', 'PURCHASE'].includes(movement.movementType) ? '+' : '-'}
                      {movement.quantity}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.9rem' }}>
                      <span style={{ color: '#64748b' }}>{movement.stockBefore}</span>
                      <span style={{ margin: '0 0.5rem', color: '#64748b' }}>→</span>
                      <strong style={{ 
                        color: movement.stockAfter > movement.stockBefore ? '#059669' : '#dc2626' 
                      }}>
                        {movement.stockAfter}
                      </strong>
                    </div>
                  </td>
                  <td>
                    {movement.referenceNumber ? (
                      <div style={{ 
                        fontFamily: 'monospace',
                        fontSize: '0.85rem',
                        padding: '0.25rem 0.5rem',
                        background: '#f8fafc',
                        borderRadius: '4px',
                        display: 'inline-block'
                      }}>
                        {movement.referenceNumber}
                      </div>
                    ) : (
                      <span style={{ color: '#64748b' }}>—</span>
                    )}
                  </td>
                  <td className="date">{formatDate(movement.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" onClick={() => handleViewDetails(movement)} title="View Details">
                        <Eye size={16} />
                      </button>
                      <button 
                        className="btn-icon" 
                        onClick={() => handleViewProductStats(movement.productId)} 
                        title="Product Stats"
                      >
                        <BarChart3 size={16} />
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(movement.id)} title="Delete">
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

      {/* CREATE MOVEMENT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Create Inventory Movement</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* Information sur l'utilisateur */}
              <div style={{ 
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <User size={20} color="#64748b" />
                <div>
                  <div><strong>Recording as:</strong> {user.name || user.username || user.email}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>User ID: {user.id}</div>
                </div>
              </div>

              <div className="form-group">
                <label>Select Product *</label>
                <select 
                  value={createForm.productId} 
                  onChange={(e) => setCreateForm({...createForm, productId: e.target.value})}
                  required
                >
                  <option value="">-- Select a product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - Stock: {product.stockQuantity} (SKU: {product.sku})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Movement Type *</label>
                  <select 
                    value={createForm.movementType}
                    onChange={(e) => setCreateForm({...createForm, movementType: e.target.value})}
                  >
                    <option value="IN">Stock In</option>
                    <option value="OUT">Stock Out</option>
                    <option value="PRODUCTION">Production</option>
                    <option value="PURCHASE">Purchase</option>
                    <option value="SALE">Sale</option>
                    <option value="ADJUSTMENT">Adjustment</option>
                    <option value="DAMAGE">Damage</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    min="1"
                    value={createForm.quantity}
                    onChange={(e) => setCreateForm({...createForm, quantity: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Reference Number</label>
                <input
                  type="text"
                  placeholder="e.g., PO-001, INV-123"
                  value={createForm.referenceNumber}
                  onChange={(e) => setCreateForm({...createForm, referenceNumber: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Reason</label>
                <input
                  type="text"
                  placeholder="Brief reason for this movement"
                  value={createForm.reason}
                  onChange={(e) => setCreateForm({...createForm, reason: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  rows="3"
                  placeholder="Additional notes..."
                  value={createForm.notes}
                  onChange={(e) => setCreateForm({...createForm, notes: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Order ID (Optional)</label>
                <input
                  type="number"
                  placeholder="Link to order if applicable"
                  value={createForm.orderId || ''}
                  onChange={(e) => setCreateForm({...createForm, orderId: e.target.value ? parseInt(e.target.value) : null})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateMovement}>
                <Check size={18} /> Create Movement
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK ACTION MODAL */}
      {showQuickActionModal && (
        <div className="modal-overlay" onClick={() => setShowQuickActionModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>
                {quickActionType === 'stock-in' && 'Stock In'}
                {quickActionType === 'stock-out' && 'Stock Out'}
                {quickActionType === 'adjustment' && 'Stock Adjustment'}
                {quickActionType === 'damage' && 'Report Damage'}
              </h2>
              <button className="close-btn" onClick={() => setShowQuickActionModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* Information sur l'utilisateur */}
              <div style={{ 
                padding: '1rem',
                background: '#f8fafc',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
              }}>
                <User size={20} color="#64748b" />
                <div>
                  <div><strong>Recording as:</strong> {user.name || user.username || user.email}</div>
                  <div style={{ fontSize: '0.85rem', color: '#64748b' }}>User ID: {user.id}</div>
                </div>
              </div>

              <div className="form-group">
                <label>Select Product *</label>
                <select 
                  value={quickActionForm.productId} 
                  onChange={(e) => setQuickActionForm({...quickActionForm, productId: e.target.value})}
                  required
                >
                  <option value="">-- Select a product --</option>
                  {products.map(product => (
                    <option key={product.id} value={product.id}>
                      {product.name} - Stock: {product.stockQuantity} (SKU: {product.sku})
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
                  value={quickActionForm.quantity}
                  onChange={(e) => setQuickActionForm({...quickActionForm, quantity: parseInt(e.target.value) || 0})}
                  required
                />
              </div>

              {(quickActionType === 'stock-in' || quickActionType === 'stock-out') && (
                <div className="form-group">
                  <label>Reference Number</label>
                  <input
                    type="text"
                    placeholder="e.g., PO-001, INV-123"
                    value={quickActionForm.referenceNumber}
                    onChange={(e) => setQuickActionForm({...quickActionForm, referenceNumber: e.target.value})}
                  />
                </div>
              )}

              <div className="form-group">
                <label>
                  Reason {(quickActionType === 'adjustment' || quickActionType === 'damage') && '*'}
                </label>
                <textarea
                  rows="3"
                  placeholder="Enter reason..."
                  value={quickActionForm.reason}
                  onChange={(e) => setQuickActionForm({...quickActionForm, reason: e.target.value})}
                  required={quickActionType === 'adjustment' || quickActionType === 'damage'}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowQuickActionModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleQuickAction}>
                <Check size={18} /> Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedMovement && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Movement Details - #{selectedMovement.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Package size={18} /> Product Information</h3>
                  <p><strong>Name:</strong> {selectedMovement.productName}</p>
                  <p><strong>SKU:</strong> {selectedMovement.productSku || 'N/A'}</p>
                  <p><strong>Product ID:</strong> {selectedMovement.productId}</p>
                </div>
                
                <div className="details-section">
                  <h3><Activity size={18} /> Movement Details</h3>
                  <p><strong>Type:</strong> {getMovementTypeBadge(selectedMovement.movementType)}</p>
                  <p><strong>Quantity:</strong> 
                    <span style={{ 
                      fontWeight: '600', 
                      fontSize: '1.1rem',
                      marginLeft: '0.5rem',
                      color: ['IN', 'PRODUCTION', 'PURCHASE'].includes(selectedMovement.movementType) ? '#059669' : '#dc2626'
                    }}>
                      {['IN', 'PRODUCTION', 'PURCHASE'].includes(selectedMovement.movementType) ? '+' : '-'}
                      {selectedMovement.quantity}
                    </span>
                  </p>
                  <p><strong>Stock Before:</strong> {selectedMovement.stockBefore}</p>
                  <p><strong>Stock After:</strong> 
                    <span style={{ 
                      fontWeight: '600',
                      marginLeft: '0.5rem',
                      color: selectedMovement.stockAfter > selectedMovement.stockBefore ? '#059669' : '#dc2626'
                    }}>
                      {selectedMovement.stockAfter}
                    </span>
                  </p>
                </div>

                <div className="details-section">
                  <h3><FileText size={18} /> Additional Information</h3>
                  <p><strong>Reference:</strong> {selectedMovement.referenceNumber || 'N/A'}</p>
                  <p><strong>Reason:</strong> {selectedMovement.reason || 'N/A'}</p>
                  {selectedMovement.notes && (
                    <p><strong>Notes:</strong> {selectedMovement.notes}</p>
                  )}
                  {selectedMovement.orderId && (
                    <p><strong>Order ID:</strong> #{selectedMovement.orderId}</p>
                  )}
                </div>

                <div className="details-section">
                  <h3><Clock size={18} /> Record Information</h3>
                  <p><strong>Created:</strong> {formatDate(selectedMovement.createdAt)}</p>
                  {selectedMovement.recordedByUserId && (
                    <p><strong>Recorded By:</strong> User #{selectedMovement.recordedByUserId}</p>
                  )}
                  {selectedMovement.recordedByUserName && (
                    <p><strong>Recorded By:</strong> {selectedMovement.recordedByUserName}</p>
                  )}
                </div>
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

      {/* PRODUCT STATS MODAL */}
      {showStatsModal && productStats && (
        <div className="modal-overlay" onClick={() => setShowStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Product Inventory Statistics</h2>
              <button className="close-btn" onClick={() => setShowStatsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1.5rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <h3 style={{ marginBottom: '0.5rem' }}>{productStats.productName}</h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  SKU: {productStats.productSku || 'N/A'}
                </div>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#d1fae5' }}>
                    <TrendingUp size={24} color="#059669" />
                  </div>
                  <div className="stat-content">
                    <h3>+{productStats.totalIn || 0}</h3>
                    <p>Total Stock In</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fee2e2' }}>
                    <TrendingDown size={24} color="#dc2626" />
                  </div>
                  <div className="stat-content">
                    <h3>-{productStats.totalOut || 0}</h3>
                    <p>Total Stock Out</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <Package size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.currentStock || 0}</h3>
                    <p>Current Stock</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fed7aa' }}>
                    <AlertTriangle size={24} color="#ea580c" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.totalDamage || 0}</h3>
                    <p>Total Damage</p>
                  </div>
                </div>
              </div>

              {productStats.totalMovements && (
                <div style={{ 
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: '#f1f5f9',
                  borderRadius: '8px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span>Total Movements:</span>
                    <strong>{productStats.totalMovements}</strong>
                  </div>
                  {productStats.lastMovementDate && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Last Movement:</span>
                      <strong>{formatDate(productStats.lastMovementDate)}</strong>
                    </div>
                  )}
                </div>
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

      {/* DATE RANGE FILTER MODAL */}
      {showDateRangeModal && (
        <div className="modal-overlay" onClick={() => setShowDateRangeModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Filter by Date Range</h2>
              <button className="close-btn" onClick={() => setShowDateRangeModal(false)}>
                <X size={20} />
              </button>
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

export default InventoryMovementManagement;