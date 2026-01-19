// src/layouts/CustomerLayout.js
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, ShoppingBag, Package, User, CreditCard, Heart,
  Bell, Search, LogOut, Sun, Moon, Menu, X, ChevronRight,
  Settings, HelpCircle, ShoppingCart
} from 'lucide-react';

// ============= UTILITY FUNCTIONS =============
const getUser = () => {
  const stored = localStorage.getItem('user');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

const getToken = () => {
  return localStorage.getItem('token');
};

// ============= CUSTOMER LAYOUT COMPONENT =============
const CustomerLayout = ({ children, activePage }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [theme, setTheme] = useState('light');
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  
  const user = getUser();

  // Déterminer la page active à partir de l'URL
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path.includes('/products')) return 'products';
    if (path.includes('/orders')) return 'orders';
    if (path.includes('/profile')) return 'profile';
    if (path.includes('/wishlist')) return 'wishlist';
    if (path.includes('/cart')) return 'cart';
    return 'dashboard';
  };

  const currentPage = activePage || getCurrentPage();

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMobileMenuOpen(false);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  useEffect(() => {
    // Fetch cart items count
    const fetchCartCount = async () => {
      try {
        const response = await fetch('http://localhost:8080/api/cart/' + user?.id, {
          headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        const data = await response.json();
        if (data.success) {
          setCartItemsCount(data.data?.totalItems || 0);
        }
      } catch (error) {
        console.error('Failed to fetch cart count:', error);
      }
    };

    if (user) {
      fetchCartCount();
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  // ============= SIDEBAR COMPONENT =============
  const Sidebar = () => {
    const menuItems = [
      { id: 'dashboard', label: 'Dashboard', icon: Home, path: '/customer/dashboard' },
      { id: 'products', label: 'Browse Products', icon: ShoppingBag, path: '/customer/products' },
      { id: 'orders', label: 'My Orders', icon: Package, path: '/customer/orders' },
      { id: 'cart', label: 'Shopping Cart', icon: ShoppingCart, path: '/customer/cart', badge: cartItemsCount },
      { id: 'wishlist', label: 'Wishlist', icon: Heart, path: '/customer/wishlist' },
      { id: 'profile', label: 'My Profile', icon: User, path: '/customer/profile' },
      { id: 'payments', label: 'Payments', icon: CreditCard, path: '/customer/payments' },
    ];

    const handleNavClick = (item) => {
      navigate(item.path);
      if (isMobile) setMobileMenuOpen(false);
    };

    return (
      <>
        {isMobile && mobileMenuOpen && (
          <div className="backdrop" onClick={() => setMobileMenuOpen(false)} />
        )}
        <div className={`sidebar ${isMobile && !mobileMenuOpen ? 'mobile-hidden' : ''}`}>
          <div className="sidebar-header">
            <div className="logo-wrapper">
              <img 
                src="/images/logo.jpeg" 
                alt="La Rosée Logo" 
                className="logo-image"
              />
            </div>
            {isMobile && (
              <button className="mobile-close" onClick={() => setMobileMenuOpen(false)}>
                <X size={24} />
              </button>
            )}
          </div>

          <div className="user-profile">
            <div className="user-avatar">
              {user?.firstName?.[0] || 'U'}{user?.lastName?.[0] || ''}
            </div>
            <div className="user-info">
              <h4>{user?.firstName} {user?.lastName}</h4>
              <p className="user-role">Customer</p>
            </div>
          </div>

          <nav className="navigation">
            <ul>
              {menuItems.map((item, index) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                
                return (
                  <li key={item.id} style={{ animationDelay: `${index * 0.05}s` }}>
                    <button
                      className={`nav-item ${isActive ? 'active' : ''}`}
                      onClick={() => handleNavClick(item)}
                    >
                      <Icon size={20} />
                      <span>{item.label}</span>
                      {item.badge > 0 && (
                        <span className="nav-badge">{item.badge}</span>
                      )}
                      {isActive && <div className="active-indicator" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="sidebar-footer">
            <button className="nav-item" onClick={() => navigate('/customer/settings')}>
              <Settings size={20} />
              <span>Settings</span>
            </button>
            <button className="nav-item" onClick={() => navigate('/customer/help')}>
              <HelpCircle size={20} />
              <span>Help & Support</span>
            </button>
          </div>
        </div>
      </>
    );
  };

  // ============= HEADER COMPONENT =============
  const Header = () => {
    const pageTitle = {
      dashboard: 'My Dashboard',
      products: 'Browse Products',
      orders: 'My Orders',
      cart: 'Shopping Cart',
      wishlist: 'My Wishlist',
      profile: 'My Profile',
      payments: 'Payment History',
      settings: 'Settings',
      help: 'Help & Support'
    };

    return (
      <header className="top-header">
        <div className="header-left">
          <button className="menu-toggle" onClick={() => setMobileMenuOpen(true)}>
            <Menu size={24} />
          </button>
          <h1 className="current-page">{pageTitle[currentPage] || 'Dashboard'}</h1>
        </div>

        <div className="header-center">
          <div className="search-container">
            <Search size={20} />
            <input type="text" placeholder="Search products, orders..." />
          </div>
        </div>

        <div className="header-right">
          <button className="action-button" onClick={toggleTheme}>
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          
          <button 
            className="action-button notification-button"
            onClick={() => navigate('/customer/cart')}
          >
            <ShoppingCart size={20} />
            {cartItemsCount > 0 && (
              <span className="notification-badge">{cartItemsCount}</span>
            )}
          </button>

          <button className="action-button notification-button">
            <Bell size={20} />
            <span className="notification-badge">3</span>
          </button>

          <div className="user-dropdown">
            <button className="user-trigger" onClick={() => setShowUserMenu(!showUserMenu)}>
              <div className="avatar-small">
                {user?.firstName?.[0] || 'U'}{user?.lastName?.[0] || ''}
              </div>
              <span className="user-name">{user?.firstName}</span>
              <ChevronRight size={16} style={{ 
                transform: showUserMenu ? 'rotate(90deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s ease'
              }} />
            </button>
            {showUserMenu && (
              <div className="dropdown-menu">
                <button onClick={() => {
                  navigate('/customer/profile');
                  setShowUserMenu(false);
                }}>
                  <User size={18} /> My Profile
                </button>
                <button onClick={() => {
                  navigate('/customer/orders');
                  setShowUserMenu(false);
                }}>
                  <Package size={18} /> My Orders
                </button>
                <button onClick={() => {
                  navigate('/customer/settings');
                  setShowUserMenu(false);
                }}>
                  <Settings size={18} /> Settings
                </button>
                <div style={{ 
                  height: '1px', 
                  background: theme === 'light' ? '#e5e7eb' : 'rgba(255,255,255,0.1)',
                  margin: '0.5rem 0'
                }} />
                <button onClick={handleLogout} style={{ color: '#ef4444' }}>
                  <LogOut size={18} /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    );
  };

  return (
    <div className={`app-container ${theme}`}>
      {isMobile && mobileMenuOpen && (
        <div className="backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      <div className={`sidebar-wrapper ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <Sidebar />
      </div>

      <div className={`content-wrapper ${!isMobile ? 'desktop' : ''}`}>
        <Header />
        <main className="dashboard-main">
          {children}
        </main>
      </div>

      <style>{`
        /* ============= RESET & BASE ============= */
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        /* ============= KEYFRAME ANIMATIONS ============= */
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.05);
            opacity: 0.8;
          }
        }

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* ============= APP LAYOUT ============= */
        .app-container {
          min-height: 100vh;
          display: flex;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .app-container.light {
          background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%);
          color: #00171F;
        }

        .app-container.dark {
          background: linear-gradient(135deg, #001219 0%, #003459 50%, #005F73 100%);
          color: #F0F7FA;
        }

        /* ============= SIDEBAR ============= */
        .sidebar-wrapper {
          position: fixed;
          top: 0;
          left: 0;
          height: 100vh;
          z-index: 1000;
        }

        .sidebar {
          width: 280px;
          height: 100vh;
          background: linear-gradient(180deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
          color: #fff;
          display: flex;
          flex-direction: column;
          box-shadow: 8px 0 40px rgba(0, 168, 232, 0.25);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          overflow: hidden;
          position: relative;
        }

        .sidebar::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 320"><path fill="%23ffffff" fill-opacity="0.03" d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,112C672,96,768,96,864,112C960,128,1056,160,1152,160C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"></path></svg>') repeat;
          opacity: 0.4;
          pointer-events: none;
        }

        .mobile-hidden {
          transform: translateX(-100%);
        }

        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .logo-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          animation: fadeIn 0.6s ease;
          width: 100%;
        }

        .logo-image {
          width: 100%;
          max-width: 200px;
          height: auto;
          object-fit: contain;
          background: rgba(255, 255, 255, 0.95);
          padding: 12px 20px;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        }

        .mobile-close {
          display: none;
          position: absolute;
          top: 1.5rem;
          right: 1.5rem;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          padding: 0.5rem;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .mobile-close:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .user-profile {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          position: relative;
          z-index: 1;
          animation: fadeIn 0.6s ease 0.3s both;
        }

        .user-avatar {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background: linear-gradient(135deg, #E8F4F8 0%, #A5D8FF 100%);
          color: #003459;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.1rem;
          flex-shrink: 0;
          box-shadow: 0 4px 16px rgba(255, 255, 255, 0.3);
          border: 3px solid rgba(255, 255, 255, 0.4);
          animation: pulse 2s ease-in-out infinite;
        }

        .user-info h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .user-role {
          font-size: 0.8rem;
          opacity: 0.85;
          font-weight: 300;
        }

        .navigation {
          flex: 1;
          padding: 1rem 0;
          overflow-y: auto;
          position: relative;
          z-index: 1;
        }

        .navigation::-webkit-scrollbar {
          width: 6px;
        }

        .navigation::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.25);
          border-radius: 3px;
        }

        .navigation ul {
          list-style: none;
        }

        .navigation li {
          animation: slideIn 0.5s ease both;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          color: rgba(255, 255, 255, 0.85);
          background: none;
          border: none;
          border-left: 3px solid transparent;
          width: 100%;
          text-align: left;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 0.95rem;
          position: relative;
          overflow: hidden;
        }

        .nav-item::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 0;
          background: rgba(255, 255, 255, 0.12);
          transition: width 0.3s ease;
        }

        .nav-item:hover::before {
          width: 100%;
        }

        .nav-item:hover {
          color: #fff;
          transform: translateX(6px);
        }

        .nav-item.active {
          background: rgba(255, 255, 255, 0.18);
          color: #fff;
          border-left-color: #E8F4F8;
          font-weight: 600;
        }

        .nav-badge {
          margin-left: auto;
          background: #ef4444;
          color: white;
          font-size: 0.75rem;
          font-weight: 700;
          padding: 0.25rem 0.5rem;
          border-radius: 10px;
          min-width: 20px;
          text-align: center;
        }

        .active-indicator {
          position: absolute;
          right: 1rem;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #E8F4F8;
          box-shadow: 0 0 12px #E8F4F8;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .nav-item svg, .nav-item span {
          position: relative;
          z-index: 1;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          position: relative;
          z-index: 1;
        }

        /* ============= HEADER ============= */
        .content-wrapper {
          flex: 1;
          margin-left: 280px;
          transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .top-header {
          height: 80px;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid rgba(0, 168, 232, 0.15);
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2.5rem;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 4px 24px rgba(0, 168, 232, 0.08);
          animation: fadeIn 0.5s ease;
        }

        .dark .top-header {
          background: rgba(0, 52, 89, 0.95);
          border-color: rgba(0, 168, 232, 0.25);
        }

        .header-left, .header-right {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .menu-toggle {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          color: #003459;
          transition: all 0.3s ease;
          padding: 0.5rem;
          border-radius: 10px;
        }

        .menu-toggle:hover {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        .dark .menu-toggle {
          color: #E8F4F8;
        }

        .current-page {
          font-size: 1.75rem;
          font-weight: 700;
          background: linear-gradient(135deg, #00A8E8 0%, #003459 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .header-center {
          flex: 1;
          max-width: 600px;
          margin: 0 2rem;
        }

        .search-container {
          position: relative;
          width: 100%;
        }

        .search-container svg {
          position: absolute;
          left: 1.25rem;
          top: 50%;
          transform: translateY(-50%);
          color: #007EA7;
        }

        .search-container input {
          width: 100%;
          padding: 1rem 1.25rem 1rem 3.5rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 14px;
          background: rgba(232, 244, 248, 0.5);
          font-size: 1rem;
          transition: all 0.3s ease;
          color: #003459;
        }

        .search-container input::placeholder {
          color: #007EA7;
          opacity: 0.6;
        }

        .search-container input:focus {
          outline: none;
          border-color: #00A8E8;
          background: #fff;
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.15);
        }

        .dark .search-container input {
          background: rgba(0, 52, 89, 0.6);
          border-color: rgba(0, 168, 232, 0.3);
          color: #E8F4F8;
        }

        .action-button {
          position: relative;
          background: none;
          border: none;
          padding: 0.75rem;
          border-radius: 12px;
          cursor: pointer;
          color: #003459;
          transition: all 0.3s ease;
        }

        .action-button:hover {
          background: rgba(0, 168, 232, 0.12);
          color: #00A8E8;
          transform: translateY(-2px);
        }

        .dark .action-button {
          color: #E8F4F8;
        }

        .notification-button .notification-badge {
          position: absolute;
          top: 6px;
          right: 6px;
          background: linear-gradient(135deg, #FF6B6B, #EE5A6F);
          color: #fff;
          font-size: 0.7rem;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          border: 2px solid #fff;
          animation: pulse 2s ease-in-out infinite;
        }

        .user-dropdown {
          position: relative;
        }

        .user-trigger {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.625rem 1rem;
          border-radius: 14px;
          transition: all 0.3s ease;
        }

        .user-trigger:hover {
          background: rgba(0, 168, 232, 0.1);
        }

        .avatar-small {
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: linear-gradient(135deg, #00A8E8, #003459);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.95rem;
          border: 2px solid rgba(0, 168, 232, 0.3);
        }

        .user-name {
          color: #003459;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .dark .user-name {
          color: #E8F4F8;
        }

        .dropdown-menu {
          position: absolute;
          top: calc(100% + 1rem);
          right: 0;
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 16px 48px rgba(0, 0, 0, 0.18);
          overflow: hidden;
          min-width: 220px;
          animation: fadeIn 0.3s ease;
        }

        .dark .dropdown-menu {
          background: #003459;
        }

        .dropdown-menu button {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          width: 100%;
          padding: 1.125rem 1.5rem;
          background: none;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          color: inherit;
          font-size: 1rem;
          font-weight: 500;
        }

        .dropdown-menu button:hover {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        /* ============= MAIN CONTENT ============= */
        .dashboard-main {
          flex: 1;
          padding: 2.5rem;
          animation: fadeIn 0.6s ease;
        }

        /* ============= BACKDROP ============= */
        .backdrop {
          position: fixed;
          inset: 0;
          background: rgba(0, 23, 31, 0.7);
          backdrop-filter: blur(6px);
          z-index: 999;
          animation: fadeIn 0.3s ease;
        }

        /* ============= RESPONSIVE DESIGN ============= */
        @media (max-width: 768px) {
          .sidebar-wrapper {
            transform: translateX(-100%);
            transition: transform 0.3s ease;
          }

          .sidebar-wrapper.mobile-open {
            transform: translateX(0);
          }

          .mobile-close {
            display: block;
          }

          .content-wrapper {
            margin-left: 0;
          }

          .menu-toggle {
            display: block;
          }

          .top-header {
            padding: 0 1.25rem;
          }

          .header-center {
            display: none;
          }

          .header-right {
            gap: 1rem;
          }

          .user-name {
            display: none;
          }

          .current-page {
            font-size: 1.5rem;
          }

          .dashboard-main {
            padding: 1.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default CustomerLayout;