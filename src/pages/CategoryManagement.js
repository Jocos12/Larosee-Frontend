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
  Plus,
  X,
  Check,
  AlertCircle,
  FolderTree,
  Tag,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  List,
  Grid,
  Activity
} from 'lucide-react';

// API Service
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('authToken');

  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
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

  // Category endpoints
  getAllCategories: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories`);
    return response.json();
  },

  getActiveCategories: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/active`);
    return response.json();
  },

  getParentCategories: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/parents`);
    return response.json();
  },

  getSubcategories: async (parentId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/${parentId}/subcategories`);
    return response.json();
  },

  getCategorySummaries: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/summary`);
    return response.json();
  },

  getCategoryById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/${id}`);
    return response.json();
  },

  getCategoryBySlug: async (slug) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/slug/${slug}`);
    return response.json();
  },

  createCategory: async (data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  updateCategory: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  deleteCategory: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  toggleCategoryStatus: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories/${id}/toggle-status`, {
      method: 'PATCH'
    });
    return response.json();
  }
};

const CategoryManagement = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showSubcategoriesModal, setShowSubcategoriesModal] = useState(false);

  // Form states
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [parentCategories, setParentCategories] = useState([]);
  const [formErrors, setFormErrors] = useState({});

  // Form states - Display Order now can be empty string
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
    displayOrder: '', // Changed from 0 to empty string
    isActive: true,
    parentCategoryId: null
  });

  // Fetch all categories
  const fetchAllCategories = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching all categories...');

      const response = await apiService.getAllCategories();
      console.log('✅ Categories loaded:', response);
      setCategories(response);
      setFilteredCategories(response);
    } catch (error) {
      console.error('❌ Error fetching categories:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setCategories([]);
      setFilteredCategories([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch parent categories for dropdown
  const fetchParentCategories = async () => {
    try {
      const response = await apiService.getParentCategories();
      setParentCategories(response);
    } catch (error) {
      console.error('Error fetching parent categories:', error);
    }
  };

  useEffect(() => {
    fetchAllCategories();
    fetchParentCategories();
  }, [fetchAllCategories]);

  // Filter categories
  const filterCategories = useCallback(() => {
    let filtered = [...categories];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(cat =>
        cat.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.slug?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (filterStatus === 'active') {
      filtered = filtered.filter(cat => cat.isActive === true);
    } else if (filterStatus === 'inactive') {
      filtered = filtered.filter(cat => cat.isActive === false);
    }

    // Type filter
    if (filterType === 'parent') {
      filtered = filtered.filter(cat => !cat.parentCategoryId);
    } else if (filterType === 'child') {
      filtered = filtered.filter(cat => cat.parentCategoryId);
    }

    setFilteredCategories(filtered);
  }, [categories, searchTerm, filterStatus, filterType]);

  useEffect(() => {
    filterCategories();
  }, [filterCategories]);

  // Form validation
  const validateForm = () => {
    const errors = {};

    // Name validation
    if (!categoryForm.name.trim()) {
      errors.name = 'Category name is required';
    } else if (categoryForm.name.length > 100) {
      errors.name = 'Name must be less than 100 characters';
    }

    // Slug validation
    if (categoryForm.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(categoryForm.slug)) {
      errors.slug = 'Slug must contain only lowercase letters, numbers, and hyphens';
    }

    // Display Order validation
    if (categoryForm.displayOrder !== '') {
      const orderNum = parseInt(categoryForm.displayOrder);
      if (isNaN(orderNum)) {
        errors.displayOrder = 'Display Order must be a number';
      } else if (orderNum < 0) {
        errors.displayOrder = 'Display Order cannot be negative';
      } else if (orderNum > 9999) {
        errors.displayOrder = 'Display Order must be less than 10000';
      }
    }

    // Image URL validation
    if (categoryForm.imageUrl && !/^(https?:\/\/)/i.test(categoryForm.imageUrl)) {
      errors.imageUrl = 'Image URL must start with http:// or https://';
    }

    // Description validation
    if (categoryForm.description.length > 500) {
      errors.description = 'Description must be less than 500 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Create Category
  const handleOpenCreateModal = () => {
    setCategoryForm({
      name: '',
      slug: '',
      description: '',
      imageUrl: '',
      displayOrder: '', // Empty string instead of 0
      isActive: true,
      parentCategoryId: null
    });
    setFormErrors({});
    setShowCreateModal(true);
  };

  const handleCreateCategory = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      // Prepare data for API - convert empty displayOrder to 0
      const dataToSend = {
        ...categoryForm,
        displayOrder: categoryForm.displayOrder === '' ? 0 : parseInt(categoryForm.displayOrder)
      };

      const response = await apiService.createCategory(dataToSend);
      if (response) {
        alert('Category created successfully!');
        setShowCreateModal(false);
        fetchAllCategories();
        fetchParentCategories();
      }
    } catch (error) {
      console.error('Error creating category:', error);
      alert('Failed to create category: ' + error.message);
    }
  };

  // Edit Category
  const handleOpenEditModal = (category) => {
    setSelectedCategory(category);
    // Convert displayOrder to empty string if it's 0, otherwise keep the value
    const displayOrderValue = category.displayOrder === 0 ? '' : category.displayOrder.toString();
    
    setCategoryForm({
      name: category.name || '',
      slug: category.slug || '',
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      displayOrder: displayOrderValue,
      isActive: category.isActive !== undefined ? category.isActive : true,
      parentCategoryId: category.parentCategoryId || null
    });
    setFormErrors({});
    setShowEditModal(true);
  };

  const handleUpdateCategory = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      // Prepare data for API - convert empty displayOrder to 0
      const dataToSend = {
        ...categoryForm,
        displayOrder: categoryForm.displayOrder === '' ? 0 : parseInt(categoryForm.displayOrder)
      };

      const response = await apiService.updateCategory(selectedCategory.id, dataToSend);
      if (response) {
        alert('Category updated successfully!');
        setShowEditModal(false);
        fetchAllCategories();
        fetchParentCategories();
      }
    } catch (error) {
      console.error('Error updating category:', error);
      alert('Failed to update category: ' + error.message);
    }
  };

  // Delete Category
  const handleDeleteCategory = async (category) => {
    if (window.confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      try {
        const response = await apiService.deleteCategory(category.id);
        if (response) {
          alert('Category deleted successfully!');
          fetchAllCategories();
          fetchParentCategories();
        }
      } catch (error) {
        console.error('Error deleting category:', error);
        alert('Failed to delete category: ' + error.message);
      }
    }
  };

  // Toggle Category Status
  const handleToggleStatus = async (category) => {
    try {
      const response = await apiService.toggleCategoryStatus(category.id);
      if (response) {
        alert(`Category ${response.isActive ? 'activated' : 'deactivated'} successfully!`);
        fetchAllCategories();
      }
    } catch (error) {
      console.error('Error toggling category status:', error);
      alert('Failed to toggle category status: ' + error.message);
    }
  };

  // View Details
  const handleViewDetails = async (category) => {
    try {
      console.log('🔄 Loading category details:', category.id);
      const response = await apiService.getCategoryById(category.id);
      setSelectedCategory(response);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error loading category details:', error);
      alert('Failed to load category details: ' + error.message);
    }
  };

  // View Subcategories
  const handleViewSubcategories = async (category) => {
    try {
      console.log('🔄 Loading subcategories for:', category.id);
      const response = await apiService.getSubcategories(category.id);
      setSubcategories(response);
      setSelectedCategory(category);
      setShowSubcategoriesModal(true);
    } catch (error) {
      console.error('Error loading subcategories:', error);
      alert('Failed to load subcategories: ' + error.message);
    }
  };

  // Export CSV
  const handleExport = () => {
    const csvContent = convertToCSV(filteredCategories);
    downloadCSV(csvContent, `categories_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Name', 'Slug', 'Description', 'Display Order', 'Status', 'Parent Category', 'Created At', 'Updated At'];
    const rows = data.map(cat => [
      cat.id,
      cat.name || 'N/A',
      cat.slug || 'N/A',
      cat.description || 'N/A',
      cat.displayOrder || 0,
      cat.isActive ? 'Active' : 'Inactive',
      cat.parentCategoryName || 'None',
      new Date(cat.createdAt).toLocaleDateString(),
      new Date(cat.updatedAt).toLocaleDateString()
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

  // Utility Functions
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

  const calculateStats = () => {
    const total = filteredCategories.length;
    const active = filteredCategories.filter(c => c.isActive).length;
    const inactive = total - active;
    const parents = filteredCategories.filter(c => !c.parentCategoryId).length;
    const children = total - parents;

    return { total, active, inactive, parents, children };
  };

  const stats = calculateStats();

  // Handle input changes
  const handleInputChange = (field, value) => {
    setCategoryForm(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (formErrors[field]) {
      setFormErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  if (loading) {
    return (
      <div className="orders-management">
        <div className="loading-spinner">
          <div></div>
          Loading categories...
        </div>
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
          <button
            onClick={handleOpenCreateModal}
            className="btn btn-primary"
          >
            <Plus size={18} /> Add Category
          </button>
          <button
            onClick={handleExport}
            className="btn btn-outline"
          >
            <Download size={18} /> Export CSV
          </button>
          <button
            onClick={fetchAllCategories}
            className="btn btn-secondary"
          >
            <RefreshCw size={18} /> Refresh
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <FolderTree size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total Categories</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <Activity size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{stats.active}</h3>
            <p>Active</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <List size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{stats.parents}</h3>
            <p>Parent Categories</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <Grid size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{stats.children}</h3>
            <p>Subcategories</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="parent">Parent Only</option>
          <option value="child">Subcategories Only</option>
        </select>
        <button
          onClick={() => {
            setSearchTerm('');
            setFilterStatus('all');
            setFilterType('all');
          }}
          className="btn btn-outline"
        >
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Categories Table */}
      <div className="table-container">
        {filteredCategories.length === 0 ? (
          <div className="empty-state">
            <FolderTree size={48} />
            <h3>No categories found</h3>
            <p>Categories matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Slug</th>
                <th>Parent</th>
                <th>Order</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <strong className="order-number">#{category.id}</strong>
                  </td>
                  <td>
                    <div className="customer-info">
                      <div className="customer-name">{category.name}</div>
                      {category.description && (
                        <div className="customer-email">
                          {category.description.length > 50
                            ? `${category.description.substring(0, 50)}...`
                            : category.description}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>{category.slug || 'N/A'}</td>
                  <td>
                    {category.parentCategoryName ? (
                      <span className="status-badge payment-pending">
                        {category.parentCategoryName}
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>Parent</span>
                    )}
                  </td>
                  <td>
                    <span className="status-badge payment-completed">
                      {category.displayOrder}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(category)}
                      className={`status-badge ${category.isActive ? 'payment-completed' : 'payment-failed'}`}
                    >
                      {category.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      {category.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="date">{formatDate(category.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => handleViewDetails(category)}
                        className="btn-icon"
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      {!category.parentCategoryId && (
                        <button
                          onClick={() => handleViewSubcategories(category)}
                          className="btn-icon"
                          title="View Subcategories"
                        >
                          <FolderTree size={16} />
                        </button>
                      )}
                      <button
                        onClick={() => handleOpenEditModal(category)}
                        className="btn-icon"
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(category)}
                        className="btn-icon danger"
                        title="Delete"
                      >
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

      {/* CREATE CATEGORY MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Category</h2>
              <button onClick={() => setShowCreateModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  type="text"
                  placeholder="Enter category name"
                  value={categoryForm.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={formErrors.name ? 'error' : ''}
                />
                {formErrors.name && <div className="error-message">{formErrors.name}</div>}
              </div>

              <div className="form-group">
                <label>Slug</label>
                <input
                  type="text"
                  placeholder="category-slug (auto-generated if empty)"
                  value={categoryForm.slug}
                  onChange={(e) => handleInputChange('slug', e.target.value)}
                  className={formErrors.slug ? 'error' : ''}
                />
                {formErrors.slug && <div className="error-message">{formErrors.slug}</div>}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Enter category description"
                  value={categoryForm.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  className={formErrors.description ? 'error' : ''}
                />
                {formErrors.description && <div className="error-message">{formErrors.description}</div>}
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={categoryForm.imageUrl}
                  onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                  className={formErrors.imageUrl ? 'error' : ''}
                />
                {formErrors.imageUrl && <div className="error-message">{formErrors.imageUrl}</div>}
              </div>

              <div className="form-group">
                <label>Parent Category</label>
                <select
                  value={categoryForm.parentCategoryId || ''}
                  onChange={(e) => handleInputChange('parentCategoryId', e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">None (Parent Category)</option>
                  {parentCategories.map(parent => (
                    <option key={parent.id} value={parent.id}>
                      {parent.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Display Order</label>
                <input
                  type="text"
                  placeholder="Leave empty for default (0)"
                  value={categoryForm.displayOrder}
                  onChange={(e) => handleInputChange('displayOrder', e.target.value)}
                  className={formErrors.displayOrder ? 'error' : ''}
                />
                {formErrors.displayOrder && <div className="error-message">{formErrors.displayOrder}</div>}
                <small className="form-hint">Leave empty to use default value (0)</small>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={categoryForm.isActive}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateCategory}
                className="btn btn-success"
              >
                <Check size={18} /> Create Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY MODAL */}
      {showEditModal && selectedCategory && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Category - #{selectedCategory.id}</h2>
              <button onClick={() => setShowEditModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  type="text"
                  placeholder="Enter category name"
                  value={categoryForm.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={formErrors.name ? 'error' : ''}
                />
                {formErrors.name && <div className="error-message">{formErrors.name}</div>}
              </div>

              <div className="form-group">
                <label>Slug</label>
                <input
                  type="text"
                  placeholder="category-slug"
                  value={categoryForm.slug}
                  onChange={(e) => handleInputChange('slug', e.target.value)}
                  className={formErrors.slug ? 'error' : ''}
                />
                {formErrors.slug && <div className="error-message">{formErrors.slug}</div>}
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Enter category description"
                  value={categoryForm.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={4}
                  className={formErrors.description ? 'error' : ''}
                />
                {formErrors.description && <div className="error-message">{formErrors.description}</div>}
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  placeholder="https://example.com/image.jpg"
                  value={categoryForm.imageUrl}
                  onChange={(e) => handleInputChange('imageUrl', e.target.value)}
                  className={formErrors.imageUrl ? 'error' : ''}
                />
                {formErrors.imageUrl && <div className="error-message">{formErrors.imageUrl}</div>}
                {categoryForm.imageUrl && (
                  <div className="image-preview">
                    <img
                      src={categoryForm.imageUrl}
                      alt="Preview"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div class="image-error">Failed to load image</div>';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Parent Category</label>
                <select
                  value={categoryForm.parentCategoryId || ''}
                  onChange={(e) => handleInputChange('parentCategoryId', e.target.value ? parseInt(e.target.value) : null)}
                >
                  <option value="">None (Parent Category)</option>
                  {parentCategories
                    .filter(p => p.id !== selectedCategory.id)
                    .map(parent => (
                      <option key={parent.id} value={parent.id}>
                        {parent.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-group">
                <label>Display Order</label>
                <input
                  type="text"
                  placeholder="Leave empty for default (0)"
                  value={categoryForm.displayOrder}
                  onChange={(e) => handleInputChange('displayOrder', e.target.value)}
                  className={formErrors.displayOrder ? 'error' : ''}
                />
                {formErrors.displayOrder && <div className="error-message">{formErrors.displayOrder}</div>}
                <small className="form-hint">Leave empty to use default value (0)</small>
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={categoryForm.isActive}
                    onChange={(e) => handleInputChange('isActive', e.target.checked)}
                  />
                  <span>Active</span>
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowEditModal(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateCategory}
                className="btn btn-success"
              >
                <Check size={18} /> Update Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORY DETAILS MODAL */}
      {showDetailsModal && selectedCategory && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Category Details - #{selectedCategory.id}</h2>
              <button onClick={() => setShowDetailsModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {selectedCategory.imageUrl && (
                <div className="image-preview-large">
                  <img
                    src={selectedCategory.imageUrl}
                    alt={selectedCategory.name}
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.parentElement.innerHTML = '<div class="image-error">Image not available</div>';
                    }}
                  />
                </div>
              )}

              <div className="details-section">
                <h3>{selectedCategory.name}</h3>
                {selectedCategory.slug && (
                  <p><strong>Slug:</strong> {selectedCategory.slug}</p>
                )}
                {selectedCategory.description && (
                  <p><strong>Description:</strong> {selectedCategory.description}</p>
                )}
              </div>

              <div className="details-grid">
                <div className="details-section">
                  <h3>Status</h3>
                  <div className={`status-badge ${selectedCategory.isActive ? 'payment-completed' : 'payment-failed'}`}>
                    {selectedCategory.isActive ? <Activity size={16} /> : <AlertCircle size={16} />}
                    {selectedCategory.isActive ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <div className="details-section">
                  <h3>Display Order</h3>
                  <div className="amount">{selectedCategory.displayOrder}</div>
                </div>

                <div className="details-section">
                  <h3>Type</h3>
                  <div className="status-badge payment-pending">
                    {selectedCategory.parentCategoryId ? 'Subcategory' : 'Parent'}
                  </div>
                </div>
              </div>

              <div className="details-section">
                <p><strong>Parent Category:</strong> {selectedCategory.parentCategoryName || 'None'}</p>
                <p><strong>Created:</strong> {formatDate(selectedCategory.createdAt)}</p>
                <p><strong>Last Updated:</strong> {formatDate(selectedCategory.updatedAt)}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="btn btn-outline"
              >
                Close
              </button>
              <button
                onClick={() => {
                  setShowDetailsModal(false);
                  handleOpenEditModal(selectedCategory);
                }}
                className="btn btn-primary"
              >
                <Edit size={18} /> Edit Category
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUBCATEGORIES MODAL */}
      {showSubcategoriesModal && selectedCategory && (
        <div className="modal-overlay" onClick={() => setShowSubcategoriesModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Subcategories of "{selectedCategory.name}"</h2>
              <button onClick={() => setShowSubcategoriesModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {subcategories.length === 0 ? (
                <div className="empty-state">
                  <FolderTree size={48} />
                  <h3>No Subcategories</h3>
                  <p>This category doesn't have any subcategories yet</p>
                </div>
              ) : (
                <div className="subcategories-list">
                  {subcategories.map((sub) => (
                    <div key={sub.id} className="subcategory-item">
                      <div className="subcategory-info">
                        <div className="customer-name">{sub.name}</div>
                        {sub.description && (
                          <div className="customer-email">{sub.description}</div>
                        )}
                      </div>
                      <div className="subcategory-actions">
                        <span className={`status-badge ${sub.isActive ? 'payment-completed' : 'payment-failed'}`}>
                          {sub.isActive ? 'Active' : 'Inactive'}
                        </span>
                        <div className="action-buttons">
                          <button
                            onClick={() => {
                              setShowSubcategoriesModal(false);
                              handleViewDetails(sub);
                            }}
                            className="btn-icon"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => {
                              setShowSubcategoriesModal(false);
                              handleOpenEditModal(sub);
                            }}
                            className="btn-icon"
                            title="Edit"
                          >
                            <Edit size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button
                onClick={() => setShowSubcategoriesModal(false)}
                className="btn btn-success"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;