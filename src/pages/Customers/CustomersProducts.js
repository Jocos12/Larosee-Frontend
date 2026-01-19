import React, { useState, useEffect, useCallback } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import {
  Search,
  Filter,
  Eye,
  ShoppingCart,
  Star,
  Package,
  DollarSign,
  Percent,
  Heart,
  TrendingUp,
  ChevronRight,
  Grid,
  List,
  Minus,
  Plus,
  MapPin,
  Truck,
  Shield,
  CheckCircle,
  Clock,
  X,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  Info,
  Home,
  User,
  CreditCard,
  Bell,
  LogOut,
  Sun,
  Moon,
  Menu,
  ShoppingBag as ShoppingBagIcon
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

const customersProductsAPI = {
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

  getAllProducts: async (params = {}) => {
    const queryParams = new URLSearchParams({
      page: params.page || 0,
      size: params.size || 12,
      sortBy: params.sortBy || 'name',
      sortDir: params.sortDir || 'ASC'
    }).toString();
    
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/available?${queryParams}`);
    return response.json();
  },

  getProductById: async (id) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },

  getFeaturedProducts: async () => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/featured`);
    return response.json();
  },

  searchProducts: async (keyword) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/search?keyword=${keyword}`);
    return response.json();
  },

  getProductsByCategory: async (categoryId) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/category/${categoryId}`);
    return response.json();
  },

  getProductsByPriceRange: async (minPrice, maxPrice) => {
    const response = await customersProductsAPI.fetchWithAuth(
      `${API_BASE_URL}/products/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}`
    );
    return response.json();
  },

  getTopRatedProducts: async () => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/top-rated`);
    return response.json();
  },

  getRelatedProducts: async (productId) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/products/${productId}/related`);
    return response.json();
  },

  addToCart: async (productId, quantity) => {
    const user = getCurrentUser();
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/cart/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId,
        quantity
      })
    });
    return response.json();
  },

  getCart: async () => {
    const user = getCurrentUser();
    if (!user) return { success: false, message: 'User not found' };
    
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/cart/${user.id}`);
    const data = await response.json();
    return data;
  },

  updateCartItem: async (cartItemId, quantity) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/cart/update/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
    return response.json();
  },

  removeFromCart: async (cartItemId) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/cart/remove/${cartItemId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  clearCart: async () => {
    const user = getCurrentUser();
    if (!user) return { success: false, message: 'User not found' };
    
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/cart/clear/${user.id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  addToWishlist: async (productId) => {
    const user = getCurrentUser();
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId
      })
    });
    return response.json();
  },

  getWishlist: async () => {
    const user = getCurrentUser();
    if (!user) return { success: false, message: 'User not found' };
    
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/user/${user.id}`);
    return response.json();
  },

  removeFromWishlist: async (wishlistItemId) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/remove/${wishlistItemId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  getProductReviews: async (productId) => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/reviews/product/${productId}`);
    return response.json();
  },

  addReview: async (productId, rating, comment) => {
    const user = getCurrentUser();
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/reviews/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId,
        rating,
        comment
      })
    });
    return response.json();
  },

  getAllCategories: async () => {
    const response = await customersProductsAPI.fetchWithAuth(`${API_BASE_URL}/categories`);
    return response.json();
  }
};

const CustomersProducts = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 100000 });
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [categories, setCategories] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Modals
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [productReviews, setProductReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [cartTotal, setCartTotal] = useState(0);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  
  // Review form
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: ''
  });

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await customersProductsAPI.getAllProducts({
        sortBy,
        size: 50
      });
      
      if (response.success) {
        const productsData = response.data?.content || response.data || [];
        setProducts(productsData);
        setFilteredProducts(productsData);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
    } finally {
      setLoading(false);
    }
  }, [sortBy]);

  const fetchCategories = async () => {
    try {
      const response = await customersProductsAPI.getAllCategories();
      if (response.success) {
        setCategories(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchCart = async () => {
    try {
      const response = await customersProductsAPI.getCart();
      if (response.success) {
        setCart(response.data?.items || []);
        calculateCartTotal(response.data?.items || []);
        setCartItemsCount(response.data?.totalItems || 0);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
    }
  };

  const fetchWishlist = async () => {
    try {
      const response = await customersProductsAPI.getWishlist();
      if (response.success) {
        setWishlist(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching wishlist:', error);
    }
  };

  const calculateCartTotal = (cartItems) => {
    const total = cartItems.reduce((sum, item) => {
      return sum + (item.product?.price || 0) * item.quantity;
    }, 0);
    setCartTotal(total);
  };

  useEffect(() => {
    if (currentUser) {
      fetchProducts();
      fetchCategories();
      fetchCart();
      fetchWishlist();
    }
  }, [currentUser, fetchProducts]);

  const filterProducts = useCallback(() => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((p) => p.categoryId?.toString() === selectedCategory);
    }

    filtered = filtered.filter((p) => {
      const price = p.price || 0;
      return price >= priceRange.min && price <= priceRange.max;
    });

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return (a.price || 0) - (b.price || 0);
        case 'price-high':
          return (b.price || 0) - (a.price || 0);
        case 'rating':
          return (b.averageRating || 0) - (a.averageRating || 0);
        case 'popularity':
          return (b.totalSales || 0) - (a.totalSales || 0);
        default:
          return a.name?.localeCompare(b.name);
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, selectedCategory, priceRange, sortBy]);

  useEffect(() => {
    filterProducts();
  }, [filterProducts]);

  const handleViewProduct = async (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    
    try {
      const [reviewsResponse, relatedResponse] = await Promise.all([
        customersProductsAPI.getProductReviews(product.id),
        customersProductsAPI.getRelatedProducts(product.id)
      ]);

      if (reviewsResponse.success) {
        setProductReviews(reviewsResponse.data || []);
      }

      if (relatedResponse.success) {
        setRelatedProducts(relatedResponse.data || []);
      }
    } catch (error) {
      console.error('Error fetching product details:', error);
    }

    setShowProductModal(true);
  };

  const handleAddToCart = async (product, qty = quantity) => {
    try {
      const response = await customersProductsAPI.addToCart(product.id, qty);
      if (response.success) {
        alert(`${product.name} added to cart!`);
        fetchCart();
      } else {
        alert(response.message || 'Failed to add to cart');
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart: ' + error.message);
    }
  };

  const handleAddToWishlist = async (product) => {
    try {
      const response = await customersProductsAPI.addToWishlist(product.id);
      if (response.success) {
        alert(`${product.name} added to wishlist!`);
        fetchWishlist();
      } else {
        alert(response.message || 'Failed to add to wishlist');
      }
    } catch (error) {
      console.error('Error adding to wishlist:', error);
      alert('Failed to add to wishlist: ' + error.message);
    }
  };

  const handleUpdateCartItem = async (cartItemId, newQuantity) => {
    try {
      const response = await customersProductsAPI.updateCartItem(cartItemId, newQuantity);
      if (response.success) {
        fetchCart();
      }
    } catch (error) {
      console.error('Error updating cart:', error);
    }
  };

  const handleRemoveFromCart = async (cartItemId) => {
    try {
      const response = await customersProductsAPI.removeFromCart(cartItemId);
      if (response.success) {
        fetchCart();
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
    }
  };

  const handleClearCart = async () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      try {
        const response = await customersProductsAPI.clearCart();
        if (response.success) {
          setCart([]);
          setCartTotal(0);
          setCartItemsCount(0);
          alert('Cart cleared!');
        }
      } catch (error) {
        console.error('Error clearing cart:', error);
      }
    }
  };

  const handleSubmitReview = async () => {
    try {
      if (!reviewForm.comment.trim()) {
        alert('Please enter a review comment');
        return;
      }

      const response = await customersProductsAPI.addReview(
        selectedProduct.id,
        reviewForm.rating,
        reviewForm.comment
      );

      if (response.success) {
        alert('Thank you for your review!');
        setShowReviewModal(false);
        setReviewForm({ rating: 5, comment: '' });
        
        // Refresh product reviews
        const reviewsResponse = await customersProductsAPI.getProductReviews(selectedProduct.id);
        if (reviewsResponse.success) {
          setProductReviews(reviewsResponse.data || []);
        }
      } else {
        alert(response.message || 'Failed to submit review');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review: ' + error.message);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'XAF',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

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

  const isInWishlist = (productId) => {
    return wishlist.some(item => item.productId === productId || item.product?.id === productId);
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category ? category.name : 'Uncategorized';
  };

  // ============= MAIN CONTENT COMPONENT =============
  const ProductsContent = () => {
    if (loading) {
      return (
        <div className="loading-screen">
          <div className="water-spinner"></div>
          <p style={{ fontSize: '1.25rem', color: '#007EA7' }}>Loading products...</p>
        </div>
      );
    }

    return (
      <>
        {/* Hero Banner */}
        <div className="hero-banner">
          <div className="banner-overlay" />
          <div className="banner-waves">
            <div className="wave wave-1"></div>
            <div className="wave wave-2"></div>
            <div className="wave wave-3"></div>
          </div>
          <div className="banner-inner">
            <div className="welcome-content">
              <h1 className="welcome-title">Pure Mineral Water 💧</h1>
              <p className="welcome-subtitle">Discover our premium collection of natural mineral water, bottled at the source for maximum purity.</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                <CheckCircle size={20} />
                <span>100% Natural</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                <Shield size={20} />
                <span>Certified Quality</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                <Truck size={20} />
                <span>Free Delivery</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
          <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
            <option value="all">All Categories</option>
            {categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="name">Sort by: Name</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="popularity">Most Popular</option>
          </select>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className={`btn btn-outline ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid size={18} />
            </button>
            <button
              className={`btn btn-outline ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              <List size={18} />
            </button>
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="data-card" style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
            <DollarSign size={20} />
            <strong>Price Range</strong>
            <span style={{ marginLeft: 'auto', color: '#64748b' }}>
              {formatCurrency(priceRange.min)} - {formatCurrency(priceRange.max)}
            </span>
          </div>
          <input
            type="range"
            min="0"
            max="100000"
            value={priceRange.max}
            onChange={(e) => setPriceRange(prev => ({ ...prev, max: parseInt(e.target.value) }))}
            style={{ width: '100%' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#64748b', marginTop: '0.5rem' }}>
            <span>0 FCFA</span>
            <span>100,000 FCFA</span>
          </div>
        </div>

        {/* Products Grid/List */}
        {viewMode === 'grid' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {filteredProducts.length === 0 ? (
              <div className="empty-state" style={{ gridColumn: '1/-1' }}>
                <Package size={48} color="#cbd5e1" />
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className="product-card"
                  style={{
                    background: '#fff',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    cursor: 'pointer',
                    position: 'relative'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div
                    style={{
                      width: '100%',
                      height: '200px',
                      background: '#f8fafc',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative'
                    }}
                    onClick={() => handleViewProduct(product)}
                  >
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <Package size={60} color="#cbd5e1" />
                    )}
                    {product.isFeatured && (
                      <div style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px',
                        background: '#fbbf24',
                        color: '#fff',
                        padding: '0.25rem 0.75rem',
                        borderRadius: '20px',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                      }}>
                        Featured
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddToWishlist(product);
                      }}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: 'rgba(255,255,255,0.9)',
                        border: 'none',
                        borderRadius: '50%',
                        width: '36px',
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                      }}
                    >
                      <Heart
                        size={20}
                        color={isInWishlist(product.id) ? '#ef4444' : '#64748b'}
                        fill={isInWishlist(product.id) ? '#ef4444' : 'none'}
                      />
                    </button>
                  </div>

                  <div style={{ padding: '1.25rem' }}>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        color: '#64748b',
                        marginBottom: '0.5rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px'
                      }}
                    >
                      {getCategoryName(product.categoryId)}
                    </div>
                    <h3
                      style={{
                        fontSize: '1.1rem',
                        marginBottom: '0.5rem',
                        fontWeight: '600',
                        color: '#1e293b'
                      }}
                      onClick={() => handleViewProduct(product)}
                    >
                      {product.name}
                    </h3>
                    <p style={{
                      color: '#64748b',
                      fontSize: '0.9rem',
                      marginBottom: '1rem',
                      height: '40px',
                      overflow: 'hidden',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical'
                    }}>
                      {product.description || 'No description available'}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      {renderStars(product.averageRating || 0)}
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        ({product.totalReviews || 0})
                      </span>
                    </div>

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '1rem'
                    }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2196f3' }}>
                        {formatCurrency(product.price)}
                      </div>
                      <div style={{
                        fontSize: '0.85rem',
                        color: product.stock > 50 ? '#059669' : product.stock > 0 ? '#d97706' : '#dc2626',
                        fontWeight: '500'
                      }}>
                        {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.stock || product.stock <= 0}
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleViewProduct(product)}
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredProducts.length === 0 ? (
              <div className="empty-state">
                <Package size={48} color="#cbd5e1" />
                <h3>No products found</h3>
                <p>Try adjusting your search or filters</p>
              </div>
            ) : (
              filteredProducts.map((product) => (
                <div
                  key={product.id}
                  style={{
                    background: '#fff',
                    borderRadius: '12px',
                    padding: '1.5rem',
                    display: 'flex',
                    gap: '1.5rem',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                    transition: 'transform 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                  onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                  <div style={{ width: '120px', height: '120px', flexShrink: 0 }}>
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          borderRadius: '8px'
                        }}
                      />
                    ) : (
                      <div style={{
                        width: '100%',
                        height: '100%',
                        background: '#f8fafc',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Package size={40} color="#cbd5e1" />
                      </div>
                    )}
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', fontWeight: '600', color: '#1e293b' }}>
                          {product.name}
                        </h3>
                        <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1rem' }}>
                          {product.description || 'No description available'}
                        </p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                        <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#2196f3' }}>
                          {formatCurrency(product.price)}
                        </div>
                        <button
                          onClick={() => handleAddToWishlist(product)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: '0.25rem'
                          }}
                        >
                          <Heart
                            size={20}
                            color={isInWishlist(product.id) ? '#ef4444' : '#64748b'}
                            fill={isInWishlist(product.id) ? '#ef4444' : 'none'}
                          />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {renderStars(product.averageRating || 0)}
                        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          ({product.totalReviews || 0} reviews)
                        </span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        Category: {getCategoryName(product.categoryId)}
                      </div>
                      <div style={{
                        fontSize: '0.85rem',
                        color: product.stock > 50 ? '#059669' : product.stock > 0 ? '#d97706' : '#dc2626',
                        fontWeight: '500'
                      }}>
                        Stock: {product.stock}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleAddToCart(product)}
                        disabled={!product.stock || product.stock <= 0}
                      >
                        <ShoppingCart size={16} />
                        Add to Cart
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleViewProduct(product)}
                      >
                        <Eye size={16} /> View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* PRODUCT DETAILS MODAL */}
        {showProductModal && selectedProduct && (
          <div className="modal-overlay" onClick={() => setShowProductModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div className="modal-header">
                <h2>{selectedProduct.name}</h2>
                <button className="close-btn" onClick={() => setShowProductModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem' }}>
                  {/* Left Column - Image */}
                  <div>
                    <div style={{
                      width: '100%',
                      height: '400px',
                      background: '#f8fafc',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '1rem'
                    }}>
                      {selectedProduct.imageUrl ? (
                        <img
                          src={selectedProduct.imageUrl}
                          alt={selectedProduct.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            borderRadius: '8px'
                          }}
                        />
                      ) : (
                        <Package size={80} color="#cbd5e1" />
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => handleAddToCart(selectedProduct, quantity)}
                        disabled={!selectedProduct.stock || selectedProduct.stock <= 0}
                      >
                        <ShoppingCart size={18} />
                        {selectedProduct.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handleAddToWishlist(selectedProduct)}
                      >
                        <Heart
                          size={18}
                          color={isInWishlist(selectedProduct.id) ? '#ef4444' : '#64748b'}
                          fill={isInWishlist(selectedProduct.id) ? '#ef4444' : 'none'}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Right Column - Details */}
                  <div>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <div style={{
                        fontSize: '0.85rem',
                        color: '#64748b',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        marginBottom: '0.5rem'
                      }}>
                        {getCategoryName(selectedProduct.categoryId)}
                      </div>
                      <h1 style={{ fontSize: '2rem', marginBottom: '1rem', color: '#1e293b' }}>
                        {selectedProduct.name}
                      </h1>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          {renderStars(selectedProduct.averageRating || 0)}
                          <span style={{ fontSize: '1rem', fontWeight: '600' }}>
                            {selectedProduct.averageRating || 0}
                          </span>
                        </div>
                        <span style={{ color: '#64748b' }}>
                          ({selectedProduct.totalReviews || 0} reviews)
                        </span>
                        <button
                          className="btn btn-outline"
                          style={{ padding: '0.25rem 0.75rem', fontSize: '0.85rem' }}
                          onClick={() => setShowReviewModal(true)}
                        >
                          Write a Review
                        </button>
                      </div>
                    </div>

                    <div style={{
                      fontSize: '2.5rem',
                      fontWeight: '800',
                      color: '#2196f3',
                      marginBottom: '1.5rem'
                    }}>
                      {formatCurrency(selectedProduct.price)}
                    </div>

                    <div style={{ marginBottom: '2rem' }}>
                      <p style={{ color: '#4b5563', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                        {selectedProduct.description || 'No description available.'}
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Volume</div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{selectedProduct.volume}L</div>
                        </div>
                        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Stock Available</div>
                          <div style={{
                            fontSize: '1.25rem',
                            fontWeight: '600',
                            color: selectedProduct.stock > 50 ? '#059669' : '#d97706'
                          }}>
                            {selectedProduct.stock} units
                          </div>
                        </div>
                        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>SKU</div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{selectedProduct.sku}</div>
                        </div>
                        <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Brand</div>
                          <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>{selectedProduct.brand || 'N/A'}</div>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div style={{ marginBottom: '2rem' }}>
                      <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.75rem' }}>Quantity</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          border: '1px solid #d1d5db',
                          borderRadius: '8px',
                          overflow: 'hidden'
                        }}>
                          <button
                            style={{
                              padding: '0.75rem 1rem',
                              background: '#f8fafc',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '1.25rem'
                            }}
                            onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                          >
                            <Minus size={20} />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max={selectedProduct.stock}
                            value={quantity}
                            onChange={(e) => setQuantity(Math.max(1, Math.min(selectedProduct.stock, parseInt(e.target.value) || 1)))}
                            style={{
                              width: '60px',
                              padding: '0.75rem',
                              textAlign: 'center',
                              border: 'none',
                              fontSize: '1.1rem',
                              fontWeight: '600'
                            }}
                          />
                          <button
                            style={{
                              padding: '0.75rem 1rem',
                              background: '#f8fafc',
                              border: 'none',
                              cursor: 'pointer',
                              fontSize: '1.25rem'
                            }}
                            onClick={() => setQuantity(prev => Math.min(selectedProduct.stock, prev + 1))}
                          >
                            <Plus size={20} />
                          </button>
                        </div>
                        <div style={{ fontSize: '1.1rem', color: '#64748b' }}>
                          Max: {selectedProduct.stock} units
                        </div>
                      </div>
                    </div>

                    {/* Delivery Info */}
                    <div style={{
                      padding: '1.5rem',
                      background: '#f0f9ff',
                      borderRadius: '12px',
                      border: '1px solid #bae6fd'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                        <Truck size={20} color="#0284c7" />
                        <strong>Delivery Information</strong>
                      </div>
                      <div style={{ color: '#475569', fontSize: '0.95rem' }}>
                        <div style={{ marginBottom: '0.5rem' }}>• Free delivery on orders above 50,000 FCFA</div>
                        <div style={{ marginBottom: '0.5rem' }}>• Delivery within 24-48 hours in N'Djamena</div>
                        <div>• Bulk orders: Contact us for special pricing</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reviews Section */}
                {productReviews.length > 0 && (
                  <div style={{ marginTop: '3rem' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Customer Reviews</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                      {productReviews.slice(0, 5).map((review) => (
                        <div key={review.id} style={{
                          padding: '1.5rem',
                          background: '#f8fafc',
                          borderRadius: '12px'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              {renderStars(review.rating)}
                              <strong style={{ fontSize: '1.1rem' }}>{review.userName || 'Anonymous'}</strong>
                            </div>
                            <div style={{ color: '#64748b', fontSize: '0.85rem' }}>
                              {new Date(review.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <p style={{ color: '#4b5563', lineHeight: '1.6' }}>{review.comment}</p>
                        </div>
                      ))}
                    </div>
                    {productReviews.length > 5 && (
                      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                        <button className="btn btn-outline">
                          View All Reviews ({productReviews.length})
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                  <div style={{ marginTop: '3rem' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Related Products</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                      {relatedProducts.map((product) => (
                        <div
                          key={product.id}
                          style={{
                            padding: '1rem',
                            background: '#fff',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                            cursor: 'pointer',
                            transition: 'all 0.2s'
                          }}
                          onClick={() => {
                            setShowProductModal(false);
                            setTimeout(() => handleViewProduct(product), 100);
                          }}
                          onMouseEnter={(e) => e.currentTarget.style.borderColor = '#2196f3'}
                          onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                        >
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              style={{
                                width: '100%',
                                height: '120px',
                                objectFit: 'cover',
                                borderRadius: '6px',
                                marginBottom: '0.75rem'
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '100%',
                              height: '120px',
                              background: '#f8fafc',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginBottom: '0.75rem'
                            }}>
                              <Package size={40} color="#cbd5e1" />
                            </div>
                          )}
                          <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>{product.name}</h4>
                          <div style={{ fontSize: '1rem', fontWeight: '600', color: '#2196f3' }}>
                            {formatCurrency(product.price)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline" onClick={() => setShowProductModal(false)}>
                  Continue Shopping
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    handleAddToCart(selectedProduct, quantity);
                    setShowProductModal(false);
                  }}
                  disabled={!selectedProduct.stock || selectedProduct.stock <= 0}
                >
                  <ShoppingCart size={18} /> Add to Cart ({quantity})
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CART MODAL */}
        {showCartModal && (
          <div className="modal-overlay" onClick={() => setShowCartModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
              <div className="modal-header">
                <h2>Your Shopping Cart</h2>
                <button className="close-btn" onClick={() => setShowCartModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                {cart.length === 0 ? (
                  <div className="empty-state" style={{ padding: '3rem 1rem' }}>
                    <ShoppingBag size={48} color="#cbd5e1" />
                    <h3>Your cart is empty</h3>
                    <p>Add some products to get started</p>
                    <button
                      className="btn btn-primary"
                      style={{ marginTop: '1rem' }}
                      onClick={() => setShowCartModal(false)}
                    >
                      Continue Shopping
                    </button>
                  </div>
                ) : (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                      {cart.map((item) => (
                        <div
                          key={item.id}
                          style={{
                            display: 'flex',
                            gap: '1rem',
                            padding: '1rem',
                            background: '#f8fafc',
                            borderRadius: '8px'
                          }}
                        >
                          {item.product?.imageUrl ? (
                            <img
                              src={item.product.imageUrl}
                              alt={item.product.name}
                              style={{
                                width: '80px',
                                height: '80px',
                                objectFit: 'cover',
                                borderRadius: '6px'
                              }}
                            />
                          ) : (
                            <div style={{
                              width: '80px',
                              height: '80px',
                              background: '#e2e8f0',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}>
                              <Package size={30} color="#94a3b8" />
                            </div>
                          )}
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                              <h4 style={{ fontSize: '1rem', fontWeight: '600' }}>{item.product?.name}</h4>
                              <div style={{ fontSize: '1.1rem', fontWeight: '700', color: '#2196f3' }}>
                                {formatCurrency((item.product?.price || 0) * item.quantity)}
                              </div>
                            </div>
                            <div style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
                              {formatCurrency(item.product?.price)} each
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                border: '1px solid #d1d5db',
                                borderRadius: '6px',
                                overflow: 'hidden'
                              }}>
                                <button
                                  style={{
                                    padding: '0.25rem 0.5rem',
                                    background: '#f8fafc',
                                    border: 'none',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => handleUpdateCartItem(item.id, Math.max(1, item.quantity - 1))}
                                >
                                  <Minus size={16} />
                                </button>
                                <span style={{ padding: '0.25rem 0.75rem', minWidth: '40px', textAlign: 'center' }}>
                                  {item.quantity}
                                </span>
                                <button
                                  style={{
                                    padding: '0.25rem 0.5rem',
                                    background: '#f8fafc',
                                    border: 'none',
                                    cursor: 'pointer'
                                  }}
                                  onClick={() => handleUpdateCartItem(item.id, item.quantity + 1)}
                                >
                                  <Plus size={16} />
                                </button>
                              </div>
                              <button
                                className="btn-icon danger"
                                onClick={() => handleRemoveFromCart(item.id)}
                              >
                                <X size={16} /> Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div style={{
                      padding: '1.5rem',
                      background: '#f0f9ff',
                      borderRadius: '12px',
                      marginBottom: '1.5rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <strong>Subtotal</strong>
                        <strong>{formatCurrency(cartTotal)}</strong>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                        <span>Shipping</span>
                        <span>{cartTotal > 50000 ? 'FREE' : formatCurrency(5000)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <span>Tax</span>
                        <span>{formatCurrency(cartTotal * 0.18)}</span>
                      </div>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '1.25rem',
                        fontWeight: '700',
                        paddingTop: '1rem',
                        borderTop: '2px solid #bae6fd'
                      }}>
                        <span>Total</span>
                        <span style={{ color: '#2196f3' }}>
                          {formatCurrency(cartTotal + (cartTotal > 50000 ? 0 : 5000) + (cartTotal * 0.18))}
                      </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <button className="btn btn-outline" onClick={handleClearCart}>
                        Clear Cart
                      </button>
                      <button
                        className="btn btn-primary"
                        style={{ flex: 1 }}
                        onClick={() => {
                          setShowCartModal(false);
                          setShowCheckoutModal(true);
                        }}
                      >
                        Proceed to Checkout
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* CHECKOUT MODAL */}
        {showCheckoutModal && (
          <div className="modal-overlay" onClick={() => setShowCheckoutModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px' }}>
              <div className="modal-header">
                <h2>Checkout</h2>
                <button className="close-btn" onClick={() => setShowCheckoutModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div style={{ textAlign: 'center', padding: '2rem' }}>
                  <CheckCircle size={60} color="#10b981" style={{ marginBottom: '1rem' }} />
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Checkout Feature Coming Soon!</h3>
                  <p style={{ color: '#64748b', marginBottom: '2rem' }}>
                    We're working on bringing you a seamless checkout experience. 
                    For now, please contact our sales team to complete your order.
                  </p>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button className="btn btn-outline" onClick={() => setShowCheckoutModal(false)}>
                      Continue Shopping
                    </button>
                    <button className="btn btn-primary">
                      Contact Sales Team
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* REVIEW MODAL */}
        {showReviewModal && selectedProduct && (
          <div className="modal-overlay" onClick={() => setShowReviewModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
              <div className="modal-header">
                <h2>Write a Review</h2>
                <button className="close-btn" onClick={() => setShowReviewModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.75rem' }}>Rating</div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          fontSize: '2rem',
                          padding: '0'
                        }}
                      >
                        <Star
                          size={32}
                          color="#fbbf24"
                          fill={star <= reviewForm.rating ? '#fbbf24' : 'none'}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Your Review *</label>
                  <textarea
                    rows="6"
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                    placeholder="Share your experience with this product..."
                    style={{ fontSize: '1rem' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-outline" onClick={() => setShowReviewModal(false)}>
                  Cancel
                </button>
                <button className="btn btn-primary" onClick={handleSubmitReview}>
                  Submit Review
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  };

  // ============= CUSTOM STYLES =============
  const customStyles = `
    .hero-banner {
      background: linear-gradient(135deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
      border-radius: 24px;
      padding: 3rem;
      color: #fff;
      margin-bottom: 2.5rem;
      position: relative;
      overflow: hidden;
      box-shadow: 0 12px 48px rgba(0, 168, 232, 0.35);
    }

    .banner-overlay {
      position: absolute;
      inset: 0;
      background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.15), transparent 60%);
      pointer-events: none;
    }

    .banner-waves {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 150px;
      overflow: hidden;
    }

    .wave {
      position: absolute;
      bottom: 0;
      left: 0;
      width: 200%;
      height: 100%;
      background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120"><path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="%23ffffff" fill-opacity="0.1"></path></svg>') repeat-x;
      animation: wave 25s linear infinite;
    }

    .wave-1 {
      animation-duration: 25s;
      opacity: 0.5;
    }

    .wave-2 {
      animation-duration: 20s;
      opacity: 0.3;
      animation-delay: -5s;
    }

    .wave-3 {
      animation-duration: 30s;
      opacity: 0.2;
      animation-delay: -10s;
    }

    @keyframes wave {
      0% {
        transform: translateX(0) translateY(0);
      }
      50% {
        transform: translateX(-25%) translateY(-10px);
      }
      100% {
        transform: translateX(-50%) translateY(0);
      }
    }

    .banner-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 2rem;
      position: relative;
      z-index: 1;
    }

    .welcome-content {
      flex: 1;
    }

    .welcome-title {
      font-size: 2.5rem;
      margin-bottom: 0.75rem;
      font-weight: 800;
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
    }

    .welcome-subtitle {
      font-size: 1.125rem;
      opacity: 0.95;
    }

    .filters-section {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      align-items: center;
    }

    .filters-section select {
      padding: 0.75rem 1.5rem;
      border: 2px solid rgba(0, 168, 232, 0.2);
      border-radius: 12px;
      background: #fff;
      font-size: 1rem;
      color: #003459;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .filters-section select:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    .btn {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }

    .btn-primary {
      background: linear-gradient(135deg, #00A8E8, #007EA7);
      color: #fff;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
    }

    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-outline {
      background: transparent;
      color: #007EA7;
      border: 2px solid #007EA7;
    }

    .btn-outline:hover {
      background: #007EA7;
      color: #fff;
      transform: translateY(-2px);
    }

    .btn-outline.active {
      background: #007EA7;
      color: #fff;
    }

    .data-card {
      background: #fff;
      border-radius: 20px;
      padding: 2rem;
      box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #64748b;
    }

    .empty-state h3 {
      margin-top: 1rem;
      font-size: 1.5rem;
      color: #003459;
    }

    .empty-state p {
      margin-top: 0.5rem;
      opacity: 0.7;
    }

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
      background: #fff;
      border-radius: 24px;
      max-width: 900px;
      width: 100%;
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 24px 72px rgba(0, 0, 0, 0.3);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2.5rem;
      border-bottom: 1px solid rgba(0, 168, 232, 0.15);
    }

    .modal-header h2 {
      font-size: 1.75rem;
      font-weight: 700;
      color: #003459;
    }

    .close-btn {
      background: none;
      border: none;
      cursor: pointer;
      color: #007EA7;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .close-btn:hover {
      background: rgba(0, 168, 232, 0.1);
      color: #00A8E8;
    }

    .modal-body {
      flex: 1;
      overflow-y: auto;
      padding: 2.5rem;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding: 2rem 2.5rem;
      border-top: 1px solid rgba(0, 168, 232, 0.15);
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      margin-bottom: 0.75rem;
      color: #003459;
      font-weight: 600;
      font-size: 0.95rem;
    }

    .form-group textarea {
      width: 100%;
      padding: 1rem 1.25rem;
      border: 2px solid rgba(0, 168, 232, 0.2);
      border-radius: 12px;
      font-size: 0.95rem;
      background: #fff;
      color: #003459;
      transition: all 0.3s ease;
      font-family: inherit;
      resize: vertical;
    }

    .form-group textarea:focus {
      outline: none;
      border-color: #00A8E8;
      box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
    }

    .btn-icon {
      background: none;
      border: none;
      padding: 0.5rem;
      cursor: pointer;
      color: #007EA7;
      transition: all 0.3s ease;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-icon:hover {
      background: rgba(0, 168, 232, 0.1);
      color: #00A8E8;
    }

    .btn-icon.danger {
      color: #ef4444;
    }

    .btn-icon.danger:hover {
      background: rgba(239, 68, 68, 0.1);
    }

    .water-spinner {
      width: 60px;
      height: 60px;
      border: 4px solid transparent;
      border-top-color: #00A8E8;
      border-right-color: #007EA7;
      border-radius: 50%;
      animation: rotate 1s linear infinite;
    }

    @keyframes rotate {
      from {
        transform: rotate(0deg);
      }
      to {
        transform: rotate(360deg);
      }
    }

    .loading-screen {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2rem;
      padding: 4rem;
    }

    @media (max-width: 768px) {
      .welcome-title {
        font-size: 2rem;
      }

      .banner-inner {
        flex-direction: column;
        text-align: center;
      }

      .filters-section {
        flex-direction: column;
        align-items: stretch;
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

      .data-card {
        padding: 1.5rem;
      }
    }

    @media (max-width: 480px) {
      .welcome-title {
        font-size: 1.75rem;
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
  `;

  if (!currentUser) {
    return (
      <div className="loading-screen">
        <div>Please login to browse products</div>
        <button
          className="btn btn-primary"
          onClick={() => window.location.href = '/login'}
        >
          Go to Login
        </button>
      </div>
    );
  }

  return (
    <CustomerLayout activePage="products">
      <ProductsContent />
      <style>{customStyles}</style>
    </CustomerLayout>
  );
};

export default CustomersProducts;