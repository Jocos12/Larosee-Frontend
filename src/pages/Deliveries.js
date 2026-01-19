import React, { useState, useEffect } from 'react';
import { 
  Home, Menu, ShoppingCart, Package, Users, TrendingUp, Settings, LogOut, 
  Bell, Search, DollarSign, ArrowUp, BarChart3, Calendar, Sun, Moon
} from 'lucide-react';

// API Configuration
const API_URL = 'http://localhost:8080/api';

const api = {
  get: async (endpoint) => {
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_URL}${endpoint}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return res.json();
  }
};

// Get user from localStorage
const getUser = () => {
  const stored = localStorage.getItem('user');
  return stored ? JSON.parse(stored) : { firstName: 'John', lastName: 'Doe', roles: ['ADMIN'] };
};

// Sidebar Component
const Sidebar = ({ collapsed, setCollapsed, activePage, setActivePage, isMobile, closeMobile }) => {
  const user = getUser();

  const items = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const handleClick = (id) => {
    setActivePage(id);
    if (isMobile) closeMobile();
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-logo">
        <div className="logo-icon">💧</div>
        {!collapsed && <div className="logo-text"><h2>La Rosée</h2><p>Mineral Water</p></div>}
      </div>
      
      <div className="user-section">
        <div className="user-avatar">{user.firstName[0]}{user.lastName[0]}</div>
        {!collapsed && (
          <div className="user-details">
            <h4>{user.firstName} {user.lastName}</h4>
            <p className="user-role">{Array.isArray(user.roles) ? user.roles[0]?.name || user.roles[0] : user.roles}</p>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        <ul>
          {items.map(item => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  className={`nav-link ${activePage === item.id ? 'active' : ''}`}
                  onClick={() => handleClick(item.id)}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {!isMobile && (
        <div className="sidebar-footer">
          <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            <Menu size={20} />
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      )}
    </div>
  );
};

// Header Component
const Header = ({ onMenuClick, theme, toggleTheme }) => {
  const user = getUser();
  const [showMenu, setShowMenu] = useState(false);

  const logout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="mobile-menu-btn" onClick={onMenuClick}><Menu size={24} /></button>
        <h1>Dashboard</h1>
      </div>
      <div className="header-center">
        <div className="search-bar">
          <Search size={20} />
          <input type="text" placeholder="Search..." />
        </div>
      </div>
      <div className="header-right">
        <button className="icon-btn" onClick={toggleTheme}>
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button className="icon-btn"><Bell size={20} /><span className="badge">3</span></button>
        <div className="user-menu">
          <button className="user-btn" onClick={() => setShowMenu(!showMenu)}>
            <div className="user-avatar-sm">{user.firstName[0]}{user.lastName[0]}</div>
            <span>{user.firstName}</span>
          </button>
          {showMenu && (
            <div className="dropdown">
              <button onClick={logout}><LogOut size={18} />Logout</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

// Dashboard Page
const DashboardPage = () => {
  const [data, setData] = useState({ stats: null, analytics: [], orders: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/sales-analytics/dashboard/summary/today'),
      api.get('/sales-analytics/recent?days=7'),
      api.get('/orders?size=5')
    ]).then(([stats, analytics, orders]) => {
      setData({ stats, analytics, orders: orders.data || [] });
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading dashboard data...</div>;

  const stats = [
    { title: 'Total Sales', value: `${data.stats?.totalSales || 0} FCFA`, change: '+12%', icon: DollarSign, color: '#10b981' },
    { title: 'Orders', value: data.stats?.totalOrders || 0, change: '+8%', icon: ShoppingCart, color: '#3b82f6' },
    { title: 'Products', value: data.stats?.totalProducts || 0, change: '+15%', icon: Package, color: '#8b5cf6' },
    { title: 'Customers', value: data.stats?.newCustomers || 0, change: '+23%', icon: Users, color: '#f59e0b' }
  ];

  return (
    <main className="main-content">
      <div className="welcome-banner">
        <div>
          <h1>Welcome Back! 👋</h1>
          <p>Here's what's happening today</p>
        </div>
        <button className="primary-btn"><Calendar size={18} />{new Date().toLocaleDateString()}</button>
      </div>

      <div className="stats-grid">
        {stats.map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-header">
              <div className="stat-icon" style={{backgroundColor: `${s.color}20`}}>
                <s.icon size={24} style={{color: s.color}} />
              </div>
              <span className="trend"><ArrowUp size={14} />{s.change}</span>
            </div>
            <h3>{s.value}</h3>
            <p>{s.title}</p>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Sales Overview (Last 7 Days)</h3>
          <div className="chart">
            {data.analytics.map((d, i) => {
              const max = Math.max(...data.analytics.map(a => parseFloat(a.totalSales || 0)));
              const h = max > 0 ? (parseFloat(d.totalSales || 0) / max) * 100 : 0;
              return <div key={i} className="bar-container"><div className="bar" style={{height: `${h}%`, backgroundColor: '#3b82f6'}} /></div>;
            })}
          </div>
        </div>
        <div className="chart-card">
          <h3>Order Trends (Last 7 Days)</h3>
          <div className="chart">
            {data.analytics.map((d, i) => {
              const max = Math.max(...data.analytics.map(a => a.totalOrders || 0));
              const h = max > 0 ? ((d.totalOrders || 0) / max) * 100 : 0;
              return <div key={i} className="bar-container"><div className="bar" style={{height: `${h}%`, backgroundColor: '#10b981'}} /></div>;
            })}
          </div>
        </div>
      </div>

      <div className="table-card">
        <h3>Recent Orders</h3>
        <table>
          <thead>
            <tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {data.orders.length === 0 ? (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No orders yet</td></tr>
            ) : (
              data.orders.map(o => (
                <tr key={o.id}>
                  <td>{o.orderNumber}</td>
                  <td>{o.customerName}</td>
                  <td>{o.totalAmount} FCFA</td>
                  <td><span className={`badge-${o.status}`}>{o.status}</span></td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// Products Page
const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/products?size=50').then(res => {
      setProducts(res.data || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading products...</div>;

  return (
    <main className="main-content">
      <h1>Products</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Status</th></tr>
          </thead>
          <tbody>
            {products.length === 0 ? (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No products found</td></tr>
            ) : (
              products.map(p => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td>{p.price} FCFA</td>
                  <td>{p.stock}</td>
                  <td><span className={`badge-${p.status}`}>{p.status}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// Orders Page
const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders?size=50').then(res => {
      setOrders(res.data || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <main className="main-content">
      <h1>Orders</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {orders.length === 0 ? (
              <tr><td colSpan="5" style={{textAlign: 'center', padding: '2rem'}}>No orders found</td></tr>
            ) : (
              orders.map(o => (
                <tr key={o.id}>
                  <td>{o.orderNumber}</td>
                  <td>{o.customerName}</td>
                  <td>{o.totalAmount} FCFA</td>
                  <td><span className={`badge-${o.status}`}>{o.status}</span></td>
                  <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// Customers Page
const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users').then(customers => {
      setCustomers(customers || []);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  if (loading) return <div className="loading">Loading customers...</div>;

  return (
    <main className="main-content">
      <h1>Customers</h1>
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Status</th></tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr><td colSpan="4" style={{textAlign: 'center', padding: '2rem'}}>No customers found</td></tr>
            ) : (
              customers.map(c => (
                <tr key={c.id}>
                  <td>{c.firstName} {c.lastName}</td>
                  <td>{c.email}</td>
                  <td>{c.phoneNumber || 'N/A'}</td>
                  <td><span className={`badge-${c.active ? 'active' : 'inactive'}`}>{c.active ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

// Placeholder Pages
const AnalyticsPage = () => <main className="main-content"><h1>Analytics</h1><p>Analytics page coming soon...</p></main>;
const SettingsPage = () => <main className="main-content"><h1>Settings</h1><p>Settings page coming soon...</p></main>;

// Main App
export default function App() {
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(window.innerWidth <= 768);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');

  useEffect(() => {
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    const handleResize = () => {
      setMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setMobileOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const renderPage = () => {
    switch(activePage) {
      case 'dashboard': return <DashboardPage />;
      case 'orders': return <OrdersPage />;
      case 'products': return <ProductsPage />;
      case 'customers': return <CustomersPage />;
      case 'analytics': return <AnalyticsPage />;
      case 'settings': return <SettingsPage />;
      default: return <DashboardPage />;
    }
  };

  return (
    <div className={`app ${theme}`}>
      {mobile && mobileOpen && <div className="overlay" onClick={() => setMobileOpen(false)} />}
      <div className={`sidebar-container ${mobileOpen ? 'open' : ''}`}>
        <Sidebar 
          collapsed={collapsed} 
          setCollapsed={setCollapsed} 
          activePage={activePage}
          setActivePage={setActivePage}
          isMobile={mobile} 
          closeMobile={() => setMobileOpen(false)} 
        />
      </div>
      <div className={`main ${collapsed && !mobile ? 'collapsed' : ''}`}>
        <Header onMenuClick={() => setMobileOpen(true)} theme={theme} toggleTheme={toggleTheme} />
        {renderPage()}
      </div>
      <style>{`
        *{margin:0;padding:0;box-sizing:border-box}
        body{font-family:system-ui,-apple-system,sans-serif}
        .app{min-height:100vh;transition:background .3s,color .3s}
        .app.light{background:#f8fafc;color:#1e293b}
        .app.dark{background:#0f172a;color:#e2e8f0}
        .app.dark .header,.app.dark .stat-card,.app.dark .chart-card,.app.dark .table-card{background:#1e293b;border-color:#334155}
        .app.dark .search-bar input{background:#334155;color:#e2e8f0;border-color:#475569}
        .app.dark table{color:#e2e8f0}
        .app.dark th,.app.dark td{border-color:#334155}
        .app{display:flex}
        .sidebar-container{position:fixed;top:0;left:0;height:100vh;z-index:1000;transition:transform .3s}
        .sidebar{width:260px;height:100%;background:linear-gradient(180deg,#1e40af,#1e3a8a);color:#fff;display:flex;flex-direction:column;box-shadow:2px 0 10px rgba(0,0,0,.1)}
        .sidebar.collapsed{width:70px}
        .sidebar-logo{padding:1.5rem;display:flex;align-items:center;gap:1rem;border-bottom:1px solid rgba(255,255,255,.1)}
        .logo-icon{font-size:2rem}
        .logo-text h2{font-size:1.25rem}
        .logo-text p{font-size:.75rem;opacity:.8}
        .user-section{padding:1.5rem;display:flex;align-items:center;gap:1rem;border-bottom:1px solid rgba(255,255,255,.1)}
        .user-avatar{width:45px;height:45px;border-radius:50%;background:linear-gradient(45deg,#06b6d4,#3b82f6);display:flex;align-items:center;justify-content:center;font-weight:700;flex-shrink:0}
        .user-details h4{font-size:.95rem}
        .user-role{font-size:.75rem;opacity:.8}
        .sidebar-nav{flex:1;padding:1rem 0;overflow-y:auto}
        .sidebar-nav ul{list-style:none}
        .nav-link{display:flex;align-items:center;gap:1rem;padding:.875rem 1.5rem;color:rgba(255,255,255,.8);background:none;border:none;border-left:3px solid transparent;width:100%;text-align:left;cursor:pointer;transition:all .2s}
        .nav-link:hover{background:rgba(255,255,255,.1);color:#fff}
        .nav-link.active{background:rgba(255,255,255,.15);color:#fff;border-left-color:#06b6d4}
        .sidebar.collapsed .logo-text,.sidebar.collapsed .user-details,.sidebar.collapsed span{display:none}
        .sidebar.collapsed .sidebar-logo,.sidebar.collapsed .user-section,.sidebar.collapsed .nav-link{justify-content:center}
        .sidebar-footer{padding:1rem;border-top:1px solid rgba(255,255,255,.1)}
        .collapse-btn{display:flex;align-items:center;gap:.75rem;padding:.75rem;background:rgba(255,255,255,.1);border:none;border-radius:8px;color:#fff;cursor:pointer;width:100%;justify-content:center}
        .main{flex:1;margin-left:260px;transition:margin-left .3s;display:flex;flex-direction:column}
        .main.collapsed{margin-left:70px}
        .header{height:70px;background:#fff;border-bottom:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;padding:0 2rem;position:sticky;top:0;z-index:100}
        .header-left,.header-right{display:flex;align-items:center;gap:1rem}
        .mobile-menu-btn{display:none;background:none;border:none;cursor:pointer}
        .header-center{flex:1;max-width:500px;margin:0 2rem}
        .search-bar{position:relative;width:100%}
        .search-bar svg{position:absolute;left:1rem;top:50%;transform:translateY(-50%);color:#94a3b8}
        .search-bar input{width:100%;padding:.75rem 1rem .75rem 3rem;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc}
        .icon-btn{position:relative;background:none;border:none;padding:.5rem;border-radius:8px;cursor:pointer;color:#64748b;transition:background .2s}
        .icon-btn:hover{background:#f1f5f9}
        .badge{position:absolute;top:4px;right:4px;background:#ef4444;color:#fff;font-size:.7rem;width:18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center}
        .user-menu{position:relative}
        .user-btn{display:flex;align-items:center;gap:.75rem;background:none;border:none;cursor:pointer;padding:.5rem;border-radius:10px}
        .user-avatar-sm{width:36px;height:36px;border-radius:50%;background:linear-gradient(45deg,#06b6d4,#3b82f6);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:600}
        .dropdown{position:absolute;top:calc(100% + .5rem);right:0;background:#fff;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.15);overflow:hidden;min-width:200px}
        .dropdown button{display:flex;align-items:center;gap:.75rem;width:100%;padding:.875rem 1.25rem;background:none;border:none;cursor:pointer;transition:background .2s}
        .dropdown button:hover{background:#f8fafc}
        .main-content{flex:1;padding:2rem}
        .welcome-banner{background:linear-gradient(135deg,#3b82f6,#2563eb);border-radius:16px;padding:2rem;color:#fff;margin-bottom:2rem;display:flex;justify-content:space-between;align-items:center}
        .welcome-banner h1{font-size:1.75rem;margin-bottom:.5rem}
        .primary-btn{display:flex;align-items:center;gap:.5rem;background:#fff;color:#3b82f6;border:none;padding:.75rem 1.5rem;border-radius:10px;font-weight:500;cursor:pointer}
        .stats-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:1.5rem;margin-bottom:2rem}
        .stat-card{background:#fff;border-radius:16px;padding:1.5rem;box-shadow:0 1px 3px rgba(0,0,0,.1);transition:transform .2s}
        .stat-card:hover{transform:translateY(-4px)}
        .stat-header{display:flex;justify-content:space-between;margin-bottom:1rem}
        .stat-icon{width:50px;height:50px;border-radius:12px;display:flex;align-items:center;justify-content:center}
        .trend{display:flex;align-items:center;gap:.25rem;font-size:.85rem;color:#10b981;background:#d1fae5;padding:.25rem .75rem;border-radius:20px;font-weight:500}
        .stat-card h3{font-size:1.75rem;font-weight:700;margin-bottom:.25rem}
        .stat-card p{color:#64748b}
        .charts-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(350px,1fr));gap:1.5rem;margin-bottom:2rem}
        .chart-card{background:#fff;border-radius:16px;padding:1.5rem;box-shadow:0 1px 3px rgba(0,0,0,.1)}
        .chart-card h3{margin-bottom:1rem;font-size:1.1rem}
        .chart{display:flex;align-items:flex-end;height:200px;gap:4px}
        .bar-container{flex:1;height:100%;display:flex;align-items:flex-end}
        .bar{width:100%;border-radius:4px 4px 0 0;transition:all .3s}
        .bar:hover{opacity:.8}
        .table-card{background:#fff;border-radius:16px;padding:1.5rem;box-shadow:0 1px 3px rgba(0,0,0,.1)}
        .table-card h3{margin-bottom:1rem;font-size:1.1rem}
        table{width:100%;border-collapse:collapse}
        th{text-align:left;padding:.75rem;font-weight:500;color:#64748b;font-size:.85rem;border-bottom:1px solid #f1f5f9}
        td{padding:1rem .75rem;border-bottom:1px solid #f1f5f9}
        tr:hover{background:#f8fafc}
        .badge-pending{background:#fef3c7;color:#d97706;padding:.375rem .875rem;border-radius:20px;font-size:.8rem;font-weight:500}
        .badge-completed,.badge-delivered{background:#d1fae5;color:#059669;padding:.375rem .875rem;border-radius:20px;font-size:.8rem;font-weight:500}
        .badge-active{background:#d1fae5;color:#059669;padding:.375rem .875rem;border-radius:20px;font-size:.8rem;font-weight:500}
        .badge-processing,.badge-confirmed{background:#dbeafe;color:#2563eb;padding:.375rem .875rem;border-radius:20px;font-size:.8rem;font-weight:500}
        .badge-cancelled,.badge-inactive{background:#fee2e2;color:#dc2626;padding:.375rem .875rem;border-radius:20px;font-size:.8rem;font-weight:500}
        .loading{display:flex;align-items:center;justify-content:center;min-height:400px;font-size:1.2rem;color:#64748b}
        @media(max-width:768px){
          .sidebar-container{transform:translateX(-100%)}
          .sidebar-container.open{transform:translateX(0)}
          .overlay{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:999}
          .main{margin-left:0}
          .main.collapsed{margin-left:0}
          .mobile-menu-btn{display:block}
          .header-center{display:none}
          .user-btn span{display:none}
          .stats-grid{grid-template-columns:1fr}
          .charts-grid{grid-template-columns:1fr}
        }
      `}</style>
    </div>
  );
}