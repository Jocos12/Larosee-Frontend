import React, { useState, useEffect } from 'react';

import ManagerOrder from './ManagerOrder'; // Ajoute cette ligne après les autres imports
import {
  Home, ShoppingCart, Package, Users, TrendingUp, Menu, LogOut, Sun, Moon,
  Eye, Search, Bell, Calendar, Activity, BarChart3, User, ShoppingBag, Info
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

const getToken = () => localStorage.getItem('token');

// ============= API SERVICE =============
const API_BASE_URL = 'http://localhost:8080/api';

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = getToken();
    if (!token) throw new Error('Authentication required');

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      throw new Error('Authentication failed');
    }
    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    return response;
  },

  // Users (Read-only)
  getAllUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
    return response.json();
  },

  getActiveUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/active`);
    return response.json();
  },

  searchUsers: async (keyword) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/search?keyword=${keyword}`);
    return response.json();
  },

  getUserById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`);
    return response.json();
  },

  // Carts (Read-only)
  getAllCarts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart`);
    return response.json();
  },

  getCart: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`);
    return response.json();
  },

  getCartSummary: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/summary`);
    return response.json();
  }
};

// ============= SIDEBAR =============
const Sidebar = ({ collapsed, setCollapsed, activePage, setActivePage, isMobile, closeMobile }) => {
  const user = getUser() || { firstName: 'Manager', lastName: '', roles: ['MANAGER'] };
  
const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'users', label: 'View Users', icon: Users },
  { id: 'active-users', label: 'Active Users', icon: Activity },

  { id: 'carts', label: 'Shopping Carts', icon: ShoppingCart },
  { id: 'cart-summary', label: 'Cart Analytics', icon: BarChart3 },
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
const Header = ({ onMenuClick, theme, toggleTheme, currentPage }) => {
  const user = getUser() || { firstName: 'Manager' };
  const [showMenu, setShowMenu] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

const pageTitle = {
  dashboard: 'Manager Dashboard',
  users: 'All Users',
  'active-users': 'Active Users',

  carts: 'Shopping Carts',
  'cart-summary': 'Cart Analytics'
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

// ============= DASHBOARD PAGE =============
const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCarts: 0,
    totalCartValue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const [usersRes, activeUsersRes, cartsRes] = await Promise.allSettled([
          apiService.getAllUsers(),
          apiService.getActiveUsers(),
          apiService.getAllCarts()
        ]);

        const users = usersRes.status === 'fulfilled' ? (usersRes.value || []) : [];
        const activeUsers = activeUsersRes.status === 'fulfilled' ? (activeUsersRes.value || []) : [];
        const carts = cartsRes.status === 'fulfilled' ? (Array.isArray(cartsRes.value) ? cartsRes.value : []) : [];

        const totalCartValue = carts.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);

        setStats({
          totalUsers: users.length,
          activeUsers: activeUsers.length,
          totalCarts: carts.length,
          totalCartValue
        });
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="water-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, color: '#00A8E8' },
    { title: 'Active Users', value: stats.activeUsers, icon: Activity, color: '#007EA7' },
    { title: 'Shopping Carts', value: stats.totalCarts, icon: ShoppingCart, color: '#003459' },
    { title: 'Total Cart Value', value: `${stats.totalCartValue.toLocaleString()} FCFA`, icon: TrendingUp, color: '#00171F' }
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
            <h1 className="welcome-title">Manager Dashboard 👔</h1>
            <p className="welcome-subtitle">Monitor users and shopping carts</p>
          </div>
          <button className="date-button">
            <Calendar size={18} />
            <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </button>
        </div>
      </div>

      <div className="stats-container">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="stat-box" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15` }}>
                <Icon size={28} style={{ color: stat.color }} />
              </div>
              <div className="stat-details">
                <p className="stat-label">{stat.title}</p>
                <h3 className="stat-value">{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className="content-section">
        <div className="data-card">
          <div className="card-top">
            <h3 className="card-title">Quick Actions</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', padding: '1rem' }}>
            <button className="action-card" style={{ background: 'linear-gradient(135deg, #00A8E8 0%, #007EA7 100%)', color: 'white', border: 'none', padding: '1.5rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Users size={24} />
              <span>View All Users</span>
            </button>
            <button className="action-card" style={{ background: 'linear-gradient(135deg, #007EA7 0%, #003459 100%)', color: 'white', border: 'none', padding: '1.5rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <ShoppingCart size={24} />
              <span>View Carts</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};

// ============= USERS PAGE =============
const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const data = await apiService.getAllUsers();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error:', err);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(user =>
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="loading-screen"><div className="water-spinner"></div></div>;

  return (
    <main className="dashboard-main">
      <div className="page-heading">
        <h2>All Users ({filteredUsers.length})</h2>
        <p>View and monitor all registered users</p>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <div className="search-container" style={{ maxWidth: '500px' }}>
          <Search size={20} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="data-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(user => (
              <tr key={user.id}>
                <td><strong>#{user.id}</strong></td>
                <td>{user.firstName} {user.lastName}</td>
                <td>{user.email}</td>
                <td>
                  <span className="status-pill status-completed">
                    {Array.isArray(user.roles) && user.roles.length > 0
                      ? (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0]?.name || 'USER')
                      : 'USER'}
                  </span>
                </td>
                <td>
                  <span className={`status-pill ${user.isActive ? 'status-completed' : 'status-cancelled'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td>
                  <button className="btn-icon" title="View Details">
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// ============= ACTIVE USERS PAGE =============
const ActiveUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActiveUsers = async () => {
      try {
        setLoading(true);
        const data = await apiService.getActiveUsers();
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error:', err);
        setUsers([]);
      } finally {
        setLoading(false);
      }
    };
    fetchActiveUsers();
  }, []);

  if (loading) return <div className="loading-screen"><div className="water-spinner"></div></div>;

  return (
    <main className="dashboard-main">
      <div className="page-heading">
        <h2>Active Users ({users.length})</h2>
        <p>Currently active user accounts</p>
      </div>

      <div className="data-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td><strong>#{user.id}</strong></td>
                <td>{user.firstName} {user.lastName}</td>
                <td>{user.email}</td>
                <td>
                  <span className="status-pill status-completed">
                    {Array.isArray(user.roles) && user.roles.length > 0
                      ? (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0]?.name || 'USER')
                      : 'USER'}
                  </span>
                </td>
                <td>
                  <button className="btn-icon" title="View Details">
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// ============= CARTS PAGE =============
const CartsPage = () => {
  const [carts, setCarts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCarts = async () => {
      try {
        setLoading(true);
        const data = await apiService.getAllCarts();
        setCarts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Error:', err);
        setCarts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCarts();
  }, []);

  if (loading) return <div className="loading-screen"><div className="water-spinner"></div></div>;

  return (
    <main className="dashboard-main">
      <div className="page-heading">
        <h2>Shopping Carts ({carts.length})</h2>
        <p>Monitor all active shopping carts</p>
      </div>

      <div className="data-card">
        <table className="data-table">
          <thead>
            <tr>
              <th>Cart ID</th>
              <th>User ID</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {carts.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem' }}>No carts found</td></tr>
            ) : (
              carts.map(cart => (
                <tr key={cart.id}>
                  <td><strong>#{cart.id}</strong></td>
                  <td>#{cart.userId}</td>
                  <td>{cart.totalItems || 0} items</td>
                  <td><strong>{(cart.totalAmount || 0).toLocaleString()} FCFA</strong></td>
                  <td>
                    <button className="btn-icon" title="View Details">
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// ============= CART ANALYTICS PAGE =============
const CartAnalyticsPage = () => {
  const [analytics, setAnalytics] = useState({
    totalCarts: 0,
    totalValue: 0,
    avgValue: 0,
    totalItems: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const carts = await apiService.getAllCarts();
        const cartsArray = Array.isArray(carts) ? carts : [];

        const totalValue = cartsArray.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);
        const totalItems = cartsArray.reduce((sum, cart) => sum + (cart.totalItems || 0), 0);

        setAnalytics({
          totalCarts: cartsArray.length,
          totalValue,
          avgValue: cartsArray.length > 0 ? totalValue / cartsArray.length : 0,
          totalItems
        });
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  if (loading) return <div className="loading-screen"><div className="water-spinner"></div></div>;

  const statCards = [
    { title: 'Total Carts', value: analytics.totalCarts, icon: ShoppingCart, color: '#00A8E8' },
    { title: 'Total Value', value: `${analytics.totalValue.toLocaleString()} FCFA`, icon: TrendingUp, color: '#007EA7' },
    { title: 'Average Cart', value: `${Math.round(analytics.avgValue).toLocaleString()} FCFA`, icon: BarChart3, color: '#003459' },
    { title: 'Total Items', value: analytics.totalItems, icon: Package, color: '#00171F' }
  ];

  return (
    <main className="dashboard-main">
      <div className="page-heading">
        <h2>Cart Analytics</h2>
        <p>Shopping cart statistics and insights</p>
      </div>

      <div className="stats-container">
        {statCards.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className="stat-box" style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15` }}>
                <Icon size={28} style={{ color: stat.color }} />
              </div>
              <div className="stat-details">
                <p className="stat-label">{stat.title}</p>
                <h3 className="stat-value">{stat.value}</h3>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
};

// ============= MAIN APP =============
export default function ManagerLayout() {
  const [theme, setTheme] = useState('light');
  const [collapsed, setCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');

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


  const renderPage = () => {
  switch (activePage) {
    case 'dashboard': return <DashboardPage />;
    case 'users': return <UsersPage />;
    case 'active-users': return <ActiveUsersPage />;
    case 'orders': return <ManagerOrder />; // Ajoute cette ligne
    case 'carts': return <CartsPage />;
    case 'cart-summary': return <CartAnalyticsPage />;
    default: return <DashboardPage />;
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
        <Header
          onMenuClick={() => setMobileOpen(true)}
          theme={theme}
          toggleTheme={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
          currentPage={activePage}
        />
        {renderPage()}
      </div>

      <style>{`
        /* Use the exact same styles from your Dashboard.js */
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
        
        .loading-screen { height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2rem; }
        .water-spinner { width: 60px; height: 60px; border: 4px solid transparent; border-top-color: #00A8E8; border-right-color: #007EA7; border-radius: 50%; animation: rotate 1s linear infinite; }
        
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
        
        .nav-item { display: flex; align-items: center; gap: 1rem; padding: 1rem 1.5rem; color: rgba(255, 255, 255, 0.85); background: none; border: none; border-left: 3px solid transparent; width: 100%; text-align: left; cursor: pointer; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); font-size: 0.95rem; position: relative; overflow: hidden; }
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
        
        .current-page { font-size: 1.75rem; font-weight: 700; background: linear-gradient(135deg, #00A8E8 0%, #003459 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        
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
        
        .hero-banner { background: linear-gradient(135deg, #00A8E8 0%, #007EA7 50%, #003459 100%); border-radius: 24px; padding: 3rem; color: #fff; margin-bottom: 2.5rem; position: relative; overflow: hidden; box-shadow: 0 12px 48px rgba(0, 168, 232, 0.35); }
        .banner-overlay { position: absolute; inset: 0; background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.15), transparent 60%); pointer-events: none; }
        .banner-waves { position: absolute; bottom: 0; left: 0; width: 100%; height: 150px; overflow: hidden; }
        .wave { position: absolute; bottom: 0; left: 0; width: 200%; height: 100%; background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120"><path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="%23ffffff" fill-opacity="0.1"></path></svg>') repeat-x; animation: wave 25s linear infinite; }
        .wave-1 { animation-duration: 25s; opacity: 0.5; }
        .wave-2 { animation-duration: 20s; opacity: 0.3; animation-delay: -5s; }
        .wave-3 { animation-duration: 30s; opacity: 0.2; animation-delay: -10s; }
        
        .banner-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 2rem; position: relative; z-index: 1; }
        .welcome-content { animation: slideIn 0.6s ease; }
        .welcome-title { font-size: 2.5rem; margin-bottom: 0.75rem; font-weight: 800; text-shadow: 0 2px 12px rgba(0, 0, 0, 0.15); }
        .welcome-subtitle { font-size: 1.125rem; opacity: 0.95; }
        
        .date-button { display: flex; align-items: center; gap: 0.875rem; background: rgba(255, 255, 255, 0.95); color: #003459; border: none; padding: 1rem 2rem; border-radius: 14px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: all 0.3s ease; box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15); font-size: 1rem; }
        .date-button:hover { transform: translateY(-4px); box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2); }
        
        .stats-container { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; margin-bottom: 2.5rem; }
        .stat-box { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(12px); border-radius: 20px; padding: 2rem; box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12); transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1); position: relative; overflow: hidden; animation: fadeIn 0.6s ease both; display: flex; gap: 1.5rem; align-items: flex-start; }
        .dark .stat-box { background: rgba(0, 52, 89, 0.8); }
        .stat-box:hover { transform: translateY(-8px); box-shadow: 0 16px 48px rgba(0, 168, 232, 0.25); }
        
        .stat-icon-wrapper { width: 64px; height: 64px; border-radius: 16px; display: flex; align-items: center; justify-content: center; transition: all 0.3s ease; flex-shrink: 0; }
        .stat-box:hover .stat-icon-wrapper { transform: scale(1.1) rotate(5deg); }
        
        .stat-details { flex: 1; }
        .stat-label { font-size: 0.95rem; color: #007EA7; margin-bottom: 0.5rem; font-weight: 500; }
        .dark .stat-label { color: #A5D8FF; }
        .stat-value { font-size: 2.25rem; font-weight: 800; margin-bottom: 0.75rem; background: linear-gradient(135deg, #00A8E8, #003459); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        
        .content-section { display: grid; gap: 2rem; }
        .data-card { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(12px); border-radius: 20px; padding: 2.5rem; box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12); animation: fadeIn 0.6s ease 0.4s both; }
        .dark .data-card { background: rgba(0, 52, 89, 0.8); }
        
        .card-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; }
        .card-title { font-size: 1.5rem; font-weight: 700; color: #003459; }
        .dark .card-title { color: #E8F4F8; }
        
        .data-table { width: 100%; border-collapse: collapse; }
        .data-table th { text-align: left; padding: 1.25rem; font-weight: 700; color: #007EA7; font-size: 0.9rem; border-bottom: 2px solid rgba(0, 168, 232, 0.15); white-space: nowrap; background: rgba(232, 244, 248, 0.5); text-transform: uppercase; letter-spacing: 0.5px; }
        .dark .data-table th { border-color: rgba(0, 168, 232, 0.25); background: rgba(0, 52, 89, 0.5); color: #A5D8FF; }
        .data-table td { padding: 1.25rem; border-bottom: 1px solid rgba(0, 168, 232, 0.08); color: #003459; }
        .dark .data-table td { border-color: rgba(0, 168, 232, 0.15); color: #D4EAF2; }
        .data-table tbody tr { transition: all 0.3s ease; }
        .data-table tbody tr:hover { background: rgba(0, 168, 232, 0.06); transform: scale(1.01); }
        .dark .data-table tbody tr:hover { background: rgba(0, 168, 232, 0.12); }
        
        .status-pill { padding: 0.5rem 1.125rem; border-radius: 24px; font-size: 0.85rem; font-weight: 700; display: inline-block; text-transform: capitalize; }
        .status-completed { background: linear-gradient(135deg, #D1FAE5, #A7F3D0); color: #059669; }
        .status-cancelled { background: linear-gradient(135deg, #FEE2E2, #FECACA); color: #DC2626; }
        
        .btn-icon { background: rgba(255, 255, 255, 0.95); backdrop-filter: blur(12px); border: 2px solid rgba(0, 168, 232, 0.2); padding: 0.75rem; border-radius: 12px; cursor: pointer; color: #007EA7; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0, 168, 232, 0.08); }
        .btn-icon:hover { border-color: #00A8E8; color: #00A8E8; background: rgba(232, 244, 248, 0.95); transform: translateY(-3px); box-shadow: 0 6px 16px rgba(0, 168, 232, 0.2); }
        
        .page-heading { margin-bottom: 2.5rem; animation: fadeIn 0.6s ease; }
        .page-heading h2 { font-size: 2.5rem; font-weight: 800; margin-bottom: 0.75rem; background: linear-gradient(135deg, #00A8E8, #003459); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .page-heading p { color: #007EA7; font-size: 1.125rem; }
        
        .backdrop { position: fixed; inset: 0; background: rgba(0, 23, 31, 0.7); backdrop-filter: blur(6px); z-index: 999; animation: fadeIn 0.3s ease; }
        
        @media (max-width: 1200px) {
          .header-center { max-width: 450px; }
        }
        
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
          .current-page { font-size: 1.5rem; }
          .dashboard-main { padding: 1.5rem; }
          .hero-banner { padding: 2rem; }
          .welcome-title { font-size: 2rem; }
          .welcome-subtitle { font-size: 1rem; }
          .stats-container { grid-template-columns: 1fr; }
          .date-button { width: 100%; justify-content: center; }
          .data-card { padding: 1.5rem; }
        }
        
        @media (max-width: 480px) {
          .stat-value { font-size: 1.875rem; }
          .stat-box { flex-direction: column; }
          .data-table th, .data-table td { padding: 1rem 0.75rem; font-size: 0.875rem; }
        }
      `}</style>
    </div>
  );
}