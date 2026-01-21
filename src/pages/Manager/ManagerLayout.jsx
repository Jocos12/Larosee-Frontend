import React, { useState, useEffect } from 'react';
import {
  Home, ShoppingCart, Package, Users, TrendingUp, Menu, LogOut, Sun, Moon,
  Eye, Search, Bell, Calendar, Activity, BarChart3, User, ShoppingBag, Truck, DollarSign
} from 'lucide-react';

// ============= STORAGE UTILITIES =============
const getUser = () => {
  const stored = localStorage.getItem('user');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

// ============= SIDEBAR =============
const Sidebar = ({ collapsed, setCollapsed, activePage, setActivePage, isMobile, closeMobile }) => {
  const user = getUser() || { firstName: 'Manager', lastName: '', roles: ['MANAGER'] };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'users', label: 'View Users', icon: Users },
    { id: 'active-users', label: 'Active Users', icon: Activity },
    { id: 'orders', label: 'Orders Management', icon: ShoppingCart },
    { id: 'products', label: 'Products Management', icon: Package },
    { id: 'inventory', label: 'Inventory Management', icon: Package },
    { id: 'deliveries', label: 'Delivery Management', icon: Truck },
    { id: 'sales-analytics', label: 'Sales Analytics', icon: DollarSign },
    { id: 'carts', label: 'Shopping Carts', icon: ShoppingBag },
  ];

  const handleNavClick = (id) => {
    setActivePage(id);
    if (isMobile) closeMobile();
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <div className="logo-wrapper">
          <img src="/images/logo.jpeg" alt="La Rosée Logo" className="logo-image" />
        </div>
      </div>

      <div className="user-profile">
        <div className="user-avatar">
          {user.firstName?.[0] || 'M'}{user.lastName?.[0] || ''}
        </div>
        {!collapsed && (
          <div className="user-info">
            <h4>{user.firstName} {user.lastName}</h4>
            <p className="user-role">MANAGER</p>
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
const Header = ({ onMenuClick, theme, toggleTheme, currentPage, onLogout }) => {
  const user = getUser() || { firstName: 'Manager' };
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
    if (onLogout) onLogout();
  };

  const pageTitle = {
    dashboard: 'Manager Dashboard',
    users: 'All Users',
    'active-users': 'Active Users',
    orders: 'Orders Management',
    products: 'Products Management',
    inventory: 'Inventory Management',
    deliveries: 'Delivery Management',
    'sales-analytics': 'Sales Analytics',
    carts: 'Shopping Carts'
  };

  return (
    <header className="top-header">
      <div className="header-left">
        <button className="menu-toggle" onClick={onMenuClick}>
          <Menu size={24} />
        </button>
        <h1 className="current-page">{pageTitle[currentPage] || 'Manager Dashboard'}</h1>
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
          <span className="notification-badge">2</span>
        </button>

        <div className="user-dropdown">
          <button className="user-trigger" onClick={() => setShowMenu(!showMenu)}>
            <div className="avatar-small">
              {user.firstName?.[0] || 'M'}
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

// ============= MAIN MANAGER LAYOUT COMPONENT =============
const ManagerLayout = ({ children, activePage = 'dashboard', onPageChange }) => {
  const [theme, setTheme] = useState('light');
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(activePage);

  useEffect(() => {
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

  useEffect(() => {
    if (onPageChange) {
      onPageChange(currentPage);
    }
  }, [currentPage, onPageChange]);

  const handlePageChange = (page) => {
    setCurrentPage(page);
    // Naviguer vers la page appropriée
    switch (page) {
      case 'dashboard':
        window.location.href = '/manager/dashboard';
        break;
      case 'orders':
        window.location.href = '/manager/orders';
        break;
      case 'products':
        window.location.href = '/manager/products';
        break;
      case 'inventory':
        window.location.href = '/manager/inventory';
        break;
      case 'deliveries':
        window.location.href = '/manager/deliveries';
        break;
      case 'sales-analytics':
        window.location.href = '/manager/sales-analytics';
        break;
      case 'carts':
        window.location.href = '/manager/carts';
        break;
      case 'users':
  window.location.href = '/manager/users';
  break;
      case 'active-users':
        window.location.href = '/manager/active-users';
        break;
      default:
        window.location.href = '/manager/dashboard';
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <div className={`app-container ${theme}`}>
      {isMobile && mobileOpen && <div className="backdrop" onClick={() => setMobileOpen(false)} />}

      <div className={`sidebar-wrapper ${mobileOpen ? 'mobile-open' : ''}`}>
        <Sidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          activePage={currentPage}
          setActivePage={handlePageChange}
          isMobile={isMobile}
          closeMobile={() => setMobileOpen(false)}
        />
      </div>

      <div className={`content-wrapper ${collapsed && !isMobile ? 'sidebar-collapsed' : ''}`}>
        <Header
          onMenuClick={() => setMobileOpen(true)}
          theme={theme}
          toggleTheme={toggleTheme}
          currentPage={currentPage}
        />
        <main className="dashboard-main">
          {children}
        </main>
      </div>

      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; overflow-x: hidden; }
        
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(-30px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-15px); } }
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.05); opacity: 0.8; } }
        @keyframes wave { 0% { transform: translateX(0) translateY(0); } 50% { transform: translateX(-25%) translateY(-10px); } 100% { transform: translateX(-50%) translateY(0); } }
        @keyframes rotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        
        .app-container { min-height: 100vh; display: flex; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        .app-container.light { background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%); color: #00171F; }
        .app-container.dark { background: linear-gradient(135deg, #001219 0%, #003459 50%, #005F73 100%); color: #F0F7FA; }
        
        .sidebar { width: 280px; height: 100vh; position: fixed; top: 0; left: 0; background: linear-gradient(180deg, #00A8E8 0%, #007EA7 50%, #003459 100%); color: #fff; display: flex; flex-direction: column; box-shadow: 8px 0 40px rgba(0, 168, 232, 0.25); transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); z-index: 1000; overflow: hidden; }
        .sidebar.collapsed { width: 85px; }
        .sidebar-header { padding: 1.5rem; border-bottom: 1px solid rgba(255, 255, 255, 0.12); position: relative; z-index: 1; display: flex; justify-content: center; align-items: center; }
        .logo-wrapper { display: flex; align-items: center; justify-content: center; width: 100%; }
        .logo-image { width: 100%; max-width: 200px; height: auto; object-fit: contain; background: rgba(255, 255, 255, 0.95); padding: 12px 20px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15); animation: float 4s ease-in-out infinite; }
        
        .user-profile { padding: 1.5rem; display: flex; align-items: center; gap: 1rem; border-bottom: 1px solid rgba(255, 255, 255, 0.12); position: relative; z-index: 1; }
        .user-avatar { width: 50px; height: 50px; border-radius: 50%; background: linear-gradient(135deg, #E8F4F8 0%, #A5D8FF 100%); color: #003459; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem; flex-shrink: 0; box-shadow: 0 4px 16px rgba(255, 255, 255, 0.3); border: 3px solid rgba(255, 255, 255, 0.4); animation: pulse 2s ease-in-out infinite; }
        .user-info h4 { font-size: 1rem; font-weight: 600; margin-bottom: 0.25rem; }
        .user-role { font-size: 0.8rem; opacity: 0.85; font-weight: 300; }
        
        .navigation { flex: 1; padding: 1rem 0; overflow-y: auto; position: relative; z-index: 1; }
        .navigation::-webkit-scrollbar { width: 6px; }
        .navigation::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.25); border-radius: 3px; }
        .navigation ul { list-style: none; }
        .navigation li { animation: slideIn 0.5s ease both; }
        
        .nav-item { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.5rem; color: rgba(255, 255, 255, 0.85); background: none; border: none; border-left: 3px solid transparent; width: 100%; text-align: left; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-size: 0.9rem; position: relative; overflow: hidden; }
        .nav-item span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 180px; }
        .nav-item::before { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 0; background: rgba(255, 255, 255, 0.12); transition: width 0.3s ease; }
        .nav-item:hover::before { width: 100%; }
        .nav-item:hover { color: #fff; transform: translateX(6px); }
        .nav-item.active { background: rgba(255, 255, 255, 0.18); color: #fff; border-left-color: #E8F4F8; font-weight: 600; }
        .active-indicator { position: absolute; right: 1rem; width: 6px; height: 6px; border-radius: 50%; background: #E8F4F8; box-shadow: 0 0 12px #E8F4F8; animation: pulse 1.5s ease-in-out infinite; }
        
        .sidebar.collapsed .logo-wrapper, .sidebar.collapsed .user-info, .sidebar.collapsed .nav-item span { display: none; }
        .sidebar.collapsed .sidebar-header, .sidebar.collapsed .user-profile, .sidebar.collapsed .nav-item { justify-content: center; }
        
        .sidebar-footer { padding: 1rem; border-top: 1px solid rgba(255, 255, 255, 0.12); position: relative; z-index: 1; }
        .collapse-button { display: flex; align-items: center; gap: 0.75rem; padding: 0.875rem; background: rgba(255, 255, 255, 0.12); border: none; border-radius: 12px; color: #fff; cursor: pointer; width: 100%; justify-content: center; transition: all 0.3s ease; font-weight: 500; }
        .collapse-button:hover { background: rgba(255, 255, 255, 0.22); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); }
        
        .top-header { height: 80px; background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(12px); border-bottom: 1px solid rgba(0, 168, 232, 0.15); display: flex; align-items: center; justify-content: space-between; padding: 0 2.5rem; position: sticky; top: 0; z-index: 100; box-shadow: 0 4px 24px rgba(0, 168, 232, 0.08); }
        .dark .top-header { background: rgba(0, 52, 89, 0.95); border-color: rgba(0, 168, 232, 0.25); }
        
        .header-left, .header-right { display: flex; align-items: center; gap: 1.5rem; }
        .menu-toggle { display: none; background: none; border: none; cursor: pointer; color: #003459; transition: all 0.3s ease; padding: 0.5rem; border-radius: 10px; }
        .menu-toggle:hover { background: rgba(0, 168, 232, 0.1); color: #00A8E8; }
        .dark .menu-toggle { color: #E8F4F8; }
        
        .current-page { font-size: 1.15rem; font-weight: 700; background: linear-gradient(135deg, #00A8E8 0%, #003459 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        
        .header-center { flex: 1; max-width: 600px; margin: 0 2rem; }
        .search-container { position: relative; width: 100%; }
        .search-container svg { position: absolute; left: 1.25rem; top: 50%; transform: translateY(-50%); color: #007EA7; }
        .search-container input { width: 100%; padding: 1rem 1.25rem 1rem 3.5rem; border: 2px solid rgba(0, 168, 232, 0.2); border-radius: 14px; background: rgba(232, 244, 248, 0.5); font-size: 1rem; transition: all 0.3s ease; color: #003459; }
        .search-container input::placeholder { color: #007EA7; opacity: 0.6; }
        .search-container input:focus { outline: none; border-color: #00A8E8; background: #fff; box-shadow: 0 6px 24px rgba(0, 168, 232, 0.15); }
        .dark .search-container input { background: rgba(0, 52, 89, 0.6); border-color: rgba(0, 168, 232, 0.3); color: #E8F4F8; }
        
        .action-button { position: relative; background: none; border: none; padding: 0.75rem; border-radius: 12px; cursor: pointer; color: #003459; transition: all 0.3s ease; }
        .action-button:hover { background: rgba(0, 168, 232, 0.12); color: #00A8E8; transform: translateY(-2px); }
        .dark .action-button { color: #E8F4F8; }
        .dark .action-button:hover { background: rgba(0, 168, 232, 0.2); }
        
        .notification-button .notification-badge { position: absolute; top: 6px; right: 6px; background: linear-gradient(135deg, #FF6B6B, #EE5A6F); color: #fff; font-size: 0.7rem; width: 22px; height: 22px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 700; border: 2px solid #fff; animation: pulse 2s ease-in-out infinite; }
        
        .user-dropdown { position: relative; }
        .user-trigger { display: flex; align-items: center; gap: 0.875rem; background: none; border: none; cursor: pointer; padding: 0.625rem 1rem; border-radius: 14px; transition: all 0.3s ease; }
        .user-trigger:hover { background: rgba(0, 168, 232, 0.1); }
        .dark .user-trigger:hover { background: rgba(0, 168, 232, 0.2); }
        
        .avatar-small { width: 42px; height: 42px; border-radius: 50%; background: linear-gradient(135deg, #00A8E8, #003459); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 0.95rem; border: 2px solid rgba(0, 168, 232, 0.3); }
        .user-name { color: #003459; font-weight: 600; font-size: 0.95rem; }
        .dark .user-name { color: #E8F4F8; }
        
        .dropdown-menu { position: absolute; top: calc(100% + 1rem); right: 0; background: #fff; border-radius: 14px; box-shadow: 0 16px 48px rgba(0, 0, 0, 0.18); overflow: hidden; min-width: 220px; animation: fadeIn 0.3s ease; }
        .dark .dropdown-menu { background: #003459; }
        .dropdown-menu button { display: flex; align-items: center; gap: 0.875rem; width: 100%; padding: 1.125rem 1.5rem; background: none; border: none; cursor: pointer; transition: all 0.3s ease; color: inherit; font-size: 1rem; font-weight: 500; }
        .dropdown-menu button:hover { background: rgba(0, 168, 232, 0.1); color: #00A8E8; }
        
        .content-wrapper { flex: 1; margin-left: 280px; transition: margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1); display: flex; flex-direction: column; min-height: 100vh; }
        .content-wrapper.sidebar-collapsed { margin-left: 85px; }
        
        .dashboard-main { flex: 1; padding: 2.5rem; animation: fadeIn 0.6s ease; }
        
        .backdrop { position: fixed; inset: 0; background: rgba(0, 23, 31, 0.7); backdrop-filter: blur(6px); z-index: 999; animation: fadeIn 0.3s ease; }
        
        @media (max-width: 768px) {
          .sidebar { transform: translateX(-100%); }
          .sidebar-wrapper.mobile-open .sidebar { transform: translateX(0); }
          .content-wrapper { margin-left: 0; }
          .content-wrapper.sidebar-collapsed { margin-left: 0; }
          .menu-toggle { display: block; }
          .top-header { padding: 0 1.25rem; }
          .header-center { display: none; }
          .header-right { gap: 1rem; }
          .user-name { display: none; }
          .current-page { font-size: 1.1rem; }
          .dashboard-main { padding: 1.5rem; }
        }
        
        @media (max-width: 480px) {
          .current-page { font-size: 1.15rem; }
          .dashboard-main { padding: 1rem; }
        }
      `}</style>
    </div>
  );
};

export default ManagerLayout;