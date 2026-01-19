// src/pages/Customers/CustomerCart.js
import React, { useState, useEffect, useCallback } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import {
  ShoppingCart,
  Package,
  Trash2,
  Plus,
  Minus,
  CheckCircle,
  Truck,
  Shield,
  CreditCard,
  X,
  AlertCircle,
  Home,
  ShoppingBag,
  DollarSign,
  Percent,
  RefreshCw,
  ChevronRight,
  MapPin,
  User,
  Phone,
  Mail,
  Calendar,
  Clock,
  Heart,
  Eye,
  Search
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








const customerCartAPI = {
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

  getCart: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');
    
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/${user.id}`);
    return response.json();
  },

  updateCartItem: async (cartItemId, quantity) => {
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/update/${cartItemId}`, {
      method: 'PUT',
      body: JSON.stringify({ quantity })
    });
    return response.json();
  },

  removeFromCart: async (cartItemId) => {
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/remove/${cartItemId}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  clearCart: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');
    
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/clear/${user.id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  getCartSummary: async () => {
    const user = getCurrentUser();
    if (!user) throw new Error('User not found');
    
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/${user.id}/summary`);
    return response.json();
  },

  addToWishlist: async (productId) => {
    const user = getCurrentUser();
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/wishlist/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId
      })
    });
    return response.json();
  },

  getProductById: async (id) => {
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },




  
  // ✅ NOUVELLE MÉTHODE: Créer une commande (Order)
  createOrder: async (orderData) => {
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/orders`, {
      method: 'POST',
      body: JSON.stringify(orderData)
    });
    return response.json();
  }
};









const CustomerCart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  
  // Cart summary
  const [cartSummary, setCartSummary] = useState({
    totalItems: 0,
    totalAmount: 0,
    uniqueProducts: 0,
    averageItemPrice: 0
  });




const [recommendedProducts, setRecommendedProducts] = useState([]);
  // Modals
  const [showClearCartModal, setShowClearCartModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [checkoutForm, setCheckoutForm] = useState({
    shippingAddress: '',
    phoneNumber: '',
    notes: '',
    paymentMethod: 'cash_on_delivery'
  });

  // Form validation
  const [validationErrors, setValidationErrors] = useState({
    shippingAddress: '',
    phoneNumber: ''
  });

  // Fetch current user
  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
  }, []);
















const fetchCartData = useCallback(async () => {
  try {
    setLoading(true);
    console.log('🛒 Fetching cart data...');
    
    const [cartResponse, summaryResponse] = await Promise.all([
      customerCartAPI.getCart(),
      customerCartAPI.getCartSummary()
    ]);

    console.log('📦 Cart Response:', cartResponse);
    console.log('📊 Summary Response:', summaryResponse);

    if (cartResponse.success) {
      const cartData = cartResponse.data;
      // ✅ FIX: Accès correct aux items du cart
      const items = cartData.items || cartData.cartItems || [];
      console.log('🛍️ Cart Items:', items);
      setCart(items);
    } else {
      console.warn('⚠️ Cart response not successful:', cartResponse);
      setCart([]);
    }

    if (summaryResponse.success) {
      setCartSummary(summaryResponse.data);
    }
  } catch (error) {
    console.error('❌ Error fetching cart data:', error);
    if (error.message.includes('Authentication')) {
      alert('Session expired. Please login again.');
      window.location.href = '/login';
    }
    setCart([]);
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
}, []);






  useEffect(() => {
    if (currentUser) {
      fetchCartData();
    }
  }, [currentUser, fetchCartData]);





  // ✅ ICI - Nouveau useEffect pour les recommandations
useEffect(() => {
  if (cart.length > 0) {
    fetchRecommendedProducts();
  }
}, [cart]);

// ✅ ICI - Fonction fetchRecommendedProducts
const fetchRecommendedProducts = async () => {
  try {
    console.log('🔍 Fetching recommended products...');
    
    const response = await customerCartAPI.fetchWithAuth(
      `${API_BASE_URL}/products/available?page=0&size=20`
    );

    if (response.ok) {
      const data = await response.json();
      
      if (data.success) {
        const allProducts = data.data?.content || data.data || [];
        
        const cartProductIds = cart.map(item => item.productId);
        
        const notInCart = allProducts.filter(product => 
          !cartProductIds.includes(product.id)
        );
        
        const recommended = notInCart.slice(0, 4);
        
        console.log('✅ Recommended products:', recommended);
        setRecommendedProducts(recommended);
      }
    }
  } catch (error) {
    console.error('❌ Error fetching recommended products:', error);
    setRecommendedProducts([]);
  }
};

// ✅ ICI - Fonction isInCart
const isInCart = (productId) => {
  return cart.some(item => 
    item.productId === productId || item.product?.id === productId
  );
};

// ✅ ICI - Fonction handleAddToCartFromRecommendations
const handleAddToCartFromRecommendations = async (product) => {
  if (isInCart(product.id)) {
    alert('This product is already in your cart!');
    return;
  }

  try {
    const user = getCurrentUser();
    const response = await customerCartAPI.fetchWithAuth(`${API_BASE_URL}/cart/add`, {
      method: 'POST',
      body: JSON.stringify({
        userId: user?.id,
        productId: product.id,
        quantity: 1
      })
    });
    
    const data = await response.json();
    
    if (data.success) {
      alert(`${product.name} added to cart!`);
      fetchCartData();
      fetchRecommendedProducts();
    } else {
      alert(data.message || 'Failed to add product to cart');
    }
  } catch (error) {
    console.error('Error adding to cart:', error);
    alert('Failed to add product: ' + error.message);
  }
};

  // Calculate cart totals
  const calculateCartTotals = useCallback(() => {
    if (!cart || cart.length === 0) {
      return {
        subtotal: 0,
        shipping: 0,
        tax: 0,
        total: 0
      };
    }

    const subtotal = cart.reduce((sum, item) => {
      return sum + (item.unitPrice || 0) * (item.quantity || 0);
    }, 0);

    const shipping = subtotal > 50000 ? 0 : 5000; // Free shipping above 50,000 FCFA
    const tax = subtotal * 0.18; // 18% VAT
    const total = subtotal + shipping + tax;

    return { subtotal, shipping, tax, total };
  }, [cart]);

  const cartTotals = calculateCartTotals();

  // Handle quantity updates
  const handleUpdateQuantity = async (cartItemId, newQuantity) => {
    if (newQuantity < 1) {
      handleRemoveItem(cartItemId);
      return;
    }

    try {
      const response = await customerCartAPI.updateCartItem(cartItemId, newQuantity);
      if (response.success) {
        fetchCartData();
      }
    } catch (error) {
      console.error('Error updating quantity:', error);
      alert('Failed to update quantity: ' + error.message);
    }
  };

  // Handle item removal
  const handleRemoveItem = async (cartItemId) => {
    if (window.confirm('Are you sure you want to remove this item from your cart?')) {
      try {
        const response = await customerCartAPI.removeFromCart(cartItemId);
        if (response.success) {
          fetchCartData();
        }
      } catch (error) {
        console.error('Error removing item:', error);
        alert('Failed to remove item: ' + error.message);
      }
    }
  };

  // Handle clear cart
  const handleClearCart = async () => {
    try {
      const response = await customerCartAPI.clearCart();
      if (response.success) {
        setCart([]);
        setCartSummary({
          totalItems: 0,
          totalAmount: 0,
          uniqueProducts: 0,
          averageItemPrice: 0
        });
        setShowClearCartModal(false);
        alert('Cart cleared successfully!');
      }
    } catch (error) {
      console.error('Error clearing cart:', error);
      alert('Failed to clear cart: ' + error.message);
    }
  };

  // Handle move to wishlist
  const handleMoveToWishlist = async (productId) => {
    try {
      const response = await customerCartAPI.addToWishlist(productId);
      if (response.success) {
        // Remove from cart after moving to wishlist
        const cartItem = cart.find(item => item.productId === productId);
        if (cartItem) {
          await customerCartAPI.removeFromCart(cartItem.id);
        }
        fetchCartData();
        alert('Item moved to wishlist!');
      }
    } catch (error) {
      console.error('Error moving to wishlist:', error);
      alert('Failed to move to wishlist: ' + error.message);
    }
  };

  // Handle view product details
  const handleViewProduct = async (productId) => {
    try {
      const response = await customerCartAPI.getProductById(productId);
      if (response.success) {
        setSelectedProduct(response.data);
        setShowProductModal(true);
      }
    } catch (error) {
      console.error('Error fetching product:', error);
    }
  };

  // Handle checkout form validation
  const validateCheckoutForm = () => {
    const errors = {};
    
    if (!checkoutForm.shippingAddress.trim()) {
      errors.shippingAddress = 'Shipping address is required';
    }
    
    if (!checkoutForm.phoneNumber.trim()) {
      errors.phoneNumber = 'Phone number is required';
    } else if (!/^[\d\s\+\-\(\)]{8,15}$/.test(checkoutForm.phoneNumber)) {
      errors.phoneNumber = 'Please enter a valid phone number';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };








const handleCheckout = async () => {
  // Validation du formulaire
  if (!validateCheckoutForm()) {
    return;
  }

  if (cart.length === 0) {
    alert('Your cart is empty!');
    return;
  }

  if (!currentUser) {
    alert('Please login to complete your order');
    window.location.href = '/login';
    return;
  }

  try {
    console.log('🔄 Processing checkout...');
    console.log('📋 Cart items:', cart);
    console.log('👤 Current user:', currentUser);
    console.log('📝 Checkout form:', checkoutForm);

    // ✅ Préparer les données de la commande selon CreateOrderDTO
    const orderData = {
      userId: currentUser.id,
      paymentMethod: checkoutForm.paymentMethod,
      customerName: `${currentUser.firstName} ${currentUser.lastName}`,
      customerEmail: currentUser.email,
      customerPhone: checkoutForm.phoneNumber,
      deliveryAddress: checkoutForm.shippingAddress,
      deliveryCity: "N'Djamena", // Vous pouvez ajouter un champ pour ça
      deliveryQuartier: "", // Optionnel
      deliveryCountry: "Tchad",
      deliveryInstructions: checkoutForm.notes || "",
      notes: checkoutForm.notes || "",
      // ✅ IMPORTANT: Transformer les items du panier en CreateOrderItemDTO[]
      orderItems: cart.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      }))
    };

    console.log('📤 Sending order data:', orderData);

    // ✅ Envoyer la commande au backend
    const response = await customerCartAPI.createOrder(orderData);

    console.log('✅ Order response:', response);

    if (response.success) {
      const order = response.data;
      
      // ✅ Vider le panier après succès
      await customerCartAPI.clearCart();
      
      // ✅ Afficher le message de succès
      alert(
        `🎉 Order placed successfully!\n\n` +
        `Order Number: ${order.orderNumber}\n` +
        `Total: ${formatCurrency(order.totalAmount)}\n` +
        `Shipping to: ${order.deliveryAddress}\n\n` +
        `We will contact you at ${order.customerPhone} to confirm delivery.`
      );

      // ✅ Fermer le modal et rafraîchir
      setShowCheckoutModal(false);
      fetchCartData();

      // ✅ Rediriger vers la page des commandes
      setTimeout(() => {
        window.location.href = '/customer/orders';
      }, 2000);
    } else {
      throw new Error(response.message || 'Failed to create order');
    }
  } catch (error) {
    console.error('❌ Checkout error:', error);
    alert(`Failed to place order: ${error.message}`);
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

  // Loading state
  if (loading) {
    return (
      <CustomerLayout activePage="cart">
        <div className="loading-screen">
          <div className="cart-spinner"></div>
          <p style={{ fontSize: '1.25rem', color: '#007EA7', marginTop: '1rem' }}>Loading your cart...</p>
        </div>
      </CustomerLayout>
    );
  }








// Remplacez la section "Empty cart state" dans CustomerCart.js par ceci:

// Empty cart state
if (cart.length === 0) {
  return (
    <CustomerLayout activePage="cart">
      <div className="empty-cart-container">
        <div className="empty-cart-content">
          {/* Animated Cart Icon */}
          <div className="empty-cart-icon">
            <ShoppingCart size={100} color="#cbd5e1" strokeWidth={1.5} />
          </div>

          {/* Title */}
          <h1 className="empty-cart-title">Your cart is empty</h1>

          {/* Message */}
          <p className="empty-cart-message">
            Looks like you haven't added any products to your cart yet.
            <br />
            Start shopping and discover our amazing water products!
          </p>

          {/* Action Buttons */}
          <div className="empty-cart-actions">
            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/customer/products'}
            >
              <ShoppingBag size={20} />
              Browse Products
            </button>
            <button
              className="btn btn-outline"
              onClick={() => window.location.href = '/customer/wishlist'}
            >
              <Heart size={20} />
              View Wishlist
            </button>
          </div>

          {/* Additional Features */}
          <div className="empty-cart-features">
            <div className="feature-card">
              <div className="feature-icon">
                <Truck size={28} />
              </div>
              <h3>Fast Delivery</h3>
              <p>Get your orders delivered within 24-48 hours in N'Djamena</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <Shield size={28} />
              </div>
              <h3>Quality Guaranteed</h3>
              <p>100% authentic mineral water from trusted sources</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">
                <CreditCard size={28} />
              </div>
              <h3>Secure Payment</h3>
              <p>Multiple payment options including cash on delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add the CSS styles */}
      <style>{`
        /* ============= EMPTY CART STYLES ============= */
        .empty-cart-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: calc(100vh - 200px);
          padding: 3rem 2rem;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          border-radius: 20px;
          margin: 2rem 0;
        }

        .empty-cart-content {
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

        .empty-cart-icon {
          margin-bottom: 2rem;
          display: flex;
          justify-content: center;
          align-items: center;
          animation: floatIcon 3s ease-in-out infinite;
        }

        @keyframes floatIcon {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-20px);
          }
        }

        .empty-cart-icon svg {
          filter: drop-shadow(0 4px 12px rgba(203, 213, 225, 0.4));
        }

        .empty-cart-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 1rem;
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .empty-cart-message {
          color: #64748b;
          font-size: 1.15rem;
          margin-bottom: 3rem;
          line-height: 1.8;
          font-weight: 400;
        }

        .empty-cart-actions {
          display: flex;
          gap: 1.25rem;
          justify-content: center;
          flex-wrap: wrap;
          margin-bottom: 3rem;
        }

        .empty-cart-actions .btn {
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

        .empty-cart-actions .btn-primary {
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: white;
          border: none;
        }

        .empty-cart-actions .btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0, 168, 232, 0.4);
        }

        .empty-cart-actions .btn-primary:active {
          transform: translateY(-1px);
        }

        .empty-cart-actions .btn-outline {
          background: white;
          color: #007EA7;
          border: 2px solid #007EA7;
        }

        .empty-cart-actions .btn-outline:hover {
          background: #007EA7;
          color: white;
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(0, 126, 167, 0.3);
        }

        .empty-cart-actions .btn-outline:active {
          transform: translateY(-1px);
        }

        /* Decorative elements */
        .empty-cart-content::before {
          content: '';
          position: absolute;
          top: -50px;
          left: -50px;
          width: 100px;
          height: 100px;
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          opacity: 0.1;
          border-radius: 50%;
          z-index: -1;
        }

        .empty-cart-content::after {
          content: '';
          position: absolute;
          bottom: -30px;
          right: -30px;
          width: 80px;
          height: 80px;
          background: linear-gradient(135deg, #007EA7, #00A8E8);
          opacity: 0.1;
          border-radius: 50%;
          z-index: -1;
        }

        /* Features Section */
        .empty-cart-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2rem;
          margin-top: 3rem;
          padding-top: 3rem;
          border-top: 2px solid #e2e8f0;
        }

        .feature-card {
          text-align: center;
          padding: 1.5rem;
          background: #f8fafc;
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
          background: linear-gradient(135deg, #00A8E8, #007EA7);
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
          .empty-cart-container {
            padding: 2rem 1rem;
            min-height: calc(100vh - 150px);
          }

          .empty-cart-content {
            padding: 3rem 2rem;
          }

          .empty-cart-title {
            font-size: 2rem;
          }

          .empty-cart-message {
            font-size: 1rem;
            margin-bottom: 2rem;
          }

          .empty-cart-actions {
            flex-direction: column;
            width: 100%;
          }

          .empty-cart-actions .btn {
            width: 100%;
            justify-content: center;
          }

          .empty-cart-features {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
        }

        @media (max-width: 480px) {
          .empty-cart-content {
            padding: 2rem 1.5rem;
          }

          .empty-cart-title {
            font-size: 1.75rem;
          }

          .empty-cart-icon svg {
            width: 70px;
            height: 70px;
          }

          .empty-cart-actions .btn {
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
    <CustomerLayout activePage="cart">
      {/* Header Section */}
      <div className="cart-header">
        <div className="header-content">
          <h1 className="cart-title">
            <ShoppingCart size={28} />
            My Shopping Cart
          </h1>
          <div className="cart-stats">
            <span className="stat-item">
              <Package size={18} />
              {cartSummary.totalItems || cart.length} items
            </span>
            <span className="stat-item">
              <DollarSign size={18} />
              {formatCurrency(cartSummary.totalAmount || cartTotals.subtotal)}
            </span>
            <button
              className="btn-refresh"
              onClick={() => {
                setRefreshing(true);
                fetchCartData();
              }}
              disabled={refreshing}
            >
              <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
              Refresh
            </button>
          </div>
        </div>
        <div className="cart-progress">
          <div className="progress-steps">
            <div className="step active">
              <div className="step-number">1</div>
              <div className="step-label">Cart</div>
            </div>
            <div className="step-divider"></div>
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-label">Information</div>
            </div>
            <div className="step-divider"></div>
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-label">Payment</div>
            </div>
            <div className="step-divider"></div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-label">Confirmation</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="cart-main-container">
        {/* Cart Items Section */}
        <div className="cart-items-section">
          <div className="section-header">
            <h2>Cart Items ({cart.length})</h2>
            <button
              className="btn-clear-cart"
              onClick={() => setShowClearCartModal(true)}
            >
              <Trash2 size={18} />
              Clear Cart
            </button>
          </div>

          <div className="cart-items-list">
            {cart.map((item) => (
              <div key={item.id} className="cart-item-card">
                <div className="item-image-section">
                  {item.productImageUrl ? (
                    <img
                      src={item.productImageUrl}
                      alt={item.productName}
                      className="item-image"
                      onClick={() => handleViewProduct(item.productId)}
                    />
                  ) : (
                    <div
                      className="item-image-placeholder"
                      onClick={() => handleViewProduct(item.productId)}
                    >
                      <Package size={40} color="#94a3b8" />
                    </div>
                  )}
                </div>

                <div className="item-details-section">
                  <div className="item-header">
                    <h3
                      className="item-name"
                      onClick={() => handleViewProduct(item.productId)}
                    >
                      {item.productName}
                    </h3>
                    <div className="item-price">{formatCurrency(item.unitPrice)}</div>
                  </div>

                  <div className="item-meta">
                    <span className="item-sku">SKU: {item.productSku || 'N/A'}</span>
                    {item.productBrand && (
                      <span className="item-brand">Brand: {item.productBrand}</span>
                    )}
                  </div>

                  <div className="item-actions">
                    <div className="quantity-controls">
                      <button
                        className="quantity-btn"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus size={16} />
                      </button>
                      <span className="quantity-display">{item.quantity}</span>
                      <button
                        className="quantity-btn"
                        onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="item-secondary-actions">
                      <button
                        className="btn-icon"
                        onClick={() => handleMoveToWishlist(item.productId)}
                        title="Move to Wishlist"
                      >
                        <Heart size={18} />
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleViewProduct(item.productId)}
                        title="View Details"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        className="btn-icon danger"
                        onClick={() => handleRemoveItem(item.id)}
                        title="Remove Item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="item-total">
                    Total: <span className="total-amount">
                      {formatCurrency(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary Section */}
        <div className="order-summary-section">
          <div className="summary-card">
            <h2 className="summary-title">Order Summary</h2>

            {/* User Info */}
            {currentUser && (
              <div className="user-info-card">
                <div className="user-header">
                  <User size={20} />
                  <h3>Your Information</h3>
                </div>
                <div className="user-details">
                  <p><strong>Name:</strong> {currentUser.firstName} {currentUser.lastName}</p>
                  <p><strong>Email:</strong> {currentUser.email}</p>
                  <p><strong>Phone:</strong> {currentUser.phoneNumber || 'Not provided'}</p>
                  <p><strong>Member since:</strong> {formatDate(currentUser.createdAt)}</p>
                </div>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="price-breakdown">
              <div className="price-row">
                <span>Subtotal</span>
                <span>{formatCurrency(cartTotals.subtotal)}</span>
              </div>
              <div className="price-row">
                <span>Shipping</span>
                <span className={cartTotals.shipping === 0 ? 'free-shipping' : ''}>
                  {cartTotals.shipping === 0 ? 'FREE' : formatCurrency(cartTotals.shipping)}
                </span>
              </div>
              <div className="price-row">
                <span>Tax (18%)</span>
                <span>{formatCurrency(cartTotals.tax)}</span>
              </div>
              <div className="price-divider"></div>
              <div className="price-row total-row">
                <span>Total</span>
                <span className="total-amount">{formatCurrency(cartTotals.total)}</span>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="delivery-info">
              <div className="info-header">
                <Truck size={20} />
                <h3>Delivery Information</h3>
              </div>
              <div className="info-content">
                <p><CheckCircle size={16} /> Free delivery on orders above 50,000 FCFA</p>
                <p><Clock size={16} /> Delivery within 24-48 hours in N'Djamena</p>
                <p><Shield size={16} /> Secure payment & quality guarantee</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="summary-actions">
              <button
                className="btn btn-primary btn-checkout"
                onClick={() => setShowCheckoutModal(true)}
              >
                <CreditCard size={20} />
                Proceed to Checkout
              </button>
              <button
                className="btn btn-outline"
                onClick={() => window.location.href = '/customer/products'}
              >
                Continue Shopping
              </button>
            </div>

            {/* Security Badges */}
            <div className="security-badges">
              <div className="badge">
                <Shield size={16} />
                <span>Secure Payment</span>
              </div>
              <div className="badge">
                <CheckCircle size={16} />
                <span>Quality Guaranteed</span>
              </div>
              <div className="badge">
                <Truck size={16} />
                <span>Fast Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>






{/* Recently Viewed / Recommendations */}
{cart.length > 0 && recommendedProducts.length > 0 && (
  <div className="recommendations-section">
    <h2>You might also like</h2>
    <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
      Complete your order with these popular additions
    </p>
    <div className="recommendations-grid">
      {recommendedProducts.map((product) => (
        <div key={product.id} className="recommendation-card">
          {/* Product Image */}
          <div 
            className="rec-image"
            style={{
              backgroundImage: product.imageUrl ? `url(${product.imageUrl})` : 'none',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              cursor: 'pointer'
            }}
            onClick={() => handleViewProduct(product.id)}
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

          {/* Product Content */}
          <div className="rec-content">
            <h3 
              style={{ cursor: 'pointer' }}
              onClick={() => handleViewProduct(product.id)}
            >
              {product.name}
            </h3>
            <p>
              {product.description?.substring(0, 60) || 'Premium water product'}
              {product.description?.length > 60 ? '...' : ''}
            </p>

            {/* Product Meta */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem',
              marginBottom: '0.5rem',
              fontSize: '0.85rem',
              color: '#64748b'
            }}>
              {product.stock > 0 ? (
                <>
                  <CheckCircle size={14} color="#059669" />
                  <span style={{ color: '#059669' }}>In Stock ({product.stock})</span>
                </>
              ) : (
                <>
                  <AlertCircle size={14} color="#dc2626" />
                  <span style={{ color: '#dc2626' }}>Out of Stock</span>
                </>
              )}
            </div>

            {/* Price */}
            <div className="rec-price">{formatCurrency(product.price)}</div>

            {/* Add to Cart Button */}
            <button 
              className="btn btn-outline btn-sm"
              onClick={() => handleAddToCartFromRecommendations(product)}
              disabled={isInCart(product.id) || product.stock <= 0}
              style={{
                opacity: (isInCart(product.id) || product.stock <= 0) ? 0.6 : 1,
                cursor: (isInCart(product.id) || product.stock <= 0) ? 'not-allowed' : 'pointer'
              }}
            >
              {isInCart(product.id) ? (
                <>
                  <CheckCircle size={14} /> Already in Cart
                </>
              ) : product.stock <= 0 ? (
                <>
                  <AlertCircle size={14} /> Out of Stock
                </>
              ) : (
                <>
                  <Plus size={14} /> Add to Cart
                </>
              )}
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

      {/* MODALS */}

      {/* Clear Cart Modal */}
      {showClearCartModal && (
        <div className="modal-overlay" onClick={() => setShowClearCartModal(false)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Clear Cart</h2>
              <button className="close-btn" onClick={() => setShowClearCartModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="alert warning">
                <AlertCircle size={24} />
                <div>
                  <strong>Are you sure?</strong>
                  <p>This will remove all items from your cart. This action cannot be undone.</p>
                </div>
              </div>
              <div className="cart-summary-modal">
                <p><strong>Items to remove:</strong> {cart.length}</p>
                <p><strong>Total value:</strong> {formatCurrency(cartTotals.total)}</p>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowClearCartModal(false)}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={handleClearCart}
              >
                <Trash2 size={18} /> Clear Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && (
        <div className="modal-overlay" onClick={() => setShowCheckoutModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Checkout</h2>
              <button className="close-btn" onClick={() => setShowCheckoutModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="checkout-container">
                {/* Order Summary */}
                <div className="checkout-summary">
                  <h3>Order Summary</h3>
                  <div className="summary-items">
                    {cart.map((item) => (
                      <div key={item.id} className="summary-item">
                        <span>{item.productName} × {item.quantity}</span>
                        <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="summary-totals">
                    <div className="total-row">
                      <span>Subtotal</span>
                      <span>{formatCurrency(cartTotals.subtotal)}</span>
                    </div>
                    <div className="total-row">
                      <span>Shipping</span>
                      <span>{cartTotals.shipping === 0 ? 'FREE' : formatCurrency(cartTotals.shipping)}</span>
                    </div>
                    <div className="total-row">
                      <span>Tax</span>
                      <span>{formatCurrency(cartTotals.tax)}</span>
                    </div>
                    <div className="total-row grand-total">
                      <span>Total</span>
                      <span>{formatCurrency(cartTotals.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Checkout Form */}
                <div className="checkout-form">
                  <h3>Shipping Information</h3>
                  
                  <div className="form-group">
                    <label>Shipping Address *</label>
                    <div className="input-with-icon">
                      <MapPin size={20} />
                      <textarea
                        placeholder="Enter your complete shipping address"
                        value={checkoutForm.shippingAddress}
                        onChange={(e) => setCheckoutForm({
                          ...checkoutForm,
                          shippingAddress: e.target.value
                        })}
                        rows="3"
                        className={validationErrors.shippingAddress ? 'error' : ''}
                      />
                    </div>
                    {validationErrors.shippingAddress && (
                      <div className="error-message">{validationErrors.shippingAddress}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <div className="input-with-icon">
                      <Phone size={20} />
                      <input
                        type="tel"
                        placeholder="Enter your phone number"
                        value={checkoutForm.phoneNumber}
                        onChange={(e) => setCheckoutForm({
                          ...checkoutForm,
                          phoneNumber: e.target.value
                        })}
                        className={validationErrors.phoneNumber ? 'error' : ''}
                      />
                    </div>
                    {validationErrors.phoneNumber && (
                      <div className="error-message">{validationErrors.phoneNumber}</div>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Additional Notes</label>
                    <textarea
                      placeholder="Any special instructions for delivery?"
                      value={checkoutForm.notes}
                      onChange={(e) => setCheckoutForm({
                        ...checkoutForm,
                        notes: e.target.value
                      })}
                      rows="2"
                    />
                  </div>

                  <div className="form-group">
                    <label>Payment Method</label>
                    <div className="payment-methods">
                      <label className="payment-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cash_on_delivery"
                          checked={checkoutForm.paymentMethod === 'cash_on_delivery'}
                          onChange={(e) => setCheckoutForm({
                            ...checkoutForm,
                            paymentMethod: e.target.value
                          })}
                        />
                        <div className="payment-content">
                          <DollarSign size={20} />
                          <div>
                            <strong>Cash on Delivery</strong>
                            <small>Pay when you receive your order</small>
                          </div>
                        </div>
                      </label>
                      <label className="payment-option">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="mobile_money"
                          checked={checkoutForm.paymentMethod === 'mobile_money'}
                          onChange={(e) => setCheckoutForm({
                            ...checkoutForm,
                            paymentMethod: e.target.value
                          })}
                        />
                        <div className="payment-content">
                          <CreditCard size={20} />
                          <div>
                            <strong>Mobile Money</strong>
                            <small>MTN or Moov Money</small>
                          </div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="checkout-terms">
                    <input type="checkbox" id="terms" defaultChecked />
                    <label htmlFor="terms">
                      I agree to the <a href="/terms">Terms of Service</a> and <a href="/privacy">Privacy Policy</a>
                    </label>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-outline"
                onClick={() => setShowCheckoutModal(false)}
              >
                Continue Shopping
              </button>
              <button
                className="btn btn-success"
                onClick={handleCheckout}
              >
                <CheckCircle size={20} /> Place Order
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
                onClick={() => {
                  setShowProductModal(false);
                  window.location.href = '/customer/products';
                }}
              >
                View All Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOM STYLES */}
      <style>{`
        /* ============= CART LAYOUT ============= */
        .cart-main-container {
          display: grid;
          grid-template-columns: 1fr 400px;
          gap: 2rem;
          margin-top: 2rem;
        }

        @media (max-width: 1024px) {
          .cart-main-container {
            grid-template-columns: 1fr;
          }
        }

        /* ============= CART HEADER ============= */
        .cart-header {
          background: linear-gradient(135deg, #00A8E8 0%, #007EA7 100%);
          border-radius: 20px;
          padding: 2rem;
          color: white;
          margin-bottom: 2rem;
          box-shadow: 0 8px 32px rgba(0, 168, 232, 0.2);
        }

        .header-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .cart-title {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 2rem;
          font-weight: 700;
          margin: 0;
        }

        .cart-stats {
          display: flex;
          gap: 2rem;
          align-items: center;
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

        /* ============= PROGRESS STEPS ============= */
        .cart-progress {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 1.5rem;
        }

        .progress-steps {
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 800px;
          margin: 0 auto;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          opacity: 0.5;
          transition: all 0.3s ease;
        }

        .step.active {
          opacity: 1;
        }

        .step-number {
          width: 40px;
          height: 40px;
          background: rgba(255, 255, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .step.active .step-number {
          background: white;
          color: #00A8E8;
          border-color: white;
        }

        .step-label {
          font-size: 0.9rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .step-divider {
          flex: 1;
          height: 3px;
          background: rgba(255, 255, 255, 0.2);
          margin: 0 1rem;
        }

        /* ============= CART ITEMS SECTION ============= */
        .cart-items-section {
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
        }

        .btn-clear-cart {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: #fee2e2;
          color: #dc2626;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .btn-clear-cart:hover {
          background: #fecaca;
          transform: translateY(-2px);
        }

        /* ============= CART ITEM CARD ============= */
        .cart-items-list {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .cart-item-card {
          display: grid;
          grid-template-columns: 120px 1fr;
          gap: 1.5rem;
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .cart-item-card:hover {
          border-color: #00A8E8;
          box-shadow: 0 4px 16px rgba(0, 168, 232, 0.1);
          transform: translateY(-2px);
        }

        .item-image-section {
          position: relative;
        }

        .item-image {
          width: 120px;
          height: 120px;
          object-fit: cover;
          border-radius: 12px;
          cursor: pointer;
          transition: transform 0.3s ease;
        }

        .item-image:hover {
          transform: scale(1.05);
        }

        .item-image-placeholder {
          width: 120px;
          height: 120px;
          background: #e2e8f0;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }

        .item-details-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .item-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .item-name {
          font-size: 1.25rem;
          color: #1e293b;
          margin: 0;
          cursor: pointer;
          transition: color 0.3s ease;
          flex: 1;
        }

        .item-name:hover {
          color: #00A8E8;
        }

        .item-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #2196f3;
          margin-left: 1rem;
        }

        .item-meta {
          display: flex;
          gap: 1.5rem;
          color: #64748b;
          font-size: 0.9rem;
        }

        .item-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .quantity-controls {
          display: flex;
          align-items: center;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          background: white;
        }

        .quantity-btn {
          background: none;
          border: none;
          padding: 0.75rem 1rem;
          cursor: pointer;
          color: #475569;
          transition: all 0.3s ease;
        }

        .quantity-btn:hover {
          background: #f1f5f9;
          color: #00A8E8;
        }

        .quantity-display {
          padding: 0.75rem 1.5rem;
          min-width: 60px;
          text-align: center;
          font-weight: 600;
          color: #1e293b;
          background: white;
        }

        .item-secondary-actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-icon {
          background: white;
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #64748b;
          transition: all 0.3s ease;
        }

        .btn-icon:hover {
          border-color: #00A8E8;
          color: #00A8E8;
          transform: translateY(-2px);
        }

        .btn-icon.danger {
          color: #dc2626;
        }

        .btn-icon.danger:hover {
          border-color: #dc2626;
          background: #fee2e2;
        }

        .item-total {
          font-size: 1.1rem;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          justify-content: flex-end;
          gap: 0.5rem;
        }

        .total-amount {
          color: #2196f3;
          font-size: 1.25rem;
        }

        /* ============= ORDER SUMMARY ============= */
        .order-summary-section {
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

        /* User Info Card */
        .user-info-card {
          background: #f0f9ff;
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 2rem;
          border: 1px solid #bae6fd;
        }

        .user-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .user-header h3 {
          margin: 0;
          color: #0369a1;
          font-size: 1.1rem;
        }

        .user-details p {
          margin: 0.5rem 0;
          color: #475569;
          font-size: 0.95rem;
        }

        .user-details strong {
          color: #1e293b;
          margin-right: 0.5rem;
        }

        /* Price Breakdown */
        .price-breakdown {
          margin-bottom: 2rem;
        }

        .price-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.75rem;
          color: #475569;
        }

        .price-row span:last-child {
          font-weight: 600;
          color: #1e293b;
        }

        .free-shipping {
          color: #059669 !important;
          font-weight: 700 !important;
        }

        .price-divider {
          height: 2px;
          background: #e2e8f0;
          margin: 1rem 0;
        }

        .total-row {
          font-size: 1.1rem;
          font-weight: 700;
          color: #1e293b;
        }

        /* Delivery Info */
        .delivery-info {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 2rem;
          border: 1px solid #e2e8f0;
        }

        .info-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .info-header h3 {
          margin: 0;
          font-size: 1.1rem;
        }

        .info-content {
          color: #475569;
          font-size: 0.95rem;
        }

        .info-content p {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin: 0.5rem 0;
        }

        /* Action Buttons */
        .summary-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .btn-checkout {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.75rem;
          padding: 1.25rem;
          font-size: 1.1rem;
          font-weight: 600;
        }

        /* Security Badges */
        .security-badges {
          display: flex;
          justify-content: space-around;
          flex-wrap: wrap;
          gap: 1rem;
          padding-top: 1.5rem;
          border-top: 1px solid #e2e8f0;
        }

        .badge {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.25rem;
          color: #475569;
          font-size: 0.85rem;
        }

        .badge svg {
          color: #00A8E8;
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
          border-color: #00A8E8;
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
          color: #2196f3;
          margin-bottom: 1rem;
        }

        .btn-sm {
          padding: 0.5rem 1rem;
          font-size: 0.9rem;
        }

        /* ============= EMPTY CART ============= */
        .empty-cart-container {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
          padding: 2rem;
        }

        .empty-cart-content {
          text-align: center;
          max-width: 500px;
        }

        .empty-cart-icon {
          margin-bottom: 2rem;
        }

        .empty-cart-title {
          font-size: 2rem;
          color: #1e293b;
          margin-bottom: 1rem;
        }

        .empty-cart-message {
          color: #64748b;
          font-size: 1.1rem;
          margin-bottom: 2rem;
          line-height: 1.6;
        }

        .empty-cart-actions {
          display: flex;
          gap: 1rem;
          justify-content: center;
        }

        /* ============= LOADING SCREEN ============= */
        .loading-screen {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 60vh;
        }

        .cart-spinner {
          width: 60px;
          height: 60px;
          border: 4px solid #f1f5f9;
          border-top-color: #00A8E8;
          border-radius: 50%;
          animation: rotate 1s linear infinite;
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

        /* ============= CHECKOUT FORM ============= */
        .checkout-container {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 2rem;
        }

        @media (max-width: 768px) {
          .checkout-container {
            grid-template-columns: 1fr;
          }
        }

        .checkout-summary {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1.5rem;
        }

        .summary-items {
          margin-bottom: 1.5rem;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
          color: #475569;
        }

        .summary-totals {
          border-top: 2px solid #e2e8f0;
          padding-top: 1rem;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .grand-total {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 2px solid #e2e8f0;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #1e293b;
        }

        .input-with-icon {
          position: relative;
        }

        .input-with-icon svg {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
        }

        .input-with-icon textarea,
        .input-with-icon input {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.3s ease;
        }

        .input-with-icon textarea:focus,
        .input-with-icon input:focus {
          outline: none;
          border-color: #00A8E8;
          box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
        }

        .input-with-icon textarea.error,
        .input-with-icon input.error {
          border-color: #dc2626;
        }

        .error-message {
          color: #dc2626;
          font-size: 0.875rem;
          margin-top: 0.25rem;
        }

        .payment-methods {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .payment-option {
          display: flex;
          align-items: center;
          padding: 1rem;
          border: 2px solid #e2e8f0;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .payment-option:hover {
          border-color: #00A8E8;
          background: #f0f9ff;
        }

        .payment-option input[type="radio"] {
          margin-right: 1rem;
        }

        .payment-content {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .payment-content strong {
          display: block;
          color: #1e293b;
        }

        .payment-content small {
          display: block;
          color: #64748b;
          font-size: 0.875rem;
        }

        .checkout-terms {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 2rem;
          color: #475569;
        }

        .checkout-terms a {
          color: #00A8E8;
          text-decoration: none;
        }

        .checkout-terms a:hover {
          text-decoration: underline;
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
          color: #2196f3;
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

        /* ============= BUTTONS ============= */
        .btn {
          padding: 1rem 2rem;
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
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: white;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
        }

        .btn-outline {
          background: transparent;
          color: #007EA7;
          border: 2px solid #007EA7;
        }

        .btn-outline:hover {
          background: #007EA7;
          color: white;
          transform: translateY(-2px);
        }

        .btn-success {
          background: linear-gradient(135deg, #059669, #047857);
          color: white;
        }

        .btn-success:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(5, 150, 105, 0.35);
        }

        .btn-danger {
          background: linear-gradient(135deg, #dc2626, #b91c1c);
          color: white;
        }

        .btn-danger:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(220, 38, 38, 0.35);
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
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 1.5rem;
}

.recommendation-card {
  background: #f8fafc;
  border-radius: 12px;
  padding: 1.5rem;
  border: 1px solid #e2e8f0;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.recommendation-card:hover {
  border-color: #00A8E8;
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0, 168, 232, 0.15);
}

.rec-image {
  width: 100%;
  height: 160px;
  background: #e2e8f0;
  border-radius: 8px;
  margin-bottom: 1rem;
  overflow: hidden;
  transition: transform 0.3s ease;
}

.rec-image:hover {
  transform: scale(1.02);
}

.rec-content {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.rec-content h3 {
  font-size: 1.05rem;
  margin: 0 0 0.5rem 0;
  color: #1e293b;
  font-weight: 600;
  transition: color 0.3s ease;
}

.rec-content h3:hover {
  color: #00A8E8;
}

.rec-content p {
  color: #64748b;
  font-size: 0.9rem;
  margin: 0 0 0.75rem 0;
  line-height: 1.5;
  flex: 1;
}

.rec-price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #00A8E8;
  margin-bottom: 1rem;
}

.rec-content .btn-sm {
  width: 100%;
  justify-content: center;
  margin-top: auto;
}

/* Responsive */
@media (max-width: 768px) {
  .recommendations-grid {
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 1rem;
  }
  
  .recommendation-card {
    padding: 1rem;
  }
  
  .rec-image {
    height: 140px;
  }
}

@media (max-width: 480px) {
  .recommendations-grid {
    grid-template-columns: 1fr;
  }
}
      `}</style>
    </CustomerLayout>
  );
};

export default CustomerCart;