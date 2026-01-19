import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
  RefreshCw,
  Star,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Package,
  TrendingUp,
  BarChart3,
  Award,
  Shield,
  AlertCircle,
  Check,
  X,
  Plus,
  Activity
} from 'lucide-react';
import './ReviewManagement.css';

// API Service with authentication
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const getUserId = () => {
  const userId = localStorage.getItem('userId') || 
                 localStorage.getItem('user_id') ||
                 sessionStorage.getItem('userId') ||
                 sessionStorage.getItem('user_id');
  return userId;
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

  // Review endpoints
  createReview: async (reviewData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews`, {
      method: 'POST',
      body: JSON.stringify(reviewData)
    });
    return response.json();
  },
  
  getAllReviews: async (page = 0, size = 10, sortBy = 'createdAt', sortDir = 'DESC') => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`
    );
    return response.json();
  },
  
  getReviewById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/${id}`);
    return response.json();
  },
  
  getReviewsByProductId: async (productId, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/product/${productId}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getApprovedReviewsByProductId: async (productId, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/product/${productId}/approved?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getVerifiedPurchasesByProduct: async (productId, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/product/${productId}/verified?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getReviewsByUserId: async (userId, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/user/${userId}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getPendingReviews: async (page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/pending?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getVerifiedPurchaseReviews: async (page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/verified-purchases?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  getReviewsByRating: async (rating, page = 0, size = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/reviews/rating/${rating}?page=${page}&size=${size}`
    );
    return response.json();
  },
  
  updateReview: async (id, reviewData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/${id}`, {
      method: 'PUT',
      body: JSON.stringify(reviewData)
    });
    return response.json();
  },
  
  approveReview: async (id, approvalData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(approvalData)
    });
    return response.json();
  },
  
  deleteReview: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },
  
  getProductReviewStats: async (productId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/product/${productId}/statistics`);
    return response.json();
  },
  
  getUserReviewStats: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/user/${userId}/statistics`);
    return response.json();
  },
  
  getPendingReviewsCount: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/reviews/pending/count`);
    return response.json();
  },

  // NEW: Product endpoints for dropdown
  getAllProducts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products?size=1000&sortBy=name&sortDir=ASC`);
    return response.json();
  },

  // NEW: User endpoints for dropdown
  getAllUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
    return response.json();
  }
};

const ReviewManagement = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRating, setFilterRating] = useState('all');
  const [filterVerified, setFilterVerified] = useState('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showProductStatsModal, setShowProductStatsModal] = useState(false);
  const [showUserStatsModal, setShowUserStatsModal] = useState(false);
  
  const [selectedReview, setSelectedReview] = useState(null);
  const [productStats, setProductStats] = useState(null);
  const [userStats, setUserStats] = useState(null);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    productId: '',
    userId: '',
    rating: 5,
    title: '',
    comment: '',
    reviewerName: ''
  });

  const [editForm, setEditForm] = useState({
    rating: 5,
    title: '',
    comment: ''
  });

  const [approveForm, setApproveForm] = useState({
    isApproved: true,
    moderatorNotes: ''
  });

  // NEW: State for dropdown data
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const fetchReviews = useCallback(async (page = 0) => {
    try {
      setLoading(true);
      console.log('🔄 Fetching reviews...');
      
      const response = await apiService.getAllReviews(page, 10);
      
      console.log('✅ Reviews response:', response);
      
      if (response.success) {
        setReviews(response.data || []);
        setCurrentPage(response.currentPage || 0);
        setTotalPages(response.totalPages || 0);
        setTotalItems(response.totalItems || 0);
      } else {
        console.error('❌ Failed to fetch reviews:', response.message);
        setReviews([]);
      }

      // Fetch pending count
      try {
        const countResponse = await apiService.getPendingReviewsCount();
        if (countResponse.success) {
          setPendingCount(countResponse.count || 0);
        }
      } catch (error) {
        console.error('Error fetching pending count:', error);
      }
    } catch (error) {
      console.error('❌ Error fetching reviews:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // NEW: Fetch products for dropdown
  const fetchProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      console.log('🔄 Fetching products...');
      const response = await apiService.getAllProducts();
      
      if (response.success) {
        setProducts(response.data || []);
        console.log(`✅ Loaded ${response.data?.length || 0} products`);
      } else {
        console.error('❌ Failed to fetch products:', response.message);
        setProducts([]);
      }
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // NEW: Fetch users for dropdown
  const fetchUsers = useCallback(async () => {
    try {
      setLoadingUsers(true);
      console.log('🔄 Fetching users...');
      const response = await apiService.getAllUsers();
      
      if (Array.isArray(response)) {
        setUsers(response);
        console.log(`✅ Loaded ${response.length || 0} users`);
      } else {
        console.error('❌ Failed to fetch users:', response);
        setUsers([]);
      }
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews(0);
  }, [fetchReviews]);

  const handleOpenCreateModal = () => {
    const userId = getUserId();
    setCreateForm({
      productId: '',
      userId: userId || '',
      rating: 5,
      title: '',
      comment: '',
      reviewerName: ''
    });
    
    // Fetch dropdown data when opening modal
    fetchProducts();
    fetchUsers();
    
    setShowCreateModal(true);
  };

  const handleViewDetails = (review) => {
    setSelectedReview(review);
    setShowDetailsModal(true);
  };

  const handleEdit = (review) => {
    setSelectedReview(review);
    setEditForm({
      rating: review.rating || 5,
      title: review.title || '',
      comment: review.comment || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateReview = async () => {
    try {
      if (editForm.rating < 1 || editForm.rating > 5) {
        alert('Rating must be between 1 and 5');
        return;
      }

      const response = await apiService.updateReview(selectedReview.id, editForm);
      
      if (response.success) {
        alert('Review updated successfully!');
        setShowEditModal(false);
        fetchReviews(currentPage);
      } else {
        alert(response.message || 'Failed to update review');
      }
    } catch (error) {
      console.error('Error updating review:', error);
      alert('Failed to update review: ' + error.message);
    }
  };

  const handleCreateReview = async () => {
    try {
      if (!createForm.productId) {
        alert('Please select a product');
        return;
      }
      if (!createForm.userId) {
        alert('Please select a user');
        return;
      }
      if (createForm.rating < 1 || createForm.rating > 5) {
        alert('Rating must be between 1 and 5');
        return;
      }

      const reviewData = {
        productId: parseInt(createForm.productId),
        userId: parseInt(createForm.userId),
        rating: parseInt(createForm.rating),
        title: createForm.title?.trim() || null,
        comment: createForm.comment?.trim() || null,
        reviewerName: createForm.reviewerName?.trim() || null
      };

      console.log('📤 Creating review with data:', reviewData);

      const response = await apiService.createReview(reviewData);
      
      if (response.success) {
        alert('Review created successfully and pending approval!');
        setShowCreateModal(false);
        fetchReviews(currentPage);
      } else {
        alert(response.message || 'Failed to create review');
      }
    } catch (error) {
      console.error('Error creating review:', error);
      alert('Failed to create review: ' + error.message);
    }
  };

  const handleOpenApproveModal = (review, approve = true) => {
    setSelectedReview(review);
    setApproveForm({
      isApproved: approve,
      moderatorNotes: ''
    });
    setShowApproveModal(true);
  };

  const handleApproveReview = async () => {
    try {
      const response = await apiService.approveReview(selectedReview.id, approveForm);
      
      if (response.success) {
        alert(approveForm.isApproved ? 'Review approved successfully!' : 'Review rejected successfully!');
        setShowApproveModal(false);
        fetchReviews(currentPage);
      } else {
        alert(response.message || 'Failed to process review');
      }
    } catch (error) {
      console.error('Error approving review:', error);
      alert('Failed to process review: ' + error.message);
    }
  };

  const handleDelete = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review? This action cannot be undone.')) {
      try {
        const response = await apiService.deleteReview(reviewId);
        
        if (response.success) {
          alert('Review deleted successfully!');
          fetchReviews(currentPage);
        } else {
          alert(response.message || 'Failed to delete review');
        }
      } catch (error) {
        console.error('Error deleting review:', error);
        alert('Failed to delete review: ' + error.message);
      }
    }
  };

  const handleViewProductStats = async (productId) => {
    try {
      console.log('🔄 Fetching product review stats for:', productId);
      const response = await apiService.getProductReviewStats(productId);
      
      if (response.success) {
        console.log('✅ Product stats loaded:', response.data);
        setProductStats(response.data);
        setShowProductStatsModal(true);
      } else {
        alert('Failed to load product statistics');
      }
    } catch (error) {
      console.error('❌ Error fetching product stats:', error);
      alert('Failed to load product statistics: ' + error.message);
    }
  };

  const handleViewUserStats = async (userId) => {
    try {
      console.log('🔄 Fetching user review stats for:', userId);
      const response = await apiService.getUserReviewStats(userId);
      
      if (response.success) {
        console.log('✅ User stats loaded:', response.data);
        setUserStats(response.data);
        setShowUserStatsModal(true);
      } else {
        alert('Failed to load user statistics');
      }
    } catch (error) {
      console.error('❌ Error fetching user stats:', error);
      alert('Failed to load user statistics: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredReviews);
    downloadCSV(csvContent, `reviews_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Product ID', 'User', 'Rating', 'Title', 'Comment', 'Status', 'Verified', 'Created'];
    const rows = data.map(review => [
      review.id,
      review.productId || 'N/A',
      review.reviewerName || review.userName || 'Anonymous',
      review.rating,
      review.title || 'N/A',
      review.comment?.substring(0, 100) || 'N/A',
      review.isApproved ? 'Approved' : 'Pending',
      review.isVerifiedPurchase ? 'Yes' : 'No',
      new Date(review.createdAt).toLocaleDateString()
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

  const renderStars = (rating) => {
    return (
      <div style={{ display: 'flex', gap: '0.125rem' }}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            fill={star <= rating ? '#fbbf24' : 'none'}
            color={star <= rating ? '#fbbf24' : '#cbd5e1'}
          />
        ))}
      </div>
    );
  };

  const getStatusBadge = (review) => {
    if (!review.isApproved) {
      return (
        <div style={{ 
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.5rem',
          padding: '0.35rem 0.75rem',
          background: '#fff3e0',
          color: '#ff9800',
          borderRadius: '12px',
          fontSize: '0.85rem',
          fontWeight: '500'
        }}>
          <Clock size={16} />
          Pending
        </div>
      );
    }
    
    return (
      <div style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        background: '#d1fae5',
        color: '#059669',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500'
      }}>
        <CheckCircle size={16} />
        Approved
      </div>
    );
  };

  const filteredReviews = reviews.filter(review => {
    const matchesSearch = 
      review.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.reviewerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.userName?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      filterStatus === 'all' ||
      (filterStatus === 'pending' && !review.isApproved) ||
      (filterStatus === 'approved' && review.isApproved);
    
    const matchesRating = filterRating === 'all' || review.rating === parseInt(filterRating);
    
    const matchesVerified = 
      filterVerified === 'all' ||
      (filterVerified === 'verified' && review.isVerifiedPurchase) ||
      (filterVerified === 'unverified' && !review.isVerifiedPurchase);
    
    return matchesSearch && matchesStatus && matchesRating && matchesVerified;
  });

  const calculateStats = () => {
    const approved = filteredReviews.filter(r => r.isApproved).length;
    const pending = filteredReviews.filter(r => !r.isApproved).length;
    const verified = filteredReviews.filter(r => r.isVerifiedPurchase).length;
    const avgRating = filteredReviews.length > 0
      ? (filteredReviews.reduce((sum, r) => sum + r.rating, 0) / filteredReviews.length).toFixed(1)
      : 0;
    
    return { approved, pending, verified, avgRating };
  };

  const stats = calculateStats();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading reviews...</div>
      </div>
    );
  }

  return (
    <div className="review-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
        
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          {pendingCount > 0 && (
            <button 
              className="btn btn-outline" 
              onClick={() => setFilterStatus('pending')}
              style={{ position: 'relative' }}
            >
              <Clock size={18} /> Pending
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-8px',
                background: '#ff9800',
                color: 'white',
                borderRadius: '50%',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: '600'
              }}>
                {pendingCount}
              </span>
            </button>
          )}
          <button className="btn btn-secondary" onClick={() => fetchReviews(currentPage)}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add Review
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <MessageSquare size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredReviews.length}</h3>
            <p>Total Reviews</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#d1fae5' }}>
            <CheckCircle size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{stats.approved}</h3>
            <p>Approved</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <Clock size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>
            <Star size={24} color="#fbbf24" />
          </div>
          <div className="stat-content">
            <h3>{stats.avgRating}</h3>
            <p>Average Rating</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by title, comment, or reviewer..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
        </select>
        <select value={filterRating} onChange={(e) => setFilterRating(e.target.value)}>
          <option value="all">All Ratings</option>
          <option value="5">5 Stars</option>
          <option value="4">4 Stars</option>
          <option value="3">3 Stars</option>
          <option value="2">2 Stars</option>
          <option value="1">1 Star</option>
        </select>
        <select value={filterVerified} onChange={(e) => setFilterVerified(e.target.value)}>
          <option value="all">All Reviews</option>
          <option value="verified">Verified Purchase</option>
          <option value="unverified">Not Verified</option>
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterStatus('all');
          setFilterRating('all');
          setFilterVerified('all');
        }}>
          <Filter size={18} /> Reset
        </button>
      </div>

      {/* Reviews Table */}
      <div className="table-container">
        {filteredReviews.length === 0 ? (
          <div className="empty-state">
            <MessageSquare size={48} color="#cbd5e1" />
            <h3>No reviews found</h3>
            <p>Reviews matching your criteria will appear here</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Product</th>
                <th>Reviewer</th>
                <th>Rating</th>
                <th>Review</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.map((review) => (
                <tr key={review.id}>
                  <td>
                    <strong>#{review.id}</strong>
                  </td>
                  <td>
                    <div>
                      {review.productName && (
                        <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                          {review.productName}
                        </div>
                      )}
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        ID: {review.productId}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontWeight: '500' }}>
                          {review.reviewerName || review.userName || 'Anonymous'}
                        </div>
                        {review.isVerifiedPurchase && (
                          <div style={{ 
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.25rem',
                            fontSize: '0.75rem',
                            color: '#059669',
                            marginTop: '0.25rem'
                          }}>
                            <Shield size={12} />
                            Verified Purchase
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      {renderStars(review.rating)}
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {review.rating}/5
                      </span>
                    </div>
                  </td>
                  <td>
                    <div style={{ maxWidth: '300px' }}>
                      {review.title && (
                        <div style={{ fontWeight: '500', marginBottom: '0.25rem' }}>
                          {review.title}
                        </div>
                      )}
                      {review.comment && (
                        <div style={{ 
                          fontSize: '0.85rem',
                          color: '#64748b',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}>
                          {review.comment}
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(review)}
                  </td>
                  <td className="date">{formatDate(review.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-icon" onClick={() => handleViewDetails(review)} title="View Details">
                        <Eye size={16} />
                      </button>
                      <button className="btn-icon" onClick={() => handleEdit(review)} title="Edit">
                        <Edit size={16} />
                      </button>
                      {!review.isApproved && (
                        <>
                          <button 
                            className="btn-icon" 
                            onClick={() => handleOpenApproveModal(review, true)} 
                            title="Approve"
                            style={{ color: '#059669' }}
                          >
                            <ThumbsUp size={16} />
                          </button>
                          <button 
                            className="btn-icon" 
                            onClick={() => handleOpenApproveModal(review, false)} 
                            title="Reject"
                            style={{ color: '#dc2626' }}
                          >
                            <ThumbsDown size={16} />
                          </button>
                        </>
                      )}
                      <button 
                        className="btn-icon" 
                        onClick={() => handleViewProductStats(review.productId)} 
                        title="Product Stats"
                      >
                        <BarChart3 size={16} />
                      </button>
                      <button className="btn-icon danger" onClick={() => handleDelete(review.id)} title="Delete">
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

      {/* Pagination */}
      {totalPages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '1rem',
          marginTop: '2rem',
          padding: '1rem'
        }}>
          <button 
            className="btn btn-outline"
            onClick={() => fetchReviews(currentPage - 1)}
            disabled={currentPage === 0}
            style={{ opacity: currentPage === 0 ? 0.5 : 1 }}
          >
            Previous
          </button>
          <span style={{ color: '#64748b' }}>
            Page {currentPage + 1} of {totalPages} (Total: {totalItems})
          </span>
          <button 
            className="btn btn-outline"
            onClick={() => fetchReviews(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            style={{ opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}
          >
            Next
          </button>
        </div>
      )}

      {/* CREATE REVIEW MODAL - MODIFIED WITH DROPDOWNS */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Create Review</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* Product Selection Dropdown */}
              <div className="form-group">
                <label>Product *</label>
                {loadingProducts ? (
                  <div style={{ 
                    padding: '0.75rem', 
                    textAlign: 'center', 
                    color: '#64748b',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}>
                    Loading products...
                  </div>
                ) : (
                  <select
                    value={createForm.productId}
                    onChange={(e) => setCreateForm({...createForm, productId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    required
                  >
                    <option value="">-- Select a Product --</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        #{product.id} - {product.name} - ${product.price} ({product.status})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* User Selection Dropdown */}
              <div className="form-group">
                <label>User *</label>
                {loadingUsers ? (
                  <div style={{ 
                    padding: '0.75rem', 
                    textAlign: 'center', 
                    color: '#64748b',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}>
                    Loading users...
                  </div>
                ) : (
                  <select
                    value={createForm.userId}
                    onChange={(e) => setCreateForm({...createForm, userId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    required
                  >
                    <option value="">-- Select a User --</option>
                    {users.map((user) => (
                      <option key={user.id} value={user.id}>
                        #{user.id} - {user.email} ({user.firstName} {user.lastName})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="form-group">
                <label>Rating * (1-5)</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={32}
                      fill={star <= createForm.rating ? '#fbbf24' : 'none'}
                      color={star <= createForm.rating ? '#fbbf24' : '#cbd5e1'}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setCreateForm({...createForm, rating: star})}
                    />
                  ))}
                  <span style={{ marginLeft: '0.5rem', fontWeight: '500' }}>
                    {createForm.rating}/5
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label>Reviewer Name</label>
                <input
                  type="text"
                  placeholder="Optional reviewer name"
                  value={createForm.reviewerName}
                  onChange={(e) => setCreateForm({...createForm, reviewerName: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  placeholder="Review title"
                  maxLength="200"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  rows="5"
                  placeholder="Write your review..."
                  value={createForm.comment}
                  onChange={(e) => setCreateForm({...createForm, comment: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCreateReview}
                disabled={!createForm.productId || !createForm.userId}
              >
                <Check size={18} /> Create Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT REVIEW MODAL */}
      {showEditModal && selectedReview && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Edit Review - #{selectedReview.id}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Rating * (1-5)</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={32}
                      fill={star <= editForm.rating ? '#fbbf24' : 'none'}
                      color={star <= editForm.rating ? '#fbbf24' : '#cbd5e1'}
                      style={{ cursor: 'pointer' }}
                      onClick={() => setEditForm({...editForm, rating: star})}
                    />
                  ))}
                  <span style={{ marginLeft: '0.5rem', fontWeight: '500' }}>
                    {editForm.rating}/5
                  </span>
                </div>
              </div>

              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  placeholder="Review title"
                  maxLength="200"
                  value={editForm.title}
                  onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Comment</label>
                <textarea
                  rows="5"
                  placeholder="Write your review..."
                  value={editForm.comment}
                  onChange={(e) => setEditForm({...editForm, comment: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateReview}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedReview && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Review Details - #{selectedReview.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Star size={18} /> Rating & Status</h3>
                  <p><strong>Rating:</strong> <span style={{ marginLeft: '0.5rem' }}>{renderStars(selectedReview.rating)}</span> {selectedReview.rating}/5</p>
                  <p><strong>Status:</strong> {getStatusBadge(selectedReview)}</p>
                  {selectedReview.isVerifiedPurchase && (
                    <p style={{ 
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      color: '#059669'
                    }}>
                      <Shield size={18} />
                      <strong>Verified Purchase</strong>
                    </p>
                  )}
                </div>
                
                <div className="details-section">
                  <h3><User size={18} /> Reviewer Information</h3>
                  <p><strong>Name:</strong> {selectedReview.reviewerName || selectedReview.userName || 'Anonymous'}</p>
                  <p><strong>User ID:</strong> #{selectedReview.userId}</p>
                </div>

                <div className="details-section">
                  <h3><Package size={18} /> Product Information</h3>
                  {selectedReview.productName && (
                    <p><strong>Product:</strong> {selectedReview.productName}</p>
                  )}
                  <p><strong>Product ID:</strong> #{selectedReview.productId}</p>
                </div>

                <div className="details-section">
                  <h3><MessageSquare size={18} /> Review Content</h3>
                  {selectedReview.title && (
                    <p><strong>Title:</strong> {selectedReview.title}</p>
                  )}
                  {selectedReview.comment && (
                    <div style={{ 
                      marginTop: '0.5rem',
                      padding: '1rem',
                      background: '#f8fafc',
                      borderRadius: '8px',
                      lineHeight: '1.6'
                    }}>
                      {selectedReview.comment}
                    </div>
                  )}
                </div>

                <div className="details-section">
                  <h3><Clock size={18} /> Timestamps</h3>
                  <p><strong>Created:</strong> {formatDate(selectedReview.createdAt)}</p>
                  {selectedReview.updatedAt && (
                    <p><strong>Updated:</strong> {formatDate(selectedReview.updatedAt)}</p>
                  )}
                  {selectedReview.approvedAt && (
                    <p><strong>Approved:</strong> {formatDate(selectedReview.approvedAt)}</p>
                  )}
                  {selectedReview.approvedByUserId && (
                    <p><strong>Approved By:</strong> User #{selectedReview.approvedByUserId}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              {!selectedReview.isApproved && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    setShowDetailsModal(false);
                    handleOpenApproveModal(selectedReview, true);
                  }}
                  style={{ background: '#059669' }}
                >
                  <ThumbsUp size={18} /> Approve
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* APPROVE/REJECT MODAL */}
      {showApproveModal && selectedReview && (
        <div className="modal-overlay" onClick={() => setShowApproveModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>{approveForm.isApproved ? 'Approve Review' : 'Reject Review'}</h2>
              <button className="close-btn" onClick={() => setShowApproveModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem',
                background: approveForm.isApproved ? '#d1fae5' : '#fee2e2',
                borderRadius: '8px',
                marginBottom: '1.5rem'
              }}>
                <p style={{ margin: 0, fontWeight: '500' }}>
                  {approveForm.isApproved ? 'Approving' : 'Rejecting'} review #{selectedReview.id}
                </p>
                <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {renderStars(selectedReview.rating)}
                  <span style={{ fontSize: '0.9rem' }}>by {selectedReview.reviewerName || 'Anonymous'}</span>
                </div>
              </div>

              <div className="form-group">
                <label>Moderator Notes</label>
                <textarea
                  rows="3"
                  placeholder="Optional notes..."
                  value={approveForm.moderatorNotes}
                  onChange={(e) => setApproveForm({...approveForm, moderatorNotes: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowApproveModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleApproveReview}
                style={{ background: approveForm.isApproved ? '#059669' : '#dc2626' }}
              >
                {approveForm.isApproved ? <ThumbsUp size={18} /> : <ThumbsDown size={18} />}
                {approveForm.isApproved ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT STATS MODAL */}
      {showProductStatsModal && productStats && (
        <div className="modal-overlay" onClick={() => setShowProductStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Product Review Statistics</h2>
              <button className="close-btn" onClick={() => setShowProductStatsModal(false)}>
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
                <h3 style={{ marginBottom: '0.5rem' }}>{productStats.productName || 'Product'}</h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Product ID: {productStats.productId}
                </div>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: '1.5rem' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fef3c7' }}>
                    <Star size={24} color="#fbbf24" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.averageRating || 0}</h3>
                    <p>Average Rating</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <MessageSquare size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{productStats.totalReviews || 0}</h3>
                    <p>Total Reviews</p>
                  </div>
                </div>
              </div>

              {productStats.ratingDistribution && (
                <div>
                  <h3 style={{ marginBottom: '1rem' }}>Rating Distribution</h3>
                  {[5, 4, 3, 2, 1].map(rating => (
                    <div key={rating} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '1rem',
                      marginBottom: '0.75rem'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', width: '80px' }}>
                        <span style={{ fontWeight: '500' }}>{rating}</span>
                        <Star size={16} fill="#fbbf24" color="#fbbf24" />
                      </div>
                      <div style={{ 
                        flex: 1,
                        height: '8px',
                        background: '#e2e8f0',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{ 
                          width: `${((productStats.ratingDistribution[`star${rating}`] || 0) / (productStats.totalReviews || 1)) * 100}%`,
                          height: '100%',
                          background: '#fbbf24',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                      <span style={{ width: '50px', textAlign: 'right', color: '#64748b' }}>
                        {productStats.ratingDistribution[`star${rating}`] || 0}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowProductStatsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* USER STATS MODAL */}
      {showUserStatsModal && userStats && (
        <div className="modal-overlay" onClick={() => setShowUserStatsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>User Review Statistics</h2>
              <button className="close-btn" onClick={() => setShowUserStatsModal(false)}>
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
                <h3 style={{ marginBottom: '0.5rem' }}>{userStats.userName || 'User'}</h3>
                <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  User ID: {userStats.userId}
                </div>
              </div>

              <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e3f2fd' }}>
                    <MessageSquare size={24} color="#2196f3" />
                  </div>
                  <div className="stat-content">
                    <h3>{userStats.totalReviews || 0}</h3>
                    <p>Total Reviews</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#fef3c7' }}>
                    <Star size={24} color="#fbbf24" />
                  </div>
                  <div className="stat-content">
                    <h3>{userStats.averageRating || 0}</h3>
                    <p>Average Rating Given</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#d1fae5' }}>
                    <CheckCircle size={24} color="#059669" />
                  </div>
                  <div className="stat-content">
                    <h3>{userStats.approvedReviews || 0}</h3>
                    <p>Approved Reviews</p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-icon" style={{ background: '#e0f2fe' }}>
                    <Shield size={24} color="#0369a1" />
                  </div>
                  <div className="stat-content">
                    <h3>{userStats.verifiedPurchases || 0}</h3>
                    <p>Verified Purchases</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowUserStatsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReviewManagement;