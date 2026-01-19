// 📍 REMPLACEZ LES IMPORTS (lignes 1-35) PAR :

import React, { useState, useEffect, useCallback } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import {
  Heart,
  HeartOff,
  ShoppingCart,
  Eye,
  Trash2,
  Search,
  Filter,
  Grid,
  List,
  X,
  Package,
  DollarSign,
  Star,
  TrendingUp,
  Clock,
  AlertCircle,
  CheckCircle,
  ShoppingBag,
  RefreshCw,
  Bell
} from 'lucide-react';

// API Service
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

const customerWishlistAPI = {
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

    const response = await fetch(url, { ...options, headers });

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

  // Wishlist endpoints
  getWishlist: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');
    
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/user/${user.id}`);
    return response.json();
  },

  addToWishlist: async (productId) => {
    const user = getCurrentUser();
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId
      })
    });
    return response.json();
  },

  removeFromWishlist: async (wishlistItemId) => {
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/remove/${wishlistItemId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  clearWishlist: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');
    
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/clear/${user.id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  // Cart endpoints
  addToCart: async (productId, quantity) => {
    const user = getCurrentUser();
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/cart/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId,
        quantity: quantity || 1
      })
    });
    return response.json();
  },

  getProductById: async (id) => {
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },

  // Search products
  searchProducts: async (keyword) => {
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/products/search?keyword=${keyword}`);
    return response.json();
  },

  // Categories
  getAllCategories: async () => {
    const response = await customerWishlistAPI.fetchWithAuth(`${API_BASE_URL}/categories`);
    return response.json();
  }
};

const CustomerWishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const [filteredWishlist, setFilteredWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // ✅ AJOUTEZ CETTE LIGNE
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  



  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [viewMode, setViewMode] = useState('grid');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  
  // Stats
  const [wishlistStats, setWishlistStats] = useState({
    totalItems: 0,
    totalValue: 0,
    averagePrice: 0,
    oldestItem: null,
    newestItem: null
  });

  // Modals
  const [showClearModal, setShowClearModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [categories, setCategories] = useState([]);

  // Fetch current user
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
  }, []);

  // Fetch wishlist data
  const fetchWishlistData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('💖 Fetching wishlist data...');
      
      const [wishlistResponse, categoriesResponse] = await Promise.all([
        customerWishlistAPI.getWishlist(),
        customerWishlistAPI.getAllCategories()
      ]);

      console.log('📦 Wishlist Response:', wishlistResponse);
      
      if (wishlistResponse.success) {
        const wishlistData = wishlistResponse.data || [];
        setWishlist(wishlistData);
        setFilteredWishlist(wishlistData);
        calculateWishlistStats(wishlistData);
      } else {
        console.warn('⚠️ Wishlist response not successful:', wishlistResponse);
        setWishlist([]);
        setFilteredWishlist([]);
      }

      if (categoriesResponse.success) {
        setCategories(categoriesResponse.data || []);
      }
    } catch (error) {
      console.error('❌ Error fetching wishlist data:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
        window.location.href = '/login';
      }
      setWishlist([]);
      setFilteredWishlist([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);







  // Check if product is already in wishlist
  const isInWishlist = useCallback((productId) => {
    return wishlist.some(item => 
      item.productId === productId || item.product?.id === productId
    );
  }, [wishlist]);

  // Handle add to wishlist (for recommended products)
  const handleAddToWishlist = async (product) => {
    if (isInWishlist(product.id)) {
      alert('This product is already in your wishlist!');
      return;
    }

    try {
      const response = await customerWishlistAPI.addToWishlist(product.id);
      if (response.success) {
        alert('Product added to wishlist!');
        fetchWishlistData();
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      alert('Failed to add product: ' + error.message);
    }
  };


// Fetch recommended products (products not in wishlist)
const fetchRecommendedProducts = useCallback(async () => {
  try {
    console.log('🔍 Fetching recommended products...');
    
    // Get all available products
    const response = await customerWishlistAPI.fetchWithAuth(
      `${API_BASE_URL}/products/available?page=0&size=20`
    );

    console.log('📦 Products Response:', response);

    if (response.ok) {
      const data = await response.json();
      
      if (data.success) {
        const allProducts = data.data?.content || data.data || [];
        
        // Filter out products already in wishlist
        const wishlistProductIds = wishlist.map(item => 
          item.productId || item.product?.id
        );
        
        const notInWishlist = allProducts.filter(product => 
          !wishlistProductIds.includes(product.id)
        );
        
        // Take only first 4 products for recommendations
        const recommended = notInWishlist.slice(0, 4);
        
        console.log('✅ Recommended products:', recommended);
        setRecommendedProducts(recommended);
      }
    }
  } catch (error) {
    console.error('❌ Error fetching recommended products:', error);
    setRecommendedProducts([]);
  }
}, [wishlist]);



useEffect(() => {
  if (currentUser) {
    fetchWishlistData();
  }
}, [currentUser, fetchWishlistData]);

// ✅ AJOUTEZ CE NOUVEAU useEffect
useEffect(() => {
  if (wishlist.length > 0) {
    fetchRecommendedProducts();
  }
}, [wishlist, fetchRecommendedProducts]);

  // Calculate wishlist statistics
  const calculateWishlistStats = (items) => {
    if (!items || items.length === 0) {
      setWishlistStats({
        totalItems: 0,
        totalValue: 0,
        averagePrice: 0,
        oldestItem: null,
        newestItem: null
      });
      return;
    }

    const totalValue = items.reduce((sum, item) => {
      return sum + (item.product?.price || 0);
    }, 0);

    const sortedByDate = [...items].sort((a, b) => 
      new Date(a.createdAt) - new Date(b.createdAt)
    );

    setWishlistStats({
      totalItems: items.length,
      totalValue,
      averagePrice: totalValue / items.length,
      oldestItem: sortedByDate[0],
      newestItem: sortedByDate[sortedByDate.length - 1]
    });
  };

  // Filter wishlist
  const filterWishlist = useCallback(() => {
    let filtered = [...wishlist];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.product?.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.product?.sku?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => 
        item.product?.categoryId?.toString() === selectedCategory
      );
    }

    // Price range filter
    filtered = filtered.filter(item => {
      const price = item.product?.price || 0;
      return price >= priceRange.min && price <= priceRange.max;
    });

    // Sort filter
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return (a.product?.price || 0) - (b.product?.price || 0);
        case 'price-high':
          return (b.product?.price || 0) - (a.product?.price || 0);
        case 'name':
          return (a.product?.name || '').localeCompare(b.product?.name || '');
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        default:
          return 0;
      }
    });

    setFilteredWishlist(filtered);
  }, [wishlist, searchTerm, selectedCategory, sortBy, priceRange]);

  useEffect(() => {
    filterWishlist();
  }, [filterWishlist]);

  // Handle remove from wishlist
  const handleRemoveFromWishlist = async (wishlistItemId) => {
    if (window.confirm('Are you sure you want to remove this item from your wishlist?')) {
      try {
        const response = await customerWishlistAPI.removeFromWishlist(wishlistItemId);
        if (response.success) {
          fetchWishlistData();
          alert('Item removed from wishlist!');
        }
      } catch (error) {
        console.error('Error removing from wishlist:', error);
        alert('Failed to remove item: ' + error.message);
      }
    }
  };








  
// Handle move all to cart - SEQUENTIAL TO AVOID DEADLOCKS
const handleMoveAllToCart = async () => {
  if (wishlist.length === 0) {
    alert('Your wishlist is empty!');
    return;
  }

  if (window.confirm(`Add all ${wishlist.length} items from your wishlist to cart?`)) {
    try {
      let successCount = 0;
      let failCount = 0;

      // Add items ONE BY ONE to avoid deadlock
      for (const item of wishlist) {
        try {
          await customerWishlistAPI.addToCart(item.productId, 1);
          successCount++;
          
          // Small delay between requests
          await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
          console.error(`Failed to add ${item.product?.name}:`, error);
          failCount++;
        }
      }

      if (successCount > 0) {
        alert(`Successfully added ${successCount} items to cart!${failCount > 0 ? ` (${failCount} failed)` : ''}`);
        
        // Clear wishlist after moving to cart
        if (failCount === 0) {
          await customerWishlistAPI.clearWishlist();
        }
        fetchWishlistData();
      } else {
        alert('Failed to add items to cart. Please try again.');
      }
    } catch (error) {
      console.error('Error moving to cart:', error);
      alert('Failed to add items to cart: ' + error.message);
    }
  }
};

  // Handle move to cart
  const handleMoveToCart = async (productId) => {
    try {
      const response = await customerWishlistAPI.addToCart(productId, 1);
      if (response.success) {
        alert('Item added to cart!');
        
        // Optionally remove from wishlist after adding to cart
        const wishlistItem = wishlist.find(item => item.productId === productId);
        if (wishlistItem) {
          await customerWishlistAPI.removeFromWishlist(wishlistItem.id);
          fetchWishlistData();
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart: ' + error.message);
    }
  };

  // Handle clear wishlist
  const handleClearWishlist = async () => {
    try {
      const response = await customerWishlistAPI.clearWishlist();
      if (response.success) {
        setWishlist([]);
        setFilteredWishlist([]);
        setWishlistStats({
          totalItems: 0,
          totalValue: 0,
          averagePrice: 0,
          oldestItem: null,
          newestItem: null
        });
        setShowClearModal(false);
        alert('Wishlist cleared successfully!');
      }
    } catch (error) {
      console.error('Error clearing wishlist:', error);
      alert('Failed to clear wishlist: ' + error.message);
    }
  };

  // Handle view product details
  const handleViewProduct = async (productId) => {
    try {
      const response = await customerWishlistAPI.getProductById(productId);
      if (response.success) {
        setSelectedProduct(response.data);
        setShowProductModal(true);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

  // Calculate time ago
  const timeAgo = (dateString) => {
    if (!dateString) return 'N/A';
    
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;
    
    return formatDate(dateString);
  };

  // Render stars for rating
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} size={16} color="#fbbf24" fill="#fbbf24" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<Star key={i} size={16} color="#fbbf24" fill="#fbbf24" />);
      } else {
        stars.push(<Star key={i} size={16} color="#d1d5db" />);
      }
    }
    return stars;
  };

  // Get category name
  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Uncategorized';
  };

  // Loading state
  if (loading) {
    return (
      <CustomerLayout activePage="wishlist">
        <div className="loading-screen">
          <div className="heart-spinner"></div>
          <p style={{ fontSize: '1.25rem', color: '#007EA7', marginTop: '1rem' }}>
            Loading your wishlist...
          </p>
        </div>
      </CustomerLayout>
    );
  }

  // Empty wishlist state
  if (wishlist.length === 0) {
    return (
      <CustomerLayout activePage="wishlist">
        <div className="empty-wishlist-container">
          <div className="empty-wishlist-content">
            {/* Animated Heart Icon */}
            <div className="empty-wishlist-icon">
              <Heart size={100} color="#fecaca" strokeWidth={1.5} />
              <HeartOff size={40} color="#dc2626" className="heart-off-overlay" />
            </div>

            {/* Title */}
            <h1 className="empty-wishlist-title">Your wishlist is empty</h1>

            {/* Message */}
            <p className="empty-wishlist-message">
              Looks like you haven't added any products to your wishlist yet.
              <br />
              Save your favorite water products to purchase later!
            </p>

            {/* Action Buttons */}
            <div className="empty-wishlist-actions">
              <button
                className="btn btn-primary"
                onClick={() => window.location.href = '/customer/products'}
              >
                <ShoppingBag size={20} />
                Browse Products
              </button>
              <button
                className="btn btn-outline"
                onClick={() => window.location.href = '/customer/cart'}
              >
                <ShoppingCart size={20} />
                View Cart
              </button>
            </div>

            {/* Features */}
            <div className="empty-wishlist-features">
              <div className="feature-card">
                <div className="feature-icon">
                  <Heart size={28} />
                </div>
                <h3>Save for Later</h3>
                <p>Keep track of products you love</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">
                  <Bell size={28} />
                </div>
                <h3>Price Alerts</h3>
                <p>Get notified when prices drop</p>
              </div>

              <div className="feature-card">
                <div className="feature-icon">
                  <Clock size={28} />
                </div>
                <h3>Quick Purchase</h3>
                <p>Buy saved items with one click</p>
              </div>
            </div>
          </div>
        </div>

        {/* CSS Styles */}
        <style>{`
          /* ============= EMPTY WISHLIST STYLES ============= */
          .empty-wishlist-container {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: calc(100vh - 200px);
            padding: 3rem 2rem;
            background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
            border-radius: 20px;
            margin: 2rem 0;
          }

          .empty-wishlist-content {
            text-align: center;
            max-width: 600px;
            background: white;
            padding: 4rem 3rem;
            border-radius: 24px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.08);
            animation: fadeInUp 0.6s ease-out;
            position: relative;
            overflow: visible;
          }

          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translateY(30px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          .empty-wishlist-icon {
            margin-bottom: 2rem;
            display: flex;
            justify-content: center;
            align-items: center;
            animation: floatHeart 3s ease-in-out infinite;
            position: relative;
          }

          @keyframes floatHeart {
            0%, 100% {
              transform: translateY(0px) scale(1);
            }
            50% {
              transform: translateY(-20px) scale(1.1);
            }
          }

          .heart-off-overlay {
            position: absolute;
            opacity: 0.8;
            animation: pulseHeart 2s ease-in-out infinite;
          }

          @keyframes pulseHeart {
            0%, 100% {
              transform: scale(1);
              opacity: 0.8;
            }
            50% {
              transform: scale(1.2);
              opacity: 1;
            }
          }

          .empty-wishlist-title {
            font-size: 2.5rem;
            font-weight: 800;
            color: #1e293b;
            margin-bottom: 1rem;
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
          }

          .empty-wishlist-message {
            color: #64748b;
            font-size: 1.15rem;
            margin-bottom: 3rem;
            line-height: 1.8;
            font-weight: 400;
          }

          .empty-wishlist-actions {
            display: flex;
            gap: 1.25rem;
            justify-content: center;
            flex-wrap: wrap;
            margin-bottom: 3rem;
          }

          .empty-wishlist-actions .btn {
            padding: 1rem 2.5rem;
            border: none;
            border-radius: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
            font-size: 1.05rem;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 0.75rem;
            text-decoration: none;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          }

          .empty-wishlist-actions .btn-primary {
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            color: white;
            border: none;
          }

          .empty-wishlist-actions .btn-primary:hover {
            transform: translateY(-3px);
            box-shadow: 0 8px 24px rgba(220, 38, 38, 0.4);
          }

          .empty-wishlist-actions .btn-outline {
            background: white;
            color: #dc2626;
            border: 2px solid #dc2626;
          }

          .empty-wishlist-actions .btn-outline:hover {
            background: #dc2626;
            color: white;
            transform: translateY(-3px);
            box-shadow: 0 8px 24px rgba(220, 38, 38, 0.3);
          }

          /* Features Section */
          .empty-wishlist-features {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 2rem;
            margin-top: 3rem;
            padding-top: 3rem;
            border-top: 2px solid #fee2e2;
          }

          .feature-card {
            text-align: center;
            padding: 1.5rem;
            background: #fef2f2;
            border-radius: 16px;
            transition: all 0.3s ease;
          }

          .feature-card:hover {
            transform: translateY(-5px);
            background: white;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          }

          .feature-icon {
            width: 60px;
            height: 60px;
            margin: 0 auto 1rem;
            background: linear-gradient(135deg, #dc2626, #b91c1c);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
          }

          .feature-card h3 {
            font-size: 1.1rem;
            color: #1e293b;
            margin-bottom: 0.5rem;
            font-weight: 600;
          }

          .feature-card p {
            color: #64748b;
            font-size: 0.95rem;
            line-height: 1.6;
            margin: 0;
          }

          /* Responsive Design */
          @media (max-width: 768px) {
            .empty-wishlist-container {
              padding: 2rem 1rem;
            }

            .empty-wishlist-content {
              padding: 3rem 2rem;
            }

            .empty-wishlist-title {
              font-size: 2rem;
            }

            .empty-wishlist-message {
              font-size: 1rem;
            }

            .empty-wishlist-actions {
              flex-direction: column;
              width: 100%;
            }

            .empty-wishlist-actions .btn {
              width: 100%;
            }

            .empty-wishlist-features {
              grid-template-columns: 1fr;
              gap: 1.5rem;
            }
          }

          @media (max-width: 480px) {
            .empty-wishlist-content {
              padding: 2rem 1.5rem;
            }

            .empty-wishlist-title {
              font-size: 1.75rem;
            }

            .empty-wishlist-icon svg:first-child {
              width: 70px;
              height: 70px;
            }

            .empty-wishlist-actions .btn {
              padding: 0.875rem 1.5rem;
              font-size: 0.95rem;
            }

            .feature-icon {
              width: 50px;
              height: 50px;
            }

            .feature-icon svg {
              width: 24px;
              height: 24px;
            }
          }
        `}</style>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout activePage="wishlist">
      {/* Header Section */}
      <div className="wishlist-header">
        <div className="header-content">
          <div className="title-section">
   <h1 className="wishlist-title">
  <Heart size={28} />
  Your Favorites Collection
</h1>
<p className="wishlist-subtitle">
  Curate your perfect selection of premium water products
</p>
</div>
          
          <div className="header-stats">
            <div className="stat-item">
              <Heart size={18} />
              <span>{wishlistStats.totalItems} items</span>
            </div>
            <div className="stat-item">
              <DollarSign size={18} />
              <span>{formatCurrency(wishlistStats.totalValue)}</span>
            </div>
            <button
              className="btn-refresh"
              onClick={() => {
                setRefreshing(true);
                fetchWishlistData();
              }}
              disabled={refreshing}
            >
              <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
              Refresh
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="wishlist-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${Math.min(100, wishlistStats.totalItems * 10)}%` }}
            ></div>
          </div>
          <div className="progress-labels">
            <span>Start</span>
            <span>{wishlistStats.totalItems} items</span>
            <span>Goal: 10 items</span>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef2f2' }}>
            <Heart size={24} color="#dc2626" />
          </div>
          <div className="stat-content">
            <h3>{wishlistStats.totalItems}</h3>
            <p>Total Items</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0f9ff' }}>
            <DollarSign size={24} color="#0369a1" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(wishlistStats.totalValue)}</h3>
            <p>Total Value</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f0fdf4' }}>
            <TrendingUp size={24} color="#059669" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(wishlistStats.averagePrice)}</h3>
            <p>Average Price</p>
          </div>
        </div>
        
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>
            <Clock size={24} color="#d97706" />
          </div>
          <div className="stat-content">
            <h3>{timeAgo(wishlistStats.oldestItem?.createdAt)}</h3>
            <p>Oldest Item</p>
          </div>
        </div>
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search in wishlist..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              className="clear-search"
              onClick={() => setSearchTerm('')}
            >
              <X size={16} />
            </button>
          )}
        </div>
        
        <select 
          value={selectedCategory} 
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
        
        <div className="view-toggle">
          <button
            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <Grid size={18} />
          </button>
          <button
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={18} />
          </button>
        </div>
        
        <div className="filter-actions">
          <button
            className="btn btn-outline"
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('all');
              setSortBy('newest');
              setPriceRange({ min: 0, max: 100000 });
            }}
          >
            <Filter size={18} /> Reset
          </button>
          
          <button
            className="btn btn-primary"
            onClick={handleMoveAllToCart}
          >
            <ShoppingCart size={18} /> Move All to Cart
          </button>
          
          <button
            className="btn btn-danger"
            onClick={() => setShowClearModal(true)}
          >
            <Trash2 size={18} /> Clear All
          </button>
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="price-filter-section">
        <div className="price-filter-header">
          <DollarSign size={20} />
          <strong>Price Range</strong>
          <span className="price-range-value">
            {formatCurrency(priceRange.min)} - {formatCurrency(priceRange.max)}
          </span>
        </div>
        <div className="price-slider-container">
          <input
            type="range"
            min="0"
            max="100000"
            step="1000"
            value={priceRange.max}
            onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) }))}
            className="price-slider"
          />
          <div className="price-labels">
            <span>0 FCFA</span>
            <span>50,000 FCFA</span>
            <span>100,000 FCFA</span>
          </div>
        </div>
      </div>

      {/* Wishlist Items */}
      <div className="wishlist-main-container">
        <div className="wishlist-items-section">
          <div className="section-header">
            <h2>
              My Saved Items 
              <span className="items-count">({filteredWishlist.length})</span>
            </h2>
            <div className="section-actions">
              <button
                className="btn btn-outline btn-sm"
                onClick={handleMoveAllToCart}
              >
                <ShoppingCart size={16} /> Move All to Cart
              </button>
            </div>
          </div>

          {filteredWishlist.length === 0 ? (
            <div className="no-results">
              <Search size={48} color="#cbd5e1" />
              <h3>No items found</h3>
              <p>Try adjusting your search or filters</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="wishlist-grid">
              {filteredWishlist.map((item) => (
                <div key={item.id} className="wishlist-card">
                  {/* Card Header */}
                  <div className="card-header">
                    <div className="added-date">
                      <Clock size={14} />
                      {timeAgo(item.createdAt)}
                    </div>
                    <button
                      className="remove-btn"
                      onClick={() => handleRemoveFromWishlist(item.id)}
                    >
                      <Heart size={18} color="#dc2626" fill="#dc2626" />
                    </button>
                  </div>

                  {/* Product Image */}
                  <div 
                    className="product-image"
                    onClick={() => handleViewProduct(item.productId)}
                  >
                    {item.product?.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                      />
                    ) : (
                      <div className="image-placeholder">
                        <Package size={40} color="#94a3b8" />
                      </div>
                    )}
                    <div className="image-overlay">
                      <Eye size={24} color="white" />
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className="product-info">
                    <div className="product-category">
                      {getCategoryName(item.product?.categoryId)}
                    </div>
                    
                    <h3 
                      className="product-name"
                      onClick={() => handleViewProduct(item.productId)}
                    >
                      {item.product?.name || 'Unnamed Product'}
                    </h3>
                    
                    <div className="product-rating">
                      {renderStars(item.product?.averageRating || 0)}
                      <span className="rating-count">
                        ({item.product?.totalReviews || 0})
                      </span>
                    </div>
                    
                    <p className="product-description">
                      {item.product?.description?.substring(0, 80) || 'No description available'}...
                    </p>
                    
                    <div className="product-meta">
                      <span className="meta-item">
                        <Package size={14} />
                        SKU: {item.product?.sku || 'N/A'}
                      </span>
                      <span className="meta-item">
                        <TrendingUp size={14} />
                        Stock: {item.product?.stock || 0}
                      </span>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="card-footer">
                    <div className="price-section">
                      <div className="current-price">
                        {formatCurrency(item.product?.price || 0)}
                      </div>
                      {item.product?.originalPrice && (
                        <div className="original-price">
                          {formatCurrency(item.product.originalPrice)}
                        </div>
                      )}
                    </div>
                    
                    <div className="action-buttons">
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => handleMoveToCart(item.productId)}
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => handleViewProduct(item.productId)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="wishlist-list">
              {filteredWishlist.map((item) => (
                <div key={item.id} className="wishlist-list-item">
                  <div className="list-item-image">
                    {item.product?.imageUrl ? (
                      <img
                        src={item.product.imageUrl}
                        alt={item.product.name}
                        onClick={() => handleViewProduct(item.productId)}
                      />
                    ) : (
                      <div 
                        className="image-placeholder"
                        onClick={() => handleViewProduct(item.productId)}
                      >
                        <Package size={40} color="#94a3b8" />
                      </div>
                    )}
                  </div>
                  
                  <div className="list-item-content">
                    <div className="content-header">
                      <div>
                        <div className="item-category">
                          {getCategoryName(item.product?.categoryId)}
                        </div>
                        <h3 
                          className="item-name"
                          onClick={() => handleViewProduct(item.productId)}
                        >
                          {item.product?.name || 'Unnamed Product'}
                        </h3>
                        <div className="item-rating">
                          {renderStars(item.product?.averageRating || 0)}
                          <span>({item.product?.totalReviews || 0})</span>
                        </div>
                      </div>
                      
                      <div className="item-price-section">
                        <div className="current-price">
                          {formatCurrency(item.product?.price || 0)}
                        </div>
                        {item.product?.originalPrice && (
                          <div className="original-price">
                            {formatCurrency(item.product.originalPrice)}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <p className="item-description">
                      {item.product?.description || 'No description available'}
                    </p>
                    
                    <div className="item-meta">
                      <span className="meta-item">
                        <Package size={14} />
                        SKU: {item.product?.sku || 'N/A'}
                      </span>
                      <span className="meta-item">
                        <TrendingUp size={14} />
                        Stock: {item.product?.stock || 0}
                      </span>
                      <span className="meta-item">
                        <Clock size={14} />
                        Added: {timeAgo(item.createdAt)}
                      </span>
                    </div>
                    
                    <div className="item-actions">
                      <button
                        className="btn btn-primary"
                        onClick={() => handleMoveToCart(item.productId)}
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleViewProduct(item.productId)}
                      >
                        <Eye size={16} />
                        View Details
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => handleRemoveFromWishlist(item.id)}
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary Sidebar */}
        <div className="wishlist-summary">
          <div className="summary-card">
            <h3 className="summary-title">Wishlist Summary</h3>
            
            <div className="user-info">
              <div className="user-avatar-small">
                {currentUser?.firstName?.[0] || 'U'}{currentUser?.lastName?.[0] || ''}
              </div>
              <div className="user-details">
                <h4>{currentUser?.firstName} {currentUser?.lastName}</h4>
                <p className="user-email">{currentUser?.email}</p>
              </div>
            </div>
            
            <div className="summary-stats">
              <div className="stat-row">
                <span>Items in Wishlist:</span>
                <strong>{wishlistStats.totalItems}</strong>
              </div>
              <div className="stat-row">
                <span>Total Value:</span>
                <strong>{formatCurrency(wishlistStats.totalValue)}</strong>
              </div>
              <div className="stat-row">
                <span>Average Price:</span>
                <strong>{formatCurrency(wishlistStats.averagePrice)}</strong>
              </div>
              <div className="stat-row">
                <span>Oldest Item:</span>
                <span>{timeAgo(wishlistStats.oldestItem?.createdAt)}</span>
              </div>
            </div>
            
            <div className="summary-actions">
              <button
                className="btn btn-primary"
                onClick={handleMoveAllToCart}
              >
                <ShoppingCart size={20} />
                Move All to Cart
              </button>
              <button
                className="btn btn-outline"
                onClick={() => window.location.href = '/customer/products'}
              >
                <ShoppingBag size={20} />
                Continue Shopping
              </button>
            </div>
            
            <div className="summary-tips">
              <h4>
                <CheckCircle size={18} />
                Tips for your wishlist
              </h4>
              <ul>
                <li>Save products you're interested in for later</li>
                <li>Get notified when prices drop</li>
                <li>Compare similar products side by side</li>
                <li>Share your wishlist with friends & family</li>
              </ul>
            </div>
          </div>
        </div>
      </div>














{/* Recommendations */}
<div className="recommendations-section">
  <h2>You might also like</h2>
  <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
    Discover more products based on your wishlist
  </p>
  <div className="recommendations-grid">
    {recommendedProducts.length > 0 ? (
      recommendedProducts.map((product) => (
        <div key={product.id} className="recommendation-card">
          <div 
            className="rec-image"
            style={{
              backgroundImage: product.imageUrl ? `url(${product.imageUrl})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }}
          >
            {!product.imageUrl && (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#e2e8f0'
              }}>
                <Package size={40} color="#94a3b8" />
              </div>
            )}
          </div>
          <div className="rec-content">
            <h3>{product.name}</h3>
            <p>{product.description?.substring(0, 60) || 'Premium water product'}...</p>
            <div className="rec-price">{formatCurrency(product.price)}</div>
            <button 
              className="btn btn-outline btn-sm"
              onClick={() => handleAddToWishlist(product)}
              disabled={isInWishlist(product.id)}
            >
              <Heart 
                size={14} 
                color={isInWishlist(product.id) ? '#00A8E8' : '#64748b'}
                fill={isInWishlist(product.id) ? '#00A8E8' : 'none'}
              /> 
              {isInWishlist(product.id) ? 'In Wishlist' : 'Add to Wishlist'}
            </button>
          </div>
        </div>
      ))
    ) : (
      <div style={{ 
        gridColumn: '1/-1', 
        textAlign: 'center', 
        padding: '3rem', 
        color: '#64748b' 
      }}>
        <Package size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
        <p>No recommendations available at the moment</p>
      </div>
    )}
  </div>
</div>









      {/* MODALS */}

      {/* Clear Wishlist Modal */}
      {showClearModal && (
        <div className="modal-overlay" onClick={() => setShowClearModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Clear Wishlist</h2>
              <button className="close-btn" onClick={() => setShowClearModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning">
                <AlertCircle size={24} />
                <div>
                  <strong>Are you sure?</strong>
                  <p>This will remove all items from your wishlist. This action cannot be undone.</p>
                </div>
              </div>
              <div className="wishlist-summary-modal">
                <p><strong>Items to remove:</strong> {wishlist.length}</p>
                <p><strong>Total value:</strong> {formatCurrency(wishlistStats.totalValue)}</p>
                <p><strong>Oldest item:</strong> {timeAgo(wishlistStats.oldestItem?.createdAt)}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowClearModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleClearWishlist}
              >
                <Trash2 size={18} /> Clear Wishlist
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {showProductModal && selectedProduct && (
        <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedProduct.name}</h2>
              <button className="close-btn" onClick={() => setShowProductModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="product-details-modal">
                {selectedProduct.imageUrl ? (
                  <img
                    src={selectedProduct.imageUrl}
                    alt={selectedProduct.name}
                    className="product-modal-image"
                  />
                ) : (
                  <div className="product-modal-placeholder">
                    <Package size={60} color="#cbd5e1" />
                  </div>
                )}
                <div className="product-modal-info">
                  <h3>{selectedProduct.name}</h3>
                  <div className="product-modal-price">
                    {formatCurrency(selectedProduct.price)}
                  </div>
                  <div className="product-modal-stock">
                    Stock: {selectedProduct.stock > 0 ? (
                      <span className="in-stock">{selectedProduct.stock} available</span>
                    ) : (
                      <span className="out-of-stock">Out of stock</span>
                    )}
                  </div>
                  <div className="product-modal-description">
                    {selectedProduct.description || 'No description available.'}
                  </div>
                  <div className="product-modal-specs">
                    {selectedProduct.volume && (
                      <div className="spec">
                        <strong>Volume:</strong> {selectedProduct.volume}L
                      </div>
                    )}
                    {selectedProduct.brand && (
                      <div className="spec">
                        <strong>Brand:</strong> {selectedProduct.brand}
                      </div>
                    )}
                    {selectedProduct.sku && (
                      <div className="spec">
                        <strong>SKU:</strong> {selectedProduct.sku}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowProductModal(false)}
              >
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => handleMoveToCart(selectedProduct.id)}
              >
                <ShoppingCart size={20} /> Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM STYLES */}
      <style>{`
        /* ============= LOADING SCREEN ============= */
        .loading-screen {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .heart-spinner {
          width: 60px;
          height: 60px;
          background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%23dc2626'%3E%3Cpath d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/%3E%3C/svg%3E");
          animation: heartbeat 1.2s ease-in-out infinite;
        }

        @keyframes heartbeat {
          0%, 100% {
            transform: scale(1);
          }
          25% {
            transform: scale(1.1);
          }
          50% {
            transform: scale(1);
          }
          75% {
            transform: scale(0.9);
          }
        }

        /* ============= WISHLIST HEADER ============= */
/* ============= WISHLIST HEADER ============= */
.wishlist-header {
  background: linear-gradient(135deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
  border-radius: 20px;
  padding: 2rem;
  color: white;
  margin-bottom: 2rem;
  box-shadow: 0 8px 32px rgba(0, 168, 232, 0.35);
}

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .title-section {
          flex: 1;
        }

        .wishlist-title {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 2rem;
          font-weight: 700;
          margin: 0 0 0.5rem 0;
        }

        .wishlist-subtitle {
          opacity: 0.9;
          font-size: 1.1rem;
          margin: 0;
        }

        .header-stats {
          display: flex;
          gap: 1.5rem;
          align-items: center;
          flex-wrap: wrap;
        }

        .stat-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.15);
          padding: 0.75rem 1.25rem;
          border-radius: 12px;
          backdrop-filter: blur(10px);
        }

        .btn-refresh {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          color: white;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 600;
        }

        .btn-refresh:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }

        .btn-refresh:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }

        .spinning {
          animation: rotate 1s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* ============= PROGRESS BAR ============= */
        .wishlist-progress {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .progress-bar {
          width: 100%;
          height: 12px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 6px;
          overflow: hidden;
          margin-bottom: 0.75rem;
        }

        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #ffffff, #fecaca);
          border-radius: 6px;
          transition: width 0.6s ease;
        }

        .progress-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.9);
        }

        /* ============= STATISTICS CARDS ============= */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
        }

        .stat-icon {
          width: 60px;
          height: 60px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .stat-content h3 {
          font-size: 1.5rem;
          margin: 0 0 0.25rem 0;
          color: #1e293b;
        }

        .stat-content p {
          color: #64748b;
          font-size: 0.9rem;
          margin: 0;
        }

        /* ============= FILTERS SECTION ============= */
        .filters-section {
          display: grid;
          grid-template-columns: 1fr auto auto auto auto;
          gap: 1rem;
          margin-bottom: 2rem;
          align-items: center;
        }

        @media (max-width: 1024px) {
          .filters-section {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media (max-width: 768px) {
          .filters-section {
            grid-template-columns: 1fr;
          }
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-box input {
          width: 100%;
          padding: 0.875rem 1rem 0.875rem 3rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
          background: white;
        }

        .search-box input:focus {
          outline: none;
          border-color: #dc2626;
          box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.1);
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          color: #94a3b8;
        }

        .clear-search {
          position: absolute;
          right: 1rem;
          background: none;
          border: none;
          color: #94a3b8;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 4px;
          transition: all 0.3s ease;
        }

        .clear-search:hover {
          color: #dc2626;
          background: #fef2f2;
        }

        .filters-section select {
          padding: 0.875rem 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          background: white;
          color: #1e293b;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          min-width: 150px;
        }

        .filters-section select:focus {
          outline: none;
          border-color: #dc2626;
          box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.1);
        }

        .view-toggle {
          display: flex;
          gap: 0.5rem;
          background: #f8fafc;
          padding: 0.5rem;
          border-radius: 12px;
        }

        .view-btn {
          background: none;
          border: none;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          cursor: pointer;
          color: #64748b;
          transition: all 0.3s ease;
        }

        .view-btn:hover {
          background: #e2e8f0;
          color: #1e293b;
        }

        .view-btn.active {
          background: #dc2626;
          color: white;
        }

        .filter-actions {
          display: flex;
          gap: 0.75rem;
        }

        /* ============= PRICE FILTER ============= */
        .price-filter-section {
          background: white;
          border-radius: 16px;
          padding: 1.5rem;
          margin-bottom: 2rem;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
        }

        .price-filter-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .price-range-value {
          margin-left: auto;
          color: #dc2626;
          font-weight: 600;
        }

        .price-slider-container {
          padding: 0 0.5rem;
        }

        .price-slider {
          width: 100%;
          height: 6px;
          background: #e2e8f0;
          border-radius: 3px;
          outline: none;
          -webkit-appearance: none;
        }

        .price-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 24px;
          height: 24px;
          background: #dc2626;
          border-radius: 50%;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        .price-slider::-moz-range-thumb {
          width: 24px;
          height: 24px;
          background: #dc2626;
          border-radius: 50%;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        }

        .price-labels {
          display: flex;
          justify-content: space-between;
          margin-top: 0.5rem;
          color: #64748b;
          font-size: 0.9rem;
        }

        /* ============= WISHLIST MAIN LAYOUT ============= */
        .wishlist-main-container {
          display: grid;
          grid-template-columns: 1fr 350px;
          gap: 2rem;
          margin-top: 2rem;
        }

        @media (max-width: 1024px) {
          .wishlist-main-container {
            grid-template-columns: 1fr;
          }
        }

        /* ============= WISHLIST ITEMS SECTION ============= */
        .wishlist-items-section {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f1f5f9;
        }

        .section-header h2 {
          font-size: 1.5rem;
          color: #1e293b;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .items-count {
          background: #fef2f2;
          color: #dc2626;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 1rem;
        }

        /* ============= NO RESULTS ============= */
        .no-results {
          text-align: center;
          padding: 4rem 2rem;
          color: #64748b;
        }

        .no-results h3 {
          margin-top: 1rem;
          font-size: 1.5rem;
          color: #1e293b;
        }

        .no-results p {
          margin-top: 0.5rem;
          opacity: 0.7;
        }

        /* ============= WISHLIST GRID VIEW ============= */
        .wishlist-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1.5rem;
        }

        .wishlist-card {
          background: #f8fafc;
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .wishlist-card:hover {
          border-color: #dc2626;
          box-shadow: 0 8px 24px rgba(220, 38, 38, 0.1);
          transform: translateY(-4px);
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .added-date {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #64748b;
          font-size: 0.85rem;
        }

        .remove-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .remove-btn:hover {
          background: #fee2e2;
          transform: scale(1.1);
        }

        .product-image {
          width: 100%;
          height: 180px;
          background: #e2e8f0;
          border-radius: 12px;
          margin-bottom: 1rem;
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }

        .product-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .product-image:hover img {
          transform: scale(1.05);
        }

        .image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e2e8f0;
        }

        .image-overlay {
          position: absolute;
          inset: 0;
          background: rgba(0, 0, 0, 0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .product-image:hover .image-overlay {
          opacity: 1;
        }

        .product-info {
          margin-bottom: 1.5rem;
        }

        .product-category {
          font-size: 0.85rem;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.5rem;
          font-weight: 600;
        }

        .product-name {
          font-size: 1.25rem;
          color: #1e293b;
          margin: 0 0 0.75rem 0;
          cursor: pointer;
          transition: color 0.3s ease;
        }

        .product-name:hover {
          color: #dc2626;
        }

        .product-rating {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .rating-count {
          color: #64748b;
          font-size: 0.85rem;
        }

        .product-description {
          color: #64748b;
          font-size: 0.95rem;
          margin: 0 0 1rem 0;
          line-height: 1.5;
          height: 40px;
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .product-meta {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.85rem;
          color: #64748b;
        }

        .card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .price-section {
          display: flex;
          flex-direction: column;
        }

        .current-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1e293b;
        }

        .original-price {
          font-size: 0.95rem;
          color: #94a3b8;
          text-decoration: line-through;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        /* ============= WISHLIST LIST VIEW ============= */
        .wishlist-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .wishlist-list-item {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 1.5rem;
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .wishlist-list-item:hover {
          border-color: #dc2626;
          transform: translateY(-2px);
        }

        .list-item-image {
          width: 120px;
          height: 120px;
          border-radius: 12px;
          overflow: hidden;
          cursor: pointer;
        }

        .list-item-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .list-item-image:hover img {
          transform: scale(1.05);
        }

        .list-item-content {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .content-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .item-category {
          font-size: 0.85rem;
          color: #dc2626;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 0.25rem;
          font-weight: 600;
        }

        .item-name {
          font-size: 1.25rem;
          color: #1e293b;
          margin: 0 0 0.5rem 0;
          cursor: pointer;
          transition: color 0.3s ease;
        }

        .item-name:hover {
          color: #dc2626;
        }

        .item-rating {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: #64748b;
        }

        .item-price-section {
          text-align: right;
        }

        .item-description {
          color: #64748b;
          font-size: 0.95rem;
          line-height: 1.6;
          margin: 0;
        }

        .item-meta {
          display: flex;
          gap: 1.5rem;
          flex-wrap: wrap;
          font-size: 0.9rem;
          color: #64748b;
        }

        .item-actions {
          display: flex;
          gap: 0.75rem;
          flex-wrap: wrap;
        }

        /* ============= WISHLIST SUMMARY ============= */
        .wishlist-summary {
          position: sticky;
          top: 100px;
          align-self: flex-start;
        }

        .summary-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
          border: 1px solid #e2e8f0;
        }

        .summary-title {
          font-size: 1.5rem;
          color: #1e293b;
          margin-bottom: 2rem;
          padding-bottom: 1rem;
          border-bottom: 2px solid #f1f5f9;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .user-avatar-small {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .user-details h4 {
          margin: 0 0 0.25rem 0;
          color: #1e293b;
          font-size: 1.1rem;
        }

        .user-email {
          color: #64748b;
          font-size: 0.9rem;
          margin: 0;
        }

        .summary-stats {
          margin-bottom: 2rem;
        }

        .stat-row {
          display: flex;
          justify-content: space-between;
          padding: 0.75rem 0;
          border-bottom: 1px solid #f1f5f9;
        }

        .stat-row:last-child {
          border-bottom: none;
        }

        .stat-row span:first-child {
          color: #64748b;
        }

        .stat-row strong {
          color: #1e293b;
        }

        .summary-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .summary-tips {
          background: #f0f9ff;
          border-radius: 12px;
          padding: 1.5rem;
        }

        .summary-tips h4 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: #0369a1;
          margin: 0 0 1rem 0;
          font-size: 1.1rem;
        }

        .summary-tips ul {
          margin: 0;
          padding-left: 1.5rem;
        }

        .summary-tips li {
          color: #475569;
          font-size: 0.95rem;
          margin-bottom: 0.5rem;
          line-height: 1.5;
        }

        .summary-tips li:last-child {
          margin-bottom: 0;
        }

        /* ============= RECOMMENDATIONS ============= */
        .recommendations-section {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          margin-top: 2rem;
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
        }

        .recommendations-section h2 {
          font-size: 1.5rem;
          color: #1e293b;
          margin-bottom: 0.5rem;
        }

        .recommendations-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 1.5rem;
        }

        .recommendation-card {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.5rem;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .recommendation-card:hover {
          border-color: #dc2626;
          transform: translateY(-4px);
        }

        .rec-image {
          width: 100%;
          height: 120px;
          background: #e2e8f0;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .rec-content h3 {
          font-size: 1rem;
          margin: 0 0 0.5rem 0;
          color: #1e293b;
        }

        .rec-content p {
          color: #64748b;
          font-size: 0.9rem;
          margin: 0 0 0.5rem 0;
        }

        .rec-price {
          font-size: 1.25rem;
          font-weight: 700;
          color: #dc2626;
          margin-bottom: 1rem;
        }

        /* ============= MODALS ============= */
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
        }

        .modal {
          background: white;
          border-radius: 24px;
          max-width: 800px;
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
          padding: 2rem;
          border-bottom: 1px solid #e2e8f0;
        }

        .modal-header h2 {
          margin: 0;
          font-size: 1.75rem;
          color: #1e293b;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #64748b;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .close-btn:hover {
          background: #f1f5f9;
          color: #dc2626;
        }

        .modal-body {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding: 2rem;
          border-top: 1px solid #e2e8f0;
        }

        /* ============= ALERTS ============= */
        .alert {
          display: flex;
          gap: 1rem;
          padding: 1.5rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
        }

        .alert.warning {
          background: #fef3c7;
          border: 1px solid #fbbf24;
          color: #92400e;
        }

        /* ============= BUTTONS ============= */
        .btn {
          padding: 0.875rem 1.75rem;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 1rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(220, 38, 38, 0.35);
        }

        .btn-outline {
          background: transparent;
          color: #dc2626;
          border: 2px solid #dc2626;
        }

        .btn-outline:hover {
          background: #dc2626;
          color: white;
          transform: translateY(-2px);
        }

        .btn-danger {
          background: linear-gradient(135deg, #ef4444, #dc2626);
          color: white;
        }

        .btn-danger:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(239, 68, 68, 0.35);
        }

        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        /* ============= PRODUCT DETAILS MODAL ============= */
        .product-details-modal {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .product-details-modal {
            grid-template-columns: 1fr;
          }
        }

        .product-modal-image {
          width: 100%;
          height: 300px;
          object-fit: cover;
          border-radius: 12px;
        }

        .product-modal-placeholder {
          width: 100%;
          height: 300px;
          background: #f8fafc;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .product-modal-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .product-modal-price {
          font-size: 2rem;
          font-weight: 700;
          color: #dc2626;
        }

        .product-modal-stock {
          font-size: 1.1rem;
        }

        .in-stock {
          color: #059669;
          font-weight: 600;
        }

        .out-of-stock {
          color: #dc2626;
          font-weight: 600;
        }

        .product-modal-description {
          color: #475569;
          line-height: 1.6;
          margin: 1rem 0;
        }

        .product-modal-specs {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
          margin-top: 1rem;
        }

        .spec {
          background: #f8fafc;
          padding: 1rem;
          border-radius: 8px;
        }

        .spec strong {
          color: #1e293b;
          margin-right: 0.5rem;
        }

        /* ============= RESPONSIVE DESIGN ============= */
        @media (max-width: 768px) {
          .wishlist-title {
            font-size: 1.75rem;
          }

          .header-content {
            flex-direction: column;
            align-items: flex-start;
          }

          .header-stats {
            width: 100%;
            justify-content: space-between;
          }

          .filters-section select {
            min-width: unset;
            width: 100%;
          }

          .filter-actions {
            flex-direction: column;
          }

          .wishlist-list-item {
            grid-template-columns: 1fr;
          }

          .list-item-image {
            width: 100%;
            height: 200px;
          }

          .item-actions {
            flex-direction: column;
          }

          .item-actions .btn {
            width: 100%;
            justify-content: center;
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
        }

        @media (max-width: 480px) {
          .wishlist-header {
            padding: 1.5rem;
          }

          .wishlist-title {
            font-size: 1.5rem;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .wishlist-grid {
            grid-template-columns: 1fr;
          }

          .modal-header h2 {
            font-size: 1.5rem;
          }

          .modal-footer {
            flex-direction: column;
          }

          .modal-footer .btn {
            width: 100%;
          }
        }
      `}</style>
    </CustomerLayout>
  );
};

export default CustomerWishlist;