import React, { useState, useEffect } from 'react';
import Orders from './Orders';
import ProductsManagement from './Products';
import OrderItemsManagement from './OrderItemsManagement';
import UsersManagement from './Users';
import CartManagement from './CartManagement';
import CategoryManagement from './CategoryManagement';
import DeliveryManagement from './DeliveryManagement';
import SalesAnalytics from './SalesAnalytics';
import ReviewManagement from './Review';
import PaymentManagement from './Payments';
import NotificationManagement from './Notification';
import InventoryMovementManagement from './Inventory';
import DiscountManagement from './Discount';



import {
  Home, ShoppingCart, Package, Users, TrendingUp, Settings as SettingsIcon,
  ArrowUp, Calendar, Bell, Search, Menu, LogOut, Sun, Moon, Plus, Filter,
  Edit, Trash2, Eye, X, Check, FolderTree, Truck, BarChart3,
  Star, CreditCard, Activity, Tag
} from 'lucide-react';

import { analyticsService, orderService, productService, userService } from '../services/api';

// ============= AUTH & STORAGE =============
const getUser = () => {
  const stored = window.storage?.getItem?.('user') || localStorage.getItem('user');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

const getToken = () => {
  return window.storage?.getItem?.('token') || localStorage.getItem('token');
};

const setStorageItem = (key, value) => {
  if (window.storage?.setItem) {
    window.storage.setItem(key, value);
  } else {
    localStorage.setItem(key, value);
  }
};

const removeStorageItem = (key) => {
  if (window.storage?.removeItem) {
    window.storage.removeItem(key);
  } else {
    localStorage.removeItem(key);
  }
};

// ============= SIDEBAR =============
const Sidebar = ({ collapsed, setCollapsed, activePage, setActivePage, isMobile, closeMobile }) => {
  const user = getUser() || { firstName: 'User', lastName: '', roles: [] };
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'order-items', label: 'Order Items', icon: Package },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'carts', label: 'Shopping Carts', icon: ShoppingCart },
    { id: 'deliveries', label: 'Deliveries', icon: Truck },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'inventory', label: 'Inventory', icon: Activity },
    { id: 'discounts', label: 'Discounts', icon: Tag },
    { id: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  const handleNavClick = (id) => {
    setActivePage(id);
    if (isMobile) closeMobile();
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
<div className="sidebar-header">
  <div className="logo-wrapper">
    <img 
      src="/images/logo.jpeg" 
      alt="La Rosée Logo" 
      className="logo-image"
    />
  </div>
</div>

      <div className="user-profile">
        <div className="user-avatar">
          {user.firstName?.[0] || 'U'}{user.lastName?.[0] || ''}
        </div>
        {!collapsed && (
          <div className="user-info">
            <h4>{user.firstName} {user.lastName}</h4>
            <p className="user-role">
              {Array.isArray(user.roles) && user.roles.length > 0
                ? (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0]?.name || 'User')
                : 'User'}
            </p>
          </div>
        )}
      </div>

      <nav className="navigation">
        <ul>
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.id} style={{ animationDelay: `${index * 0.05}s` }}>
                <button
                  className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                  {activePage === item.id && <div className="active-indicator" />}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {!isMobile && (
        <div className="sidebar-footer">
          <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}>
            <Menu size={20} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </div>
  );
};

// ============= HEADER =============
const Header = ({ onMenuClick, theme, toggleTheme, currentPage }) => {
  const user = getUser() || { firstName: 'User', lastName: '' };
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    removeStorageItem('token');
    removeStorageItem('refreshToken');
    removeStorageItem('user');
    window.location.href = '/login';
  };

  const pageTitle = {
    dashboard: 'Dashboard',
    orders: 'Orders Management',
    'order-items': 'Order Items Management',
    carts: 'Shopping Carts Management',
    categories: 'Categories Management',
    deliveries: 'Deliveries Management',
    products: 'Products Management',
    customers: 'Customers Management',
    payments: 'Payment Management',
    reviews: 'Review Management',
    notifications: 'Notification Management',
    inventory: 'Inventory Movement Management',
    discounts: 'Discount Management',
    analytics: 'Sales Analytics',
    settings: 'Settings'
  };

  return (
    <header className="top-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <h1 className="current-page">{pageTitle[currentPage] || 'Dashboard'}</h1>
      </div>

      <div className="header-center">
        <div className="search-container">
          <Search size={20} />
          <input type="text" placeholder="Search..." />
        </div>
      </div>

      <div className="header-right">
        <button className="action-button" onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button className="action-button notification-button">
          <Bell size={20} />
          <span className="notification-badge">3</span>
        </button>

        <div className="user-dropdown">
          <button className="user-trigger" onClick={() => setShowMenu(!showMenu)}>
            <div className="avatar-small">
              {user.firstName?.[0] || 'U'}{user.lastName?.[0] || ''}
            </div>
            <span className="user-name">{user.firstName}</span>
          </button>
          {showMenu && (
            <div className="dropdown-menu">
              <button onClick={handleLogout}>
                <LogOut size={18} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// ============= DASHBOARD PAGE =============
const DashboardPage = () => {
  const [data, setData] = useState({
    stats: { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, avgOrderValue: 0 },
    analytics: [],
    orders: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [todayRes, salesRes, ordersRes] = await Promise.allSettled([
          analyticsService.getTodaySummary(),
          analyticsService.getSalesReport(),
          orderService.getAllOrders({ size: 5 })
        ]);

        let stats = { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, avgOrderValue: 0 };
        if (todayRes.status === 'fulfilled' && todayRes.value?.data) {
          stats = todayRes.value.data;
        }

        let analytics = [];
        if (salesRes.status === 'fulfilled' && salesRes.value?.data) {
          const salesData = salesRes.value.data;
          if (Array.isArray(salesData)) analytics = salesData;
          else if (salesData.analytics) analytics = salesData.analytics;
        }

        let orders = [];
        if (ordersRes.status === 'fulfilled' && ordersRes.value?.data) {
          const ordersData = ordersRes.value.data;
          orders = ordersData.content || ordersData.data || ordersData || [];
        }

        setData({ stats, analytics, orders: Array.isArray(orders) ? orders : [] });
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="water-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const stats = [
    { title: 'Total Revenue', value: `${(data.stats.totalRevenue || 0).toLocaleString()} FCFA`, change: '+12%', icon: TrendingUp, color: '#00A8E8' },
    { title: 'Orders', value: data.stats.totalOrders || 0, change: '+8%', icon: ShoppingCart, color: '#007EA7' },
    { title: 'Customers', value: data.stats.totalCustomers || 0, change: '+15%', icon: Users, color: '#003459' },
    { title: 'Avg Order Value', value: `${(data.stats.avgOrderValue || 0).toLocaleString()} FCFA`, change: '+23%', icon: Package, color: '#00171F' }
  ];

  return (
    <main className="dashboard-main">
      <div className="hero-banner">
        <div className="banner-overlay" />
        <div className="banner-waves">
          <div className="wave wave-1"></div>
          <div className="wave wave-2"></div>
          <div className="wave wave-3"></div>
        </div>
        <div className="banner-inner">
          <div className="welcome-content">
            <h1 className="welcome-title">Welcome Back! 👋</h1>
            <p className="welcome-subtitle">Here's what's happening with your business today</p>
          </div>
          <button className="date-button">
            <Calendar size={18} />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </button>
        </div>
      </div>

      <div className="stats-container">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="stat-box" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15` }}>
                <Icon size={28} style={{ color: stat.color }} />
              </div>
              <div className="stat-details">
                <p className="stat-label">{stat.title}</p>
                <h3 className="stat-value">{stat.value}</h3>
                <div className="stat-trend">
                  <ArrowUp size={16} />
                  <span>{stat.change}</span>
                </div>
              </div>
              <div className="ripple-effect" style={{ background: `${stat.color}10` }}></div>
            </div>
          );
        })}
      </div>

      <div className="content-section">
        <div className="data-card">
          <div className="card-top">
            <h3 className="card-title">Recent Orders</h3>
            <button className="action-link">View All</button>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {data.orders.length === 0 ? (
                  <tr><td colSpan="5" className="no-data">No recent orders</td></tr>
                ) : (
                  data.orders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.orderNumber || '#' + order.id}</strong></td>
                      <td>{order.customerName || order.customer?.name || 'N/A'}</td>
                      <td><strong>{(order.totalAmount || 0).toLocaleString()} FCFA</strong></td>
                      <td><span className={`status-pill status-${(order.status || '').toLowerCase()}`}>{order.status}</span></td>
                      <td>{new Date(order.createdAt || order.date).toLocaleDateString()}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
};

// ============= OTHER PAGES =============
const OrdersPage = () => <Orders />;
const ProductsPage = () => <ProductsManagement />;
const CustomersPage = () => <UsersManagement />;
const AnalyticsPage = () => <SalesAnalytics />;
const SettingsPage = () => {
  return (
    <main className="dashboard-main">
      <div className="page-heading">
        <div>
          <h2>Settings</h2>
          <p>Manage your account and application settings</p>
        </div>
      </div>
      <div className="settings-layout">
        <div className="setting-card">
          <h3>Account Settings</h3>
          <p>Update your account information and preferences</p>
        </div>
        <div className="setting-card">
          <h3>Security</h3>
          <p>Manage your password and security settings</p>
        </div>
        <div className="setting-card">
          <h3>Notifications</h3>
          <p>Configure your notification preferences</p>
        </div>
      </div>
    </main>
  );
};

// ============= MAIN APP =============
export default function DashboardApp() {
  const [theme, setTheme] = useState('light');
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    const checkAuth = () => {
      const token = getToken();
      const user = getUser();
      setIsAuthenticated(!!(token && user));
      setAuthLoading(false);
    };

    checkAuth();

    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setMobileOpen(false);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  if (authLoading) {
    return (
      <div className="auth-loading">
        <div className="water-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="auth-loading">
        <p>Please log in to continue</p>
      </div>
    );
  }

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'orders':
        return <Orders />;
      case 'order-items':
        return <OrderItemsManagement />;
      case 'products':
        return <ProductsManagement />;
      case 'categories':
        return <CategoryManagement />;
      case 'carts':
        return <CartManagement />;
      case 'deliveries':
        return <DeliveryManagement />;
      case 'customers':
        return <UsersManagement />;
      case 'payments':
        return <PaymentManagement />;
      case 'reviews':
        return <ReviewManagement />;
      case 'notifications':
        return <NotificationManagement />;
      case 'inventory':
        return <InventoryMovementManagement />;
      case 'discounts':
        return <DiscountManagement />;
      case 'analytics':
        return <SalesAnalytics />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div className={`app-container ${theme}`}>
      {isMobile && mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} />}

      <div className={`sidebar-wrapper ${mobileOpen ? 'mobile-open' : ''}`}>
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          activePage={activePage}
          setActivePage={setActivePage}
          isMobile={isMobile}
          closeMobile={() => setMobileOpen(false)}
        />
      </div>

      <div className={`content-wrapper ${collapsed && !isMobile ? 'sidebar-collapsed' : ''}`}>
        <Header onMenuClick={() => setMobileOpen(true)} theme={theme} toggleTheme={toggleTheme} currentPage={activePage} />
        {renderPage()}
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

        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-15px);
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

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rippleOut {
          0% {
            transform: scale(0.5);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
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

        /* ============= LOADING SCREENS ============= */
        .auth-loading, .loading-screen {
          height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          font-size: 1.25rem;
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

        /* ============= SIDEBAR ============= */
        .sidebar {
          width: 280px;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          background: linear-gradient(180deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
          color: #fff;
          display: flex;
          flex-direction: column;
          box-shadow: 8px 0 40px rgba(0, 168, 232, 0.25);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          z-index: 1000;
          overflow: hidden;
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

        .sidebar.collapsed {
          width: 85px;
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
  animation: float 4s ease-in-out infinite;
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
          position: relative;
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

        .sidebar.collapsed .brand-text,
        .sidebar.collapsed .user-info,
        .sidebar.collapsed .nav-item span {
          display: none;
        }

        .sidebar.collapsed .sidebar-header,
        .sidebar.collapsed .user-profile,
        .sidebar.collapsed .nav-item {
          justify-content: center;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          position: relative;
          z-index: 1;
        }

        .collapse-button {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem;
          background: rgba(255, 255, 255, 0.12);
          border: none;
          border-radius: 12px;
          color: #fff;
          cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .collapse-button:hover {
          background: rgba(255, 255, 255, 0.22);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        /* ============= HEADER ============= */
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
          transition: color 0.3s;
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

        .dark .action-button:hover {
          background: rgba(0, 168, 232, 0.2);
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

        .dark .user-trigger:hover {
          background: rgba(0, 168, 232, 0.2);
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
        .content-wrapper {
          flex: 1;
          margin-left: 280px;
          transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .content-wrapper.sidebar-collapsed {
          margin-left: 85px;
        }

        .dashboard-main {
          flex: 1;
          padding: 2.5rem;
          animation: fadeIn 0.6s ease;
        }

        /* ============= HERO BANNER ============= */
        .hero-banner {
          background: linear-gradient(135deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
          border-radius: 24px;
          padding: 3rem;
          color: #fff;
          margin-bottom: 2.5rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 12px 48px rgba(0, 168, 232, 0.35);
          animation: fadeIn 0.6s ease;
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
          animation: slideIn 0.6s ease;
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
          animation: slideIn 0.6s ease 0.2s both;
        }

        .date-button {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          background: rgba(255, 255, 255, 0.95);
          color: #003459;
          border: none;
          padding: 1rem 2rem;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
          position: relative;
          z-index: 1;
          font-size: 1rem;
        }

        .date-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        }

        /* ============= STATS CONTAINER ============= */
        .stats-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .stat-box {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          animation: fadeIn 0.6s ease both;
          display: flex;
          gap: 1.5rem;
          align-items: flex-start;
        }

        .dark .stat-box {
          background: rgba(0, 52, 89, 0.8);
        }

        .stat-box:hover {
          transform: translateY(-8px);
          box-shadow: 0 16px 48px rgba(0, 168, 232, 0.25);
        }

        .ripple-effect {
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          border-radius: 50%;
          animation: rippleOut 3s ease-in-out infinite;
          pointer-events: none;
        }

        .stat-icon-wrapper {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .stat-box:hover .stat-icon-wrapper {
          transform: scale(1.1) rotate(5deg);
        }

        .stat-details {
          flex: 1;
        }

        .stat-label {
          font-size: 0.95rem;
          color: #007EA7;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .dark .stat-label {
          color: #A5D8FF;
        }

        .stat-value {
          font-size: 2.25rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #00A8E8, #003459);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          color: #10B981;
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          padding: 0.5rem 1rem;
          border-radius: 24px;
          font-weight: 600;
          display: inline-flex;
        }

        /* ============= CONTENT SECTION ============= */
        .content-section {
          display: grid;
          gap: 2rem;
        }

        .data-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 2.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          animation: fadeIn 0.6s ease 0.4s both;
        }

        .dark .data-card {
          background: rgba(0, 52, 89, 0.8);
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .card-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #003459;
        }

        .dark .card-title {
          color: #E8F4F8;
        }

        .action-link {
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.95rem;
        }

        .action-link:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
        }

        .table-container {
          overflow-x: auto;
          border-radius: 14px;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table th {
          text-align: left;
          padding: 1.25rem;
          font-weight: 700;
          color: #007EA7;
          font-size: 0.9rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
          white-space: nowrap;
          background: rgba(232, 244, 248, 0.5);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .dark .data-table th {
          border-color: rgba(0, 168, 232, 0.25);
          background: rgba(0, 52, 89, 0.5);
          color: #A5D8FF;
        }

        .data-table td {
          padding: 1.25rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.08);
          color: #003459;
        }

        .dark .data-table td {
          border-color: rgba(0, 168, 232, 0.15);
          color: #D4EAF2;
        }

        .data-table tbody tr {
          transition: all 0.3s ease;
        }

        .data-table tbody tr:hover {
          background: rgba(0, 168, 232, 0.06);
          transform: scale(1.01);
        }

        .dark .data-table tbody tr:hover {
          background: rgba(0, 168, 232, 0.12);
        }

        .no-data {
          text-align: center;
          padding: 4rem;
          color: #007EA7;
          font-style: italic;
        }

        /* ============= STATUS PILLS ============= */
        .status-pill {
          padding: 0.5rem 1.125rem;
          border-radius: 24px;
          font-size: 0.85rem;
          font-weight: 700;
          display: inline-block;
          text-transform: capitalize;
        }

        .status-pending {
          background: linear-gradient(135deg, #FEF3C7, #FDE68A);
          color: #D97706;
        }

        .status-completed, .status-delivered {
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          color: #059669;
        }

        .status-processing, .status-confirmed {
          background: linear-gradient(135deg, #DBEAFE, #BFDBFE);
          color: #2563EB;
        }

        .status-cancelled {
          background: linear-gradient(135deg, #FEE2E2, #FECACA);
          color: #DC2626;
        }

        /* ============= SETTINGS PAGE ============= */
        .page-heading {
          margin-bottom: 2.5rem;
          animation: fadeIn 0.6s ease;
        }

        .page-heading h2 {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #00A8E8, #003459);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .page-heading p {
          color: #007EA7;
          font-size: 1.125rem;
        }

        .settings-layout {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 2rem;
        }

        .setting-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 18px;
          padding: 2.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          animation: fadeIn 0.6s ease both;
        }

        .dark .setting-card {
          background: rgba(0, 52, 89, 0.8);
        }

        .setting-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 16px 48px rgba(0, 168, 232, 0.25);
        }

        .setting-card h3 {
          margin-bottom: 1rem;
          font-size: 1.5rem;
          font-weight: 700;
          color: #003459;
        }

        .dark .setting-card h3 {
          color: #E8F4F8;
        }

        .setting-card p {
          color: #007EA7;
          font-size: 1rem;
          line-height: 1.7;
        }

        .dark .setting-card p {
          color: #A5D8FF;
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
        @media (max-width: 1200px) {
          .header-center {
            max-width: 450px;
          }
        }

        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }

          .sidebar-wrapper.mobile-open .sidebar {
            transform: translateX(0);
          }

          .content-wrapper {
            margin-left: 0;
          }

          .content-wrapper.sidebar-collapsed {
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

          .hero-banner {
            padding: 2rem;
          }

          .welcome-title {
            font-size: 2rem;
          }

          .welcome-subtitle {
            font-size: 1rem;
          }

          .stats-container {
            grid-template-columns: 1fr;
          }

          .date-button {
            width: 100%;
            justify-content: center;
          }

          .data-card {
            padding: 1.5rem;
          }

          .settings-layout {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .stat-value {
            font-size: 1.875rem;
          }

          .stat-box {
            flex-direction: column;
          }

          .data-table th, .data-table td {
            padding: 1rem 0.75rem;
            font-size: 0.875rem;
          }
        }
      `}</style>
    </div>
  );
}