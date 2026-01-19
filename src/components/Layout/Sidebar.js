import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  Settings,
  Menu,
  LogOut
} from 'lucide-react';

const Sidebar = ({ collapsed, setCollapsed, isMobile, closeMobile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get user from memory state (not localStorage)
  const getUser = () => {
    const stored = sessionStorage.getItem('user');
    if (!stored) return null;
    try {
      return JSON.parse(stored);
    } catch {
      return null;
    }
  };

  const user = getUser() || { firstName: 'User', lastName: '', roles: [] };

  const menuItems = [
    { 
      id: 'dashboard', 
      label: 'Dashboard', 
      icon: Home, 
      path: '/dashboard',
      roles: ['ADMIN', 'MANAGER', 'USER']
    },
    { 
      id: 'orders', 
      label: 'Orders', 
      icon: ShoppingCart, 
      path: '/orders',
      roles: ['ADMIN', 'MANAGER']
    },
    { 
      id: 'products', 
      label: 'Products', 
      icon: Package, 
      path: '/products',
      roles: ['ADMIN', 'MANAGER']
    },
    { 
      id: 'analytics', 
      label: 'Analytics', 
      icon: TrendingUp, 
      path: '/analytics',
      roles: ['ADMIN', 'MANAGER']
    },
    { 
      id: 'settings', 
      label: 'Settings', 
      icon: Settings, 
      path: '/settings',
      roles: ['ADMIN']
    },
  ];

  // Check if user has required role
  const hasRequiredRole = (requiredRoles) => {
    if (!user || !user.roles) return false;
    
    const userRoles = Array.isArray(user.roles) 
      ? user.roles.map(role => typeof role === 'string' ? role : role.name)
      : [];
    
    return requiredRoles.some(role => userRoles.includes(role));
  };

  // Filter menu items based on user roles
  const filteredMenuItems = menuItems.filter(item => hasRequiredRole(item.roles));

  const handleNavClick = (path) => {
    navigate(path);
    if (isMobile) closeMobile();
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate('/login');
  };

  // Check if current path matches menu item
  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      {/* Logo Section */}
      <div className="sidebar-logo">
        <div className="logo-icon">💧</div>
        {!collapsed && (
          <div className="logo-text">
            <h2>La Rosée</h2>
            <p>Mineral Water</p>
          </div>
        )}
      </div>

      {/* User Section */}
      <div className="user-section">
        <div className="user-avatar">
          {user.firstName?.[0] || 'U'}{user.lastName?.[0] || ''}
        </div>
        {!collapsed && (
          <div className="user-details">
            <h4>{user.firstName} {user.lastName}</h4>
            <p className="user-role">
              {Array.isArray(user.roles) && user.roles.length > 0
                ? (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0]?.name || 'User')
                : 'User'}
            </p>
          </div>
        )}
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        <ul>
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  onClick={() => handleNavClick(item.path)}
                  title={collapsed ? item.label : ''}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer Section */}
      <div className="sidebar-footer">
        {/* Logout Button */}
        <button 
          className="logout-btn" 
          onClick={handleLogout}
          title={collapsed ? 'Logout' : ''}
        >
          <LogOut size={20} />
          {!collapsed && <span>Logout</span>}
        </button>

        {/* Collapse Button - Only on Desktop */}
        {!isMobile && (
          <button 
            className="collapse-btn" 
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand' : 'Collapse'}
          >
            <Menu size={20} />
            {!collapsed && <span>Collapse</span>}
          </button>
        )}
      </div>

      <style>{`
        .sidebar {
          width: 260px;
          height: 100vh;
          position: fixed;
          top: 0;
          left: 0;
          background: linear-gradient(180deg, #1e40af, #1e3a8a);
          color: #fff;
          display: flex;
          flex-direction: column;
          box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
          transition: width 0.3s;
          z-index: 1000;
        }

        .sidebar.collapsed {
          width: 70px;
        }

        .sidebar-logo {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .logo-icon {
          font-size: 2rem;
          flex-shrink: 0;
        }

        .logo-text h2 {
          font-size: 1.25rem;
          margin: 0;
        }

        .logo-text p {
          font-size: 0.75rem;
          opacity: 0.8;
          margin: 0;
        }

        .user-section {
          padding: 1.5rem;
          display: flex;
          align-items: center;
          gap: 1rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .user-avatar {
          width: 45px;
          height: 45px;
          border-radius: 50%;
          background: linear-gradient(45deg, #06b6d4, #3b82f6);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 1.2rem;
          flex-shrink: 0;
        }

        .user-details h4 {
          font-size: 0.95rem;
          margin: 0;
        }

        .user-role {
          font-size: 0.75rem;
          opacity: 0.8;
          margin: 0;
        }

        .sidebar-nav {
          flex: 1;
          padding: 1rem 0;
          overflow-y: auto;
        }

        .sidebar-nav ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .nav-link {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.875rem 1.5rem;
          color: rgba(255, 255, 255, 0.8);
          background: none;
          border: none;
          border-left: 3px solid transparent;
          width: 100%;
          text-align: left;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 1rem;
        }

        .nav-link:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .nav-link.active {
          background: rgba(255, 255, 255, 0.15);
          color: #fff;
          border-left-color: #06b6d4;
        }

        .sidebar.collapsed .logo-text,
        .sidebar.collapsed .user-details,
        .sidebar.collapsed span {
          display: none;
        }

        .sidebar.collapsed .sidebar-logo,
        .sidebar.collapsed .user-section,
        .sidebar.collapsed .nav-link {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        .sidebar-footer {
          padding: 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .logout-btn,
        .collapse-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.1);
          border: none;
          border-radius: 8px;
          color: #fff;
          cursor: pointer;
          width: 100%;
          justify-content: center;
          transition: background 0.2s;
        }

        .logout-btn:hover,
        .collapse-btn:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }

          .sidebar.open {
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Sidebar;