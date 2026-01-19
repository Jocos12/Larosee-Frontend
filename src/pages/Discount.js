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
  Tag,
  Percent,
  DollarSign,
  Calendar,
  TrendingUp,
  Users,
  AlertCircle,
  Check,
  X,
  Plus,
  BarChart3,
  Clock,
  CheckCircle,
  XCircle,
  Activity
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

// API Service avec authentification
const API_BASE_URL = 'http://localhost:8080/api';

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
    
    console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
    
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

  // Discount endpoints
  getAllDiscounts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts`);
    return response.json();
  },
  
  getDiscountById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/${id}`);
    return response.json();
  },
  
  getDiscountByCode: async (code) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/code/${code}`);
    return response.json();
  },
  
  getActiveDiscounts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/active`);
    return response.json();
  },
  
  getValidDiscounts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/valid`);
    return response.json();
  },
  
  createDiscount: async (discountData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts`, {
      method: 'POST',
      body: JSON.stringify(discountData)
    });
    return response.json();
  },
  
  updateDiscount: async (id, discountData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(discountData)
    });
    return response.json();
  },
  
  deleteDiscount: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },
  
  activateDiscount: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/${id}/activate`, {
      method: 'PATCH'
    });
    return response.json();
  },
  
  deactivateDiscount: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/discounts/${id}/deactivate`, {
      method: 'PATCH'
    });
    return response.json();
  },
  
  validateDiscount: async (code, orderAmount) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/discounts/validate?code=${encodeURIComponent(code)}&orderAmount=${orderAmount}`
    );
    return response.json();
  },
  
  applyDiscount: async (id, orderAmount) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/discounts/${id}/apply?orderAmount=${orderAmount}`,
      { method: 'POST' }
    );
    return response.json();
  },
  
  calculateDiscount: async (id, orderAmount) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/discounts/${id}/calculate?orderAmount=${orderAmount}`
    );
    return response.json();
  }
};

const DiscountManagement = () => {
  // Utilisation du contexte d'authentification
  const { user, token, isAdmin, isManager } = useAuth();
  
  const [discounts, setDiscounts] = useState([]);
  const [filteredDiscounts, setFilteredDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, active, inactive, valid, expired
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState(false);
  const [showCalculateModal, setShowCalculateModal] = useState(false);
  
  const [selectedDiscount, setSelectedDiscount] = useState(null);
  const [validationResult, setValidationResult] = useState(null);
  const [calculationResult, setCalculationResult] = useState(null);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    code: '',
    name: '',
    description: '',
    discountType: 'percentage',
    discountValue: 0,
    minimumOrderAmount: 0,
    maximumDiscountAmount: null,
    usageLimit: null,
    usageLimitPerUser: null,
    isActive: true,
    validFrom: '',
    validUntil: ''
  });

  const [editForm, setEditForm] = useState({
    code: '',
    name: '',
    description: '',
    discountType: 'percentage',
    discountValue: 0,
    minimumOrderAmount: 0,
    maximumDiscountAmount: null,
    usageLimit: null,
    usageLimitPerUser: null,
    isActive: true,
    validFrom: '',
    validUntil: ''
  });

  const [validateForm, setValidateForm] = useState({
    code: '',
    orderAmount: 0
  });

  const [calculateForm, setCalculateForm] = useState({
    discountId: '',
    orderAmount: 0
  });

  // Validation errors
  const [createErrors, setCreateErrors] = useState({});
  const [editErrors, setEditErrors] = useState({});
  const [validateErrors, setValidateErrors] = useState({});
  const [calculateErrors, setCalculateErrors] = useState({});

  const fetchDiscounts = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching discounts...');
      const data = await apiService.getAllDiscounts();
      
      console.log('✅ Discounts response:', data);
      setDiscounts(data || []);
      setFilteredDiscounts(data || []);
    } catch (error) {
      console.error('❌ Error fetching discounts:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setDiscounts([]);
      setFilteredDiscounts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDiscounts();
  }, [fetchDiscounts]);

  const filterDiscounts = useCallback(() => {
    let filtered = [...discounts];

    if (searchTerm) {
      filtered = filtered.filter(discount =>
        discount.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        discount.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        discount.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    const now = new Date();
    
    if (filterType === 'active') {
      filtered = filtered.filter(discount => discount.isActive === true);
    } else if (filterType === 'inactive') {
      filtered = filtered.filter(discount => discount.isActive === false);
    } else if (filterType === 'valid') {
      filtered = filtered.filter(discount => {
        const validFrom = discount.validFrom ? new Date(discount.validFrom) : null;
        const validUntil = discount.validUntil ? new Date(discount.validUntil) : null;
        const isWithinDateRange = (!validFrom || validFrom <= now) && (!validUntil || validUntil >= now);
        const hasUsageLeft = !discount.usageLimit || discount.usageCount < discount.usageLimit;
        return discount.isActive && isWithinDateRange && hasUsageLeft;
      });
    } else if (filterType === 'expired') {
      filtered = filtered.filter(discount => {
        const validUntil = discount.validUntil ? new Date(discount.validUntil) : null;
        return validUntil && validUntil < now;
      });
    }

    setFilteredDiscounts(filtered);
  }, [discounts, searchTerm, filterType]);

  useEffect(() => {
    filterDiscounts();
  }, [filterDiscounts]);

  const validateCreateForm = () => {
    const errors = {};
    
    if (!createForm.code.trim()) {
      errors.code = 'Discount code is required';
    } else if (createForm.code.length < 3) {
      errors.code = 'Discount code must be at least 3 characters';
    } else if (createForm.code.length > 20) {
      errors.code = 'Discount code cannot exceed 20 characters';
    }
    
    if (!createForm.name.trim()) {
      errors.name = 'Discount name is required';
    } else if (createForm.name.length < 3) {
      errors.name = 'Discount name must be at least 3 characters';
    } else if (createForm.name.length > 100) {
      errors.name = 'Discount name cannot exceed 100 characters';
    }
    
    if (createForm.description && createForm.description.length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    }
    
    if (createForm.discountValue <= 0) {
      errors.discountValue = 'Discount value must be greater than 0';
    } else if (createForm.discountType === 'percentage' && createForm.discountValue > 100) {
      errors.discountValue = 'Percentage discount cannot exceed 100%';
    } else if (createForm.discountValue > 9999999) {
      errors.discountValue = 'Discount value is too large';
    }
    
    if (createForm.minimumOrderAmount < 0) {
      errors.minimumOrderAmount = 'Minimum order amount cannot be negative';
    } else if (createForm.minimumOrderAmount > 999999999) {
      errors.minimumOrderAmount = 'Minimum order amount is too large';
    }
    
    if (createForm.maximumDiscountAmount && createForm.maximumDiscountAmount < 0) {
      errors.maximumDiscountAmount = 'Maximum discount amount cannot be negative';
    }
    
    if (createForm.usageLimit && createForm.usageLimit < 0) {
      errors.usageLimit = 'Usage limit cannot be negative';
    }
    
    if (createForm.usageLimitPerUser && createForm.usageLimitPerUser < 0) {
      errors.usageLimitPerUser = 'Usage limit per user cannot be negative';
    }
    
    if (createForm.validFrom && createForm.validUntil) {
      const fromDate = new Date(createForm.validFrom);
      const untilDate = new Date(createForm.validUntil);
      if (untilDate <= fromDate) {
        errors.validUntil = 'Valid until date must be after valid from date';
      }
    }
    
    return errors;
  };

  const validateEditForm = () => {
    const errors = {};
    
    if (!editForm.code.trim()) {
      errors.code = 'Discount code is required';
    } else if (editForm.code.length < 3) {
      errors.code = 'Discount code must be at least 3 characters';
    } else if (editForm.code.length > 20) {
      errors.code = 'Discount code cannot exceed 20 characters';
    }
    
    if (!editForm.name.trim()) {
      errors.name = 'Discount name is required';
    } else if (editForm.name.length < 3) {
      errors.name = 'Discount name must be at least 3 characters';
    } else if (editForm.name.length > 100) {
      errors.name = 'Discount name cannot exceed 100 characters';
    }
    
    if (editForm.description && editForm.description.length > 500) {
      errors.description = 'Description cannot exceed 500 characters';
    }
    
    if (editForm.discountValue <= 0) {
      errors.discountValue = 'Discount value must be greater than 0';
    } else if (editForm.discountType === 'percentage' && editForm.discountValue > 100) {
      errors.discountValue = 'Percentage discount cannot exceed 100%';
    } else if (editForm.discountValue > 9999999) {
      errors.discountValue = 'Discount value is too large';
    }
    
    if (editForm.minimumOrderAmount < 0) {
      errors.minimumOrderAmount = 'Minimum order amount cannot be negative';
    } else if (editForm.minimumOrderAmount > 999999999) {
      errors.minimumOrderAmount = 'Minimum order amount is too large';
    }
    
    if (editForm.maximumDiscountAmount && editForm.maximumDiscountAmount < 0) {
      errors.maximumDiscountAmount = 'Maximum discount amount cannot be negative';
    }
    
    if (editForm.usageLimit && editForm.usageLimit < 0) {
      errors.usageLimit = 'Usage limit cannot be negative';
    }
    
    if (editForm.usageLimitPerUser && editForm.usageLimitPerUser < 0) {
      errors.usageLimitPerUser = 'Usage limit per user cannot be negative';
    }
    
    if (editForm.validFrom && editForm.validUntil) {
      const fromDate = new Date(editForm.validFrom);
      const untilDate = new Date(editForm.validUntil);
      if (untilDate <= fromDate) {
        errors.validUntil = 'Valid until date must be after valid from date';
      }
    }
    
    return errors;
  };

  const validateValidateForm = () => {
    const errors = {};
    
    if (!validateForm.code.trim()) {
      errors.code = 'Discount code is required';
    }
    
    if (!validateForm.orderAmount || validateForm.orderAmount <= 0) {
      errors.orderAmount = 'Order amount must be greater than 0';
    } else if (validateForm.orderAmount > 999999999) {
      errors.orderAmount = 'Order amount is too large';
    }
    
    return errors;
  };

  const validateCalculateForm = () => {
    const errors = {};
    
    if (!calculateForm.discountId) {
      errors.discountId = 'Please select a discount';
    }
    
    if (!calculateForm.orderAmount || calculateForm.orderAmount <= 0) {
      errors.orderAmount = 'Order amount must be greater than 0';
    } else if (calculateForm.orderAmount > 999999999) {
      errors.orderAmount = 'Order amount is too large';
    }
    
    return errors;
  };

  const handleViewDetails = (discount) => {
    setSelectedDiscount(discount);
    setShowDetailsModal(true);
  };

  const handleEdit = (discount) => {
    setSelectedDiscount(discount);
    setEditForm({
      code: discount.code || '',
      name: discount.name || '',
      description: discount.description || '',
      discountType: discount.discountType || 'percentage',
      discountValue: discount.discountValue || 0,
      minimumOrderAmount: discount.minimumOrderAmount || 0,
      maximumDiscountAmount: discount.maximumDiscountAmount || null,
      usageLimit: discount.usageLimit || null,
      usageLimitPerUser: discount.usageLimitPerUser || null,
      isActive: discount.isActive !== false,
      validFrom: discount.validFrom ? new Date(discount.validFrom).toISOString().slice(0, 16) : '',
      validUntil: discount.validUntil ? new Date(discount.validUntil).toISOString().slice(0, 16) : ''
    });
    setEditErrors({});
    setShowEditModal(true);
  };

  const handleUpdateDiscount = async () => {
    const errors = validateEditForm();
    setEditErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      if (!user || !user.id) {
        alert('⚠️ User not authenticated. Please login again.');
        return;
      }

      // Prepare data
      const updateData = {
        code: editForm.code.trim(),
        name: editForm.name.trim(),
        description: editForm.description?.trim() || null,
        discountType: editForm.discountType,
        discountValue: parseFloat(editForm.discountValue),
        minimumOrderAmount: editForm.minimumOrderAmount ? parseFloat(editForm.minimumOrderAmount) : null,
        maximumDiscountAmount: editForm.maximumDiscountAmount ? parseFloat(editForm.maximumDiscountAmount) : null,
        usageLimit: editForm.usageLimit ? parseInt(editForm.usageLimit) : null,
        usageLimitPerUser: editForm.usageLimitPerUser ? parseInt(editForm.usageLimitPerUser) : null,
        isActive: editForm.isActive,
        validFrom: editForm.validFrom || null,
        validUntil: editForm.validUntil || null
      };

      // Add user ID to request
      const response = await fetch(`${API_BASE_URL}/discounts/${selectedDiscount.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id.toString()
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      alert('Discount updated successfully!');
      setShowEditModal(false);
      fetchDiscounts();
    } catch (error) {
      console.error('Error updating discount:', error);
      alert('Failed to update discount: ' + error.message);
    }
  };

  const handleOpenCreateModal = () => {
    setCreateForm({
      code: '',
      name: '',
      description: '',
      discountType: 'percentage',
      discountValue: 0,
      minimumOrderAmount: 0,
      maximumDiscountAmount: null,
      usageLimit: null,
      usageLimitPerUser: null,
      isActive: true,
      validFrom: '',
      validUntil: ''
    });
    setCreateErrors({});
    setShowCreateModal(true);
  };

  const handleCreateDiscount = async () => {
    const errors = validateCreateForm();
    setCreateErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      if (!user || !user.id) {
        alert('⚠️ User not authenticated. Please login again.');
        return;
      }

      // Prepare data
      const createData = {
        code: createForm.code.trim().toUpperCase(),
        name: createForm.name.trim(),
        description: createForm.description?.trim() || null,
        discountType: createForm.discountType,
        discountValue: parseFloat(createForm.discountValue),
        minimumOrderAmount: createForm.minimumOrderAmount ? parseFloat(createForm.minimumOrderAmount) : null,
        maximumDiscountAmount: createForm.maximumDiscountAmount ? parseFloat(createForm.maximumDiscountAmount) : null,
        usageLimit: createForm.usageLimit ? parseInt(createForm.usageLimit) : null,
        usageLimitPerUser: createForm.usageLimitPerUser ? parseInt(createForm.usageLimitPerUser) : null,
        isActive: createForm.isActive,
        validFrom: createForm.validFrom || null,
        validUntil: createForm.validUntil || null
      };

      console.log('📤 Sending discount data:', createData);
      console.log('🔑 Using user ID:', user.id);

      // Send request with user ID in header
      const response = await fetch(`${API_BASE_URL}/discounts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-User-Id': user.id.toString()
        },
        body: JSON.stringify(createData)
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('❌ Server response:', error);
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      const data = await response.json();
      console.log('✅ Discount created successfully:', data);
      alert('Discount created successfully!');
      setShowCreateModal(false);
      fetchDiscounts();
    } catch (error) {
      console.error('Error creating discount:', error);
      alert('Failed to create discount: ' + error.message);
    }
  };

  const handleDelete = async (discountId) => {
    if (!isAdmin()) {
      alert('⚠️ Only administrators can delete discounts.');
      return;
    }

    if (window.confirm('Are you sure you want to delete this discount? This action cannot be undone.')) {
      try {
        await apiService.deleteDiscount(discountId);
        alert('Discount deleted successfully!');
        fetchDiscounts();
      } catch (error) {
        console.error('Error deleting discount:', error);
        alert('Failed to delete discount: ' + error.message);
      }
    }
  };

  const handleActivate = async (discountId) => {
    if (!isAdmin() && !isManager()) {
      alert('⚠️ You do not have permission to activate discounts.');
      return;
    }

    try {
      await apiService.activateDiscount(discountId);
      alert('Discount activated successfully!');
      fetchDiscounts();
    } catch (error) {
      console.error('Error activating discount:', error);
      alert('Failed to activate discount: ' + error.message);
    }
  };

  const handleDeactivate = async (discountId) => {
    if (!isAdmin() && !isManager()) {
      alert('⚠️ You do not have permission to deactivate discounts.');
      return;
    }

    try {
      await apiService.deactivateDiscount(discountId);
      alert('Discount deactivated successfully!');
      fetchDiscounts();
    } catch (error) {
      console.error('Error deactivating discount:', error);
      alert('Failed to deactivate discount: ' + error.message);
    }
  };

  const handleValidateDiscount = async () => {
    const errors = validateValidateForm();
    setValidateErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const data = await apiService.validateDiscount(validateForm.code, validateForm.orderAmount);
      setValidationResult(data);
    } catch (error) {
      console.error('Error validating discount:', error);
      alert('Discount validation failed: ' + error.message);
    }
  };

  const handleCalculateDiscount = async () => {
    const errors = validateCalculateForm();
    setCalculateErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const data = await apiService.calculateDiscount(calculateForm.discountId, calculateForm.orderAmount);
      setCalculationResult(data);
    } catch (error) {
      console.error('Error calculating discount:', error);
      alert('Discount calculation failed: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredDiscounts);
    downloadCSV(csvContent, `discounts_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Code', 'Name', 'Type', 'Value', 'Min Order', 'Max Discount', 'Usage', 'Active', 'Valid From', 'Valid Until'];
    const rows = data.map(discount => [
      discount.id,
      discount.code,
      discount.name,
      discount.discountType,
      discount.discountValue,
      discount.minimumOrderAmount || 0,
      discount.maximumDiscountAmount || 'N/A',
      `${discount.usageCount || 0}/${discount.usageLimit || '∞'}`,
      discount.isActive ? 'Yes' : 'No',
      discount.validFrom ? new Date(discount.validFrom).toLocaleDateString() : 'N/A',
      discount.validUntil ? new Date(discount.validUntil).toLocaleDateString() : 'N/A'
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

  const getDiscountBadge = (discount) => {
    const now = new Date();
    const validFrom = discount.validFrom ? new Date(discount.validFrom) : null;
    const validUntil = discount.validUntil ? new Date(discount.validUntil) : null;
    
    if (!discount.isActive) {
      return { text: 'Inactive', color: '#6b7280', bg: '#f3f4f6' };
    }
    
    if (validUntil && validUntil < now) {
      return { text: 'Expired', color: '#dc2626', bg: '#fee2e2' };
    }
    
    if (validFrom && validFrom > now) {
      return { text: 'Scheduled', color: '#2563eb', bg: '#dbeafe' };
    }
    
    if (discount.usageLimit && discount.usageCount >= discount.usageLimit) {
      return { text: 'Used Up', color: '#ea580c', bg: '#fed7aa' };
    }
    
    return { text: 'Active', color: '#059669', bg: '#d1fae5' };
  };

  const calculateStats = () => {
    const active = filteredDiscounts.filter(d => d.isActive).length;
    const totalUsage = filteredDiscounts.reduce((sum, d) => sum + (d.usageCount || 0), 0);
    const avgValue = filteredDiscounts.length > 0 
      ? filteredDiscounts.reduce((sum, d) => sum + (d.discountValue || 0), 0) / filteredDiscounts.length 
      : 0;
    
    return { active, totalUsage, avgValue };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading discounts...</div>
      </div>
    );
  }

  // Vérifier les permissions
  const canCreate = isAdmin() || isManager();
  const canEdit = isAdmin() || isManager();
  const canDelete = isAdmin();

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
            <span>Logged in as: <strong>{user?.name || user?.username || user?.email}</strong></span>
            <span style={{ marginLeft: '0.5rem' }}>({user?.roles?.join(', ')})</span>
          </div>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <button className="btn btn-outline" onClick={() => setShowValidateModal(true)}>
            <CheckCircle size={18} /> Validate Code
          </button>
          <button className="btn btn-outline" onClick={() => setShowCalculateModal(true)}>
            <BarChart3 size={18} /> Calculate
          </button>
          <button className="btn btn-secondary" onClick={fetchDiscounts}>
            <RefreshCw size={18} /> Refresh
          </button>
          {canCreate && (
            <button className="btn btn-primary" onClick={handleOpenCreateModal}>
              <Plus size={18} /> Create Discount
            </button>
          )}
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Tag size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredDiscounts.length}</h3>
            <p>Total Discounts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <Activity size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{stats.active}</h3>
            <p>Active Discounts</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <Users size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{stats.totalUsage}</h3>
            <p>Total Usage</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <Percent size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{stats.avgValue.toFixed(1)}%</h3>
            <p>Average Value</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by code, name, or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="all">All Discounts</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
          <option value="valid">Valid Now</option>
          <option value="expired">Expired</option>
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterType('all');
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Discounts Table */}
      <div className="table-container">
        {filteredDiscounts.length === 0 ? (
          <div className="empty-state">
            <Tag size={48} color="#cbd5e1" />
            <h3>No discounts found</h3>
            <p>Create your first discount to get started</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Type</th>
                <th>Value</th>
                <th>Usage</th>
                <th>Valid Period</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDiscounts.map((discount) => {
                const badge = getDiscountBadge(discount);
                return (
                  <tr key={discount.id}>
                    <td>
                      <div style={{ 
                        display: 'inline-block',
                        padding: '0.35rem 0.75rem',
                        background: '#f1f5f9',
                        borderRadius: '6px',
                        fontFamily: 'monospace',
                        fontWeight: '600',
                        fontSize: '0.9rem'
                      }}>
                        {discount.code}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: '500' }}>{discount.name}</div>
                      {discount.description && (
                        <div style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '0.25rem' }}>
                          {discount.description.length > 50 
                            ? discount.description.substring(0, 50) + '...' 
                            : discount.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ 
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.25rem 0.75rem',
                        background: discount.discountType === 'percentage' ? '#e0f2fe' : '#fef3c7',
                        color: discount.discountType === 'percentage' ? '#0369a1' : '#92400e',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        fontWeight: '500'
                      }}>
                        {discount.discountType === 'percentage' ? <Percent size={14} /> : <DollarSign size={14} />}
                        {discount.discountType === 'percentage' ? 'Percentage' : 'Fixed'}
                      </div>
                    </td>
                    <td>
                      <strong style={{ fontSize: '1.05rem' }}>
                        {discount.discountType === 'percentage' 
                          ? `${discount.discountValue}%` 
                          : formatCurrency(discount.discountValue)}
                      </strong>
                      {discount.minimumOrderAmount > 0 && (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                          Min: {formatCurrency(discount.minimumOrderAmount)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.9rem' }}>
                        <strong>{discount.usageCount || 0}</strong>
                        {discount.usageLimit && ` / ${discount.usageLimit}`}
                      </div>
                      {discount.usageLimitPerUser && (
                        <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.25rem' }}>
                          Max per user: {discount.usageLimitPerUser}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>
                        {discount.validFrom && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.25rem' }}>
                            <Clock size={12} color="#64748b" />
                            {formatDate(discount.validFrom)}
                          </div>
                        )}
                        {discount.validUntil && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <Calendar size={12} color="#64748b" />
                            {formatDate(discount.validUntil)}
                          </div>
                        )}
                        {!discount.validFrom && !discount.validUntil && (
                          <span style={{ color: '#64748b' }}>No expiry</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div style={{ 
                        display: 'inline-block',
                        padding: '0.35rem 0.75rem',
                        background: badge.bg,
                        color: badge.color,
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        fontWeight: '500'
                      }}>
                        {badge.text}
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon" onClick={() => handleViewDetails(discount)} title="View Details">
                          <Eye size={16} />
                        </button>
                        {canEdit && (
                          <button className="btn-icon" onClick={() => handleEdit(discount)} title="Edit">
                            <Edit size={16} />
                          </button>
                        )}
                        {canEdit && (
                          discount.isActive ? (
                            <button 
                              className="btn-icon" 
                              onClick={() => handleDeactivate(discount.id)} 
                              title="Deactivate"
                              style={{ color: '#dc2626' }}
                            >
                              <XCircle size={16} />
                            </button>
                          ) : (
                            <button 
                              className="btn-icon" 
                              onClick={() => handleActivate(discount.id)} 
                              title="Activate"
                              style={{ color: '#059669' }}
                            >
                              <CheckCircle size={16} />
                            </button>
                          )
                        )}
                        {canDelete && (
                          <button className="btn-icon danger" onClick={() => handleDelete(discount.id)} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* CREATE DISCOUNT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Create New Discount</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Discount Code *</label>
                  <input
                    type="text"
                    placeholder="e.g., SUMMER2024"
                    value={createForm.code}
                    onChange={(e) => setCreateForm({...createForm, code: e.target.value.toUpperCase()})}
                    className={createErrors.code ? 'error' : ''}
                  />
                  {createErrors.code && <div className="error-message">{createErrors.code}</div>}
                </div>
                <div className="form-group">
                  <label>Discount Name *</label>
                  <input
                    type="text"
                    placeholder="e.g., Summer Sale"
                    value={createForm.name}
                    onChange={(e) => setCreateForm({...createForm, name: e.target.value})}
                    className={createErrors.name ? 'error' : ''}
                  />
                  {createErrors.name && <div className="error-message">{createErrors.name}</div>}
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  placeholder="Enter discount description..."
                  value={createForm.description}
                  onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                  className={createErrors.description ? 'error' : ''}
                />
                {createErrors.description && <div className="error-message">{createErrors.description}</div>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Discount Type *</label>
                  <select 
                    value={createForm.discountType}
                    onChange={(e) => setCreateForm({...createForm, discountType: e.target.value})}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed_amount">Fixed Amount</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    Discount Value * 
                    {createForm.discountType === 'percentage' ? ' (%)' : ' (XAF)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step={createForm.discountType === 'percentage' ? '0.01' : '1'}
                    value={createForm.discountValue}
                    onChange={(e) => setCreateForm({...createForm, discountValue: parseFloat(e.target.value) || 0})}
                    className={createErrors.discountValue ? 'error' : ''}
                  />
                  {createErrors.discountValue && <div className="error-message">{createErrors.discountValue}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Minimum Order Amount (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.minimumOrderAmount}
                    onChange={(e) => setCreateForm({...createForm, minimumOrderAmount: parseFloat(e.target.value) || 0})}
                    className={createErrors.minimumOrderAmount ? 'error' : ''}
                  />
                  {createErrors.minimumOrderAmount && <div className="error-message">{createErrors.minimumOrderAmount}</div>}
                </div>
                <div className="form-group">
                  <label>Maximum Discount Amount (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={createForm.maximumDiscountAmount || ''}
                    onChange={(e) => setCreateForm({...createForm, maximumDiscountAmount: e.target.value ? parseFloat(e.target.value) : null})}
                    className={createErrors.maximumDiscountAmount ? 'error' : ''}
                  />
                  {createErrors.maximumDiscountAmount && <div className="error-message">{createErrors.maximumDiscountAmount}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Usage Limit</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Unlimited"
                    value={createForm.usageLimit || ''}
                    onChange={(e) => setCreateForm({...createForm, usageLimit: e.target.value ? parseInt(e.target.value) : null})}
                    className={createErrors.usageLimit ? 'error' : ''}
                  />
                  {createErrors.usageLimit && <div className="error-message">{createErrors.usageLimit}</div>}
                </div>
                <div className="form-group">
                  <label>Usage Limit Per User</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Unlimited"
                    value={createForm.usageLimitPerUser || ''}
                    onChange={(e) => setCreateForm({...createForm, usageLimitPerUser: e.target.value ? parseInt(e.target.value) : null})}
                    className={createErrors.usageLimitPerUser ? 'error' : ''}
                  />
                  {createErrors.usageLimitPerUser && <div className="error-message">{createErrors.usageLimitPerUser}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Valid From</label>
                  <input
                    type="datetime-local"
                    value={createForm.validFrom}
                    onChange={(e) => setCreateForm({...createForm, validFrom: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Valid Until</label>
                  <input
                    type="datetime-local"
                    value={createForm.validUntil}
                    onChange={(e) => setCreateForm({...createForm, validUntil: e.target.value})}
                    className={createErrors.validUntil ? 'error' : ''}
                  />
                  {createErrors.validUntil && <div className="error-message">{createErrors.validUntil}</div>}
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={createForm.isActive}
                    onChange={(e) => setCreateForm({...createForm, isActive: e.target.checked})}
                  />
                  Active immediately
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateDiscount}>
                <Check size={18} /> Create Discount
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT DISCOUNT MODAL */}
      {showEditModal && selectedDiscount && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Edit Discount - {selectedDiscount.code}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Discount Code *</label>
                  <input
                    type="text"
                    value={editForm.code}
                    onChange={(e) => setEditForm({...editForm, code: e.target.value.toUpperCase()})}
                    className={editErrors.code ? 'error' : ''}
                  />
                  {editErrors.code && <div className="error-message">{editErrors.code}</div>}
                </div>
                <div className="form-group">
                  <label>Discount Name *</label>
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className={editErrors.name ? 'error' : ''}
                  />
                  {editErrors.name && <div className="error-message">{editErrors.name}</div>}
                </div>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="3"
                  value={editForm.description}
                  onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                  className={editErrors.description ? 'error' : ''}
                />
                {editErrors.description && <div className="error-message">{editErrors.description}</div>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Discount Type *</label>
                  <select 
                    value={editForm.discountType}
                    onChange={(e) => setEditForm({...editForm, discountType: e.target.value})}
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed_amount">Fixed Amount</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>
                    Discount Value * 
                    {editForm.discountType === 'percentage' ? ' (%)' : ' (XAF)'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step={editForm.discountType === 'percentage' ? '0.01' : '1'}
                    value={editForm.discountValue}
                    onChange={(e) => setEditForm({...editForm, discountValue: parseFloat(e.target.value) || 0})}
                    className={editErrors.discountValue ? 'error' : ''}
                  />
                  {editErrors.discountValue && <div className="error-message">{editErrors.discountValue}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Minimum Order Amount (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.minimumOrderAmount}
                    onChange={(e) => setEditForm({...editForm, minimumOrderAmount: parseFloat(e.target.value) || 0})}
                    className={editErrors.minimumOrderAmount ? 'error' : ''}
                  />
                  {editErrors.minimumOrderAmount && <div className="error-message">{editErrors.minimumOrderAmount}</div>}
                </div>
                <div className="form-group">
                  <label>Maximum Discount Amount (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Optional"
                    value={editForm.maximumDiscountAmount || ''}
                    onChange={(e) => setEditForm({...editForm, maximumDiscountAmount: e.target.value ? parseFloat(e.target.value) : null})}
                    className={editErrors.maximumDiscountAmount ? 'error' : ''}
                  />
                  {editErrors.maximumDiscountAmount && <div className="error-message">{editErrors.maximumDiscountAmount}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Usage Limit</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Unlimited"
                    value={editForm.usageLimit || ''}
                    onChange={(e) => setEditForm({...editForm, usageLimit: e.target.value ? parseInt(e.target.value) : null})}
                    className={editErrors.usageLimit ? 'error' : ''}
                  />
                  {editErrors.usageLimit && <div className="error-message">{editErrors.usageLimit}</div>}
                  <small style={{ color: '#64748b', marginTop: '0.25rem', display: 'block' }}>
                    Current usage: {selectedDiscount.usageCount || 0}
                  </small>
                </div>
                <div className="form-group">
                  <label>Usage Limit Per User</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Unlimited"
                    value={editForm.usageLimitPerUser || ''}
                    onChange={(e) => setEditForm({...editForm, usageLimitPerUser: e.target.value ? parseInt(e.target.value) : null})}
                    className={editErrors.usageLimitPerUser ? 'error' : ''}
                  />
                  {editErrors.usageLimitPerUser && <div className="error-message">{editErrors.usageLimitPerUser}</div>}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Valid From</label>
                  <input
                    type="datetime-local"
                    value={editForm.validFrom}
                    onChange={(e) => setEditForm({...editForm, validFrom: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Valid Until</label>
                  <input
                    type="datetime-local"
                    value={editForm.validUntil}
                    onChange={(e) => setEditForm({...editForm, validUntil: e.target.value})}
                    className={editErrors.validUntil ? 'error' : ''}
                  />
                  {editErrors.validUntil && <div className="error-message">{editErrors.validUntil}</div>}
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={editForm.isActive}
                    onChange={(e) => setEditForm({...editForm, isActive: e.target.checked})}
                  />
                  Active
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateDiscount}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedDiscount && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Discount Details - {selectedDiscount.code}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Tag size={18} /> Basic Information</h3>
                  <p><strong>Code:</strong> {selectedDiscount.code}</p>
                  <p><strong>Name:</strong> {selectedDiscount.name}</p>
                  <p><strong>Description:</strong> {selectedDiscount.description || 'N/A'}</p>
                  <p><strong>Status:</strong> 
                    <span style={{ 
                      marginLeft: '0.5rem',
                      padding: '0.25rem 0.75rem',
                      background: selectedDiscount.isActive ? '#d1fae5' : '#fee2e2',
                      color: selectedDiscount.isActive ? '#059669' : '#dc2626',
                      borderRadius: '12px',
                      fontSize: '0.85rem'
                    }}>
                      {selectedDiscount.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
                
                <div className="details-section">
                  <h3><Percent size={18} /> Discount Details</h3>
                  <p><strong>Type:</strong> {selectedDiscount.discountType === 'percentage' ? 'Percentage' : 'Fixed Amount'}</p>
                  <p><strong>Value:</strong> 
                    <span style={{ fontSize: '1.2rem', color: '#059669', fontWeight: '600', marginLeft: '0.5rem' }}>
                      {selectedDiscount.discountType === 'percentage' 
                        ? `${selectedDiscount.discountValue}%` 
                        : formatCurrency(selectedDiscount.discountValue)}
                    </span>
                  </p>
                  {selectedDiscount.minimumOrderAmount > 0 && (
                    <p><strong>Min Order:</strong> {formatCurrency(selectedDiscount.minimumOrderAmount)}</p>
                  )}
                  {selectedDiscount.maximumDiscountAmount && (
                    <p><strong>Max Discount:</strong> {formatCurrency(selectedDiscount.maximumDiscountAmount)}</p>
                  )}
                </div>

                <div className="details-section">
                  <h3><Users size={18} /> Usage Information</h3>
                  <p><strong>Total Usage:</strong> {selectedDiscount.usageCount || 0}</p>
                  {selectedDiscount.usageLimit && (
                    <p><strong>Usage Limit:</strong> {selectedDiscount.usageLimit}</p>
                  )}
                  {selectedDiscount.usageLimitPerUser && (
                    <p><strong>Limit Per User:</strong> {selectedDiscount.usageLimitPerUser}</p>
                  )}
                  {selectedDiscount.usageLimit && (
                    <div style={{ marginTop: '1rem' }}>
                      <div style={{ 
                        width: '100%', 
                        height: '8px', 
                        background: '#e2e8f0', 
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ 
                          width: `${Math.min((selectedDiscount.usageCount || 0) / selectedDiscount.usageLimit * 100, 100)}%`,
                          height: '100%',
                          background: '#059669',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <small style={{ color: '#64748b', marginTop: '0.5rem', display: 'block' }}>
                        {selectedDiscount.usageCount || 0} / {selectedDiscount.usageLimit} used
                      </small>
                    </div>
                  )}
                </div>

                <div className="details-section">
                  <h3><Calendar size={18} /> Validity Period</h3>
                  {selectedDiscount.validFrom && (
                    <p><strong>Valid From:</strong> {formatDate(selectedDiscount.validFrom)}</p>
                  )}
                  {selectedDiscount.validUntil && (
                    <p><strong>Valid Until:</strong> {formatDate(selectedDiscount.validUntil)}</p>
                  )}
                  {!selectedDiscount.validFrom && !selectedDiscount.validUntil && (
                    <p style={{ color: '#64748b' }}>No time restrictions</p>
                  )}
                </div>

                <div className="details-section">
                  <h3><Clock size={18} /> Timestamps</h3>
                  <p><strong>Created:</strong> {formatDate(selectedDiscount.createdAt)}</p>
                  {selectedDiscount.updatedAt && (
                    <p><strong>Updated:</strong> {formatDate(selectedDiscount.updatedAt)}</p>
                  )}
                  {selectedDiscount.createdBy && (
                    <p><strong>Created By:</strong> User #{selectedDiscount.createdBy.id}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              {canEdit && (
                <button className="btn btn-secondary" onClick={() => {
                  setShowDetailsModal(false);
                  handleEdit(selectedDiscount);
                }}>
                  <Edit size={18} /> Edit
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VALIDATE DISCOUNT MODAL */}
      {showValidateModal && (
        <div className="modal-overlay" onClick={() => setShowValidateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Validate Discount Code</h2>
              <button className="close-btn" onClick={() => setShowValidateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Discount Code *</label>
                <input
                  type="text"
                  placeholder="Enter discount code..."
                  value={validateForm.code}
                  onChange={(e) => setValidateForm({...validateForm, code: e.target.value.toUpperCase()})}
                  className={validateErrors.code ? 'error' : ''}
                />
                {validateErrors.code && <div className="error-message">{validateErrors.code}</div>}
              </div>
              <div className="form-group">
                <label>Order Amount (XAF) *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter order amount..."
                  value={validateForm.orderAmount}
                  onChange={(e) => setValidateForm({...validateForm, orderAmount: parseFloat(e.target.value) || 0})}
                  className={validateErrors.orderAmount ? 'error' : ''}
                />
                {validateErrors.orderAmount && <div className="error-message">{validateErrors.orderAmount}</div>}
              </div>

              <button className="btn btn-primary" onClick={handleValidateDiscount} style={{ width: '100%', marginTop: '1rem' }}>
                <CheckCircle size={18} /> Validate
              </button>

              {validationResult && (
                <div style={{ 
                  marginTop: '1.5rem',
                  padding: '1.5rem',
                  background: validationResult.valid ? '#d1fae5' : '#fee2e2',
                  borderRadius: '8px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '0.5rem',
                    marginBottom: '1rem',
                    fontSize: '1.1rem',
                    fontWeight: '600',
                    color: validationResult.valid ? '#059669' : '#dc2626'
                  }}>
                    {validationResult.valid ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                    {validationResult.valid ? 'Valid Discount!' : 'Invalid Discount'}
                  </div>
                  
                  {validationResult.valid && (
                    <>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Discount:</strong> {validationResult.discount.name}
                      </div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Original Amount:</strong> {formatCurrency(validationResult.originalAmount)}
                      </div>
                      <div style={{ marginBottom: '0.5rem' }}>
                        <strong>Discount Amount:</strong> {formatCurrency(validationResult.discountAmount)}
                      </div>
                      <hr style={{ margin: '1rem 0', border: 'none', borderTop: '2px solid #059669' }} />
                      <div style={{ fontSize: '1.2rem' }}>
                        <strong>Final Amount:</strong> 
                        <span style={{ marginLeft: '0.5rem', color: '#059669' }}>
                          {formatCurrency(validationResult.finalAmount)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => {
                setShowValidateModal(false);
                setValidationResult(null);
                setValidateForm({ code: '', orderAmount: 0 });
                setValidateErrors({});
              }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CALCULATE DISCOUNT MODAL */}
      {showCalculateModal && (
        <div className="modal-overlay" onClick={() => setShowCalculateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>Calculate Discount</h2>
              <button className="close-btn" onClick={() => setShowCalculateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select Discount *</label>
                <select 
                  value={calculateForm.discountId}
                  onChange={(e) => setCalculateForm({...calculateForm, discountId: e.target.value})}
                  className={calculateErrors.discountId ? 'error' : ''}
                >
                  <option value="">-- Select a discount --</option>
                  {discounts.filter(d => d.isActive).map(discount => (
                    <option key={discount.id} value={discount.id}>
                      {discount.code} - {discount.name}
                    </option>
                  ))}
                </select>
                {calculateErrors.discountId && <div className="error-message">{calculateErrors.discountId}</div>}
              </div>
              <div className="form-group">
                <label>Order Amount (XAF) *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter order amount..."
                  value={calculateForm.orderAmount}
                  onChange={(e) => setCalculateForm({...calculateForm, orderAmount: parseFloat(e.target.value) || 0})}
                  className={calculateErrors.orderAmount ? 'error' : ''}
                />
                {calculateErrors.orderAmount && <div className="error-message">{calculateErrors.orderAmount}</div>}
              </div>

              <button className="btn btn-primary" onClick={handleCalculateDiscount} style={{ width: '100%', marginTop: '1rem' }}>
                <BarChart3 size={18} /> Calculate
              </button>

              {calculationResult && (
                <div style={{ 
                  marginTop: '1.5rem',
                  padding: '1.5rem',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '2px solid #e2e8f0'
                }}>
                  <h3 style={{ marginBottom: '1rem' }}>Calculation Result</h3>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Discount:</strong> {calculationResult.discount.name}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Original Amount:</strong> {formatCurrency(calculationResult.originalAmount)}
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Discount Amount:</strong> 
                    <span style={{ color: '#dc2626', marginLeft: '0.5rem' }}>
                      -{formatCurrency(calculationResult.discountAmount)}
                    </span>
                  </div>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <strong>Savings:</strong> {calculationResult.savingsPercentage}%
                  </div>
                  <hr style={{ margin: '1rem 0', border: 'none', borderTop: '2px solid #e2e8f0' }} />
                  <div style={{ fontSize: '1.2rem' }}>
                    <strong>Final Amount:</strong> 
                    <span style={{ marginLeft: '0.5rem', color: '#059669', fontWeight: '700' }}>
                      {formatCurrency(calculationResult.finalAmount)}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => {
                setShowCalculateModal(false);
                setCalculationResult(null);
                setCalculateForm({ discountId: '', orderAmount: 0 });
                setCalculateErrors({});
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

export default DiscountManagement;