import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import {
  Users, ShoppingCart, TrendingUp, Package, DollarSign,
  UserCheck, ShoppingBag, CreditCard, Activity, Eye,
  Filter, Download, RefreshCw, BarChart3,
  PieChart as PieChartIcon, LineChart as LineChartIcon,
  ArrowUp, ArrowDown
} from 'lucide-react';

// ============= API SERVICE =============
const API_BASE_URL = 'http://localhost:8080/api';

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = localStorage.getItem('token');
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
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }
    
    return response.json();
  },

  // Users APIs
  getAllUsers: () => apiService.fetchWithAuth(`${API_BASE_URL}/users`),
  getActiveUsers: () => apiService.fetchWithAuth(`${API_BASE_URL}/users/active`),
  getUserById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`),

  // Cart APIs
  getAllCarts: () => apiService.fetchWithAuth(`${API_BASE_URL}/carts`),
  getCart: (userId) => apiService.fetchWithAuth(`${API_BASE_URL}/carts/user/${userId}`),
};

// ============= STATISTICS CARDS =============
const StatCard = ({ title, value, change, icon: Icon, color, loading }) => (
  <div className="stat-card" style={{ '--card-color': color }}>
    <div className="stat-icon" style={{ backgroundColor: `${color}20` }}>
      <Icon size={24} color={color} />
    </div>
    <div className="stat-content">
      <h3>{loading ? '...' : value}</h3>
      <p>{title}</p>
      {change && (
        <div className={`stat-change ${change.startsWith('+') ? 'positive' : 'negative'}`}>
          {change.startsWith('+') ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
          <span>{change}</span>
        </div>
      )}
    </div>
  </div>
);

// ============= RECENT ACTIVITY TABLE =============
const RecentActivity = ({ activities, loading }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'USER_CREATED': return <Users size={16} />;
      case 'USER_LOGIN': return <UserCheck size={16} />;
      case 'CART_CREATED': return <ShoppingCart size={16} />;
      case 'CART_UPDATED': return <ShoppingBag size={16} />;
      case 'CART_COMPLETED': return <CreditCard size={16} />;
      default: return <Activity size={16} />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'USER_CREATED': return '#00A8E8';
      case 'USER_LOGIN': return '#10B981';
      case 'CART_CREATED': return '#007EA7';
      case 'CART_UPDATED': return '#003459';
      case 'CART_COMPLETED': return '#00171F';
      default: return '#6B7280';
    }
  };

  return (
    <div className="activity-card">
      <div className="card-header">
        <h3>Recent Activity</h3>
        <button className="refresh-btn" onClick={() => window.location.reload()}>
          <RefreshCw size={16} />
        </button>
      </div>
      <div className="activity-list">
        {loading ? (
          <div className="loading-placeholder">Loading activities...</div>
        ) : activities.length === 0 ? (
          <div className="empty-state">No recent activity</div>
        ) : (
          activities.slice(0, 10).map((activity, index) => (
            <div key={index} className="activity-item">
              <div className="activity-icon" style={{ backgroundColor: `${getActivityColor(activity.type)}20` }}>
                {getActivityIcon(activity.type)}
              </div>
              <div className="activity-content">
                <div className="activity-title">{activity.description}</div>
                <div className="activity-meta">
                  <span className="activity-user">User #{activity.userId}</span>
                  <span className="activity-time">{activity.timestamp}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// ============= USER LIST TABLE =============
const UserList = ({ users, loading, onViewUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);

  useEffect(() => {
    if (users && users.length > 0) {
      const filtered = users.filter(user =>
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [users, searchTerm]);

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>User Overview ({filteredUsers.length} users)</h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Filter size={16} />
        </div>
      </div>
      <div className="table-container">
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
            {loading ? (
              <tr>
                <td colSpan="6" className="loading-cell">Loading users...</td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-cell">No users found</td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td><span className="id-badge">#{user.id}</span></td>
                  <td>
                    <div className="user-info">
                      <div className="user-avatar-small">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </div>
                      <span>{user.firstName} {user.lastName}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className="role-badge">
                      {Array.isArray(user.roles) && user.roles.length > 0
                        ? user.roles[0]?.name || user.roles[0] || 'USER'
                        : 'USER'}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="action-btn view-btn"
                      onClick={() => onViewUser(user.id)}
                      title="View User Details"
                    >
                      <Eye size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============= CART SUMMARY =============
const CartSummary = ({ summary, loading }) => {
  const statCards = [
    { title: 'Total Carts', value: summary.totalCarts, icon: ShoppingCart, color: '#00A8E8' },
    { title: 'Active Carts', value: summary.activeCarts, icon: ShoppingBag, color: '#007EA7' },
    { title: 'Average Value', value: `$${summary.averageValue.toFixed(2)}`, icon: DollarSign, color: '#10B981' },
    { title: 'Total Items', value: summary.totalItems, icon: Package, color: '#003459' },
  ];

  return (
    <div className="summary-section">
      <h3>Cart Summary</h3>
      <div className="summary-stats">
        {statCards.map((stat, index) => (
          <div key={index} className="summary-stat">
            <div className="summary-icon" style={{ backgroundColor: `${stat.color}20` }}>
              <stat.icon size={20} color={stat.color} />
            </div>
            <div className="summary-content">
              <h4>{loading ? '...' : stat.value}</h4>
              <p>{stat.title}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="cart-distribution">
        <h4>Cart Distribution by Status</h4>
        <div className="distribution-bars">
          {summary.distribution && Object.entries(summary.distribution).map(([status, count]) => (
            <div key={status} className="distribution-bar">
              <div className="bar-label">{status}</div>
              <div className="bar-container">
                <div
                  className="bar-fill"
                  style={{
                    width: `${(count / summary.totalCarts) * 100}%`,
                    backgroundColor: getStatusColor(status)
                  }}
                >
                  <span className="bar-value">{count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const getStatusColor = (status) => {
  const colors = {
    'ACTIVE': '#00A8E8',
    'PENDING': '#F59E0B',
    'COMPLETED': '#10B981',
    'ABANDONED': '#EF4444'
  };
  return colors[status] || '#6B7280';
};

// ============= MAIN DASHBOARD CONTENT =============
const ManagerDashboardContent = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalCarts: 0,
    totalCartValue: 0,
    avgCartValue: 0,
    userGrowth: 0
  });
  
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    userActivity: [],
    userGrowth: [],
    cartActivity: []
  });
  
  const [recentActivity, setRecentActivity] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    totalCarts: 0,
    activeCarts: 0,
    averageValue: 0,
    totalItems: 0,
    distribution: {}
  });
  
  const [loading, setLoading] = useState({
    stats: true,
    users: true,
    analytics: true,
    activity: true,
    summary: true
  });
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [userCarts, setUserCarts] = useState([]);

  // Fetch all data
  const fetchAllData = useCallback(async () => {
    try {
      // Fetch stats
      const [usersData, activeUsersData, cartsData] = await Promise.allSettled([
        apiService.getAllUsers(),
        apiService.getActiveUsers(),
        apiService.getAllCarts()
      ]);

      const usersArray = usersData.status === 'fulfilled' ? (Array.isArray(usersData.value) ? usersData.value : []) : [];
      const activeUsersArray = activeUsersData.status === 'fulfilled' ? (Array.isArray(activeUsersData.value) ? activeUsersData.value : []) : [];
      const cartsArray = cartsData.status === 'fulfilled' ? (Array.isArray(cartsData.value) ? cartsData.value : []) : [];

      const totalCartValue = cartsArray.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);
      const avgCartValue = cartsArray.length > 0 ? totalCartValue / cartsArray.length : 0;

      setStats({
        totalUsers: usersArray.length,
        activeUsers: activeUsersArray.length,
        totalCarts: cartsArray.length,
        totalCartValue,
        avgCartValue,
        userGrowth: calculateGrowth(usersArray)
      });

      setUsers(usersArray);

      // Set analytics data
      setAnalytics({
        userActivity: formatUserActivityData(usersArray),
        userGrowth: formatUserGrowthData(usersArray),
        cartActivity: formatCartActivityData(cartsArray)
      });

      // Set recent activity (mock data for now)
      setRecentActivity([
        { type: 'USER_LOGIN', description: 'User logged in', userId: 1, timestamp: '2 min ago' },
        { type: 'CART_CREATED', description: 'New cart created', userId: 2, timestamp: '15 min ago' },
        { type: 'CART_COMPLETED', description: 'Cart checkout completed', userId: 3, timestamp: '1 hour ago' },
        { type: 'USER_CREATED', description: 'New user registered', userId: 4, timestamp: '2 hours ago' },
      ]);

      // Calculate cart summary
      const cartDistribution = calculateCartDistribution(cartsArray);
      setCartSummary({
        totalCarts: cartsArray.length,
        activeCarts: cartsArray.filter(cart => cart.status === 'ACTIVE').length,
        averageValue: avgCartValue,
        totalItems: cartsArray.reduce((sum, cart) => sum + (cart.totalItems || 0), 0),
        distribution: cartDistribution
      });

      // Update loading states
      setLoading({
        stats: false,
        users: false,
        analytics: false,
        activity: false,
        summary: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      // Show error message
      alert('Failed to load dashboard data');
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Helper functions
  const calculateGrowth = (users) => {
    if (users.length < 2) return 0;
    const lastMonthUsers = users.filter(u => 
      new Date(u.createdAt) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    ).length;
    const previousMonthUsers = users.length - lastMonthUsers;
    return previousMonthUsers > 0 ? ((lastMonthUsers - previousMonthUsers) / previousMonthUsers) * 100 : 100;
  };

  const formatUserActivityData = (users) => {
    if (!Array.isArray(users)) return [];
    const activityTypes = {
      'Active Users': users.filter(u => u.isActive).length,
      'Inactive Users': users.filter(u => !u.isActive).length,
      'New This Month': users.filter(u => 
        new Date(u.createdAt) >= new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      ).length
    };
    return Object.entries(activityTypes).map(([name, value]) => ({ name, value }));
  };

  const formatUserGrowthData = (users) => {
    if (!Array.isArray(users)) return [];
    
    const last6Months = Array.from({ length: 6 }, (_, i) => {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      return {
        month: date.toLocaleString('default', { month: 'short' }),
        newUsers: 0,
        activeUsers: 0
      };
    }).reverse();

    users.forEach(user => {
      const userDate = new Date(user.createdAt || user.lastLogin || Date.now());
      const monthIndex = last6Months.findIndex(m => 
        m.month === userDate.toLocaleString('default', { month: 'short' })
      );
      
      if (monthIndex !== -1) {
        last6Months[monthIndex].newUsers++;
        if (user.isActive) {
          last6Months[monthIndex].activeUsers++;
        }
      }
    });

    return last6Months;
  };

  const formatCartActivityData = (carts) => {
    if (!Array.isArray(carts)) return [];
    
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return {
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        cartsCreated: 0,
        cartsUpdated: 0,
        cartsCompleted: 0
      };
    }).reverse();

    carts.forEach(cart => {
      const createdDate = new Date(cart.createdAt || Date.now());
      const updatedDate = new Date(cart.updatedAt || cart.createdAt || Date.now());
      const dayIndex = last7Days.findIndex(d => 
        d.day === createdDate.toLocaleDateString('en-US', { weekday: 'short' })
      );

      if (dayIndex !== -1) {
        last7Days[dayIndex].cartsCreated++;
        
        if (updatedDate > createdDate) {
          last7Days[dayIndex].cartsUpdated++;
        }

        if (cart.status === 'COMPLETED') {
          last7Days[dayIndex].cartsCompleted++;
        }
      }
    });

    return last7Days;
  };

  const calculateCartDistribution = (carts) => {
    const distribution = {
      ACTIVE: 0,
      PENDING: 0,
      COMPLETED: 0,
      ABANDONED: 0
    };

    carts.forEach(cart => {
      const status = cart.status?.toUpperCase() || 'PENDING';
      distribution[status] = (distribution[status] || 0) + 1;
    });

    return distribution;
  };

  const handleViewUser = async (userId) => {
    try {
      const [userData, userCartsData] = await Promise.all([
        apiService.getUserById(userId),
        apiService.getCart(userId)
      ]);
      
      setSelectedUser(userData);
      setUserDetails(userData);
      setUserCarts(Array.isArray(userCartsData) ? userCartsData : [userCartsData].filter(Boolean));
    } catch (error) {
      console.error('Error fetching user details:', error);
      alert('Failed to load user details');
    }
  };

  const handleExportData = () => {
    const data = {
      stats,
      users: users.slice(0, 100),
      summary: cartSummary,
      timestamp: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `manager-dashboard-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    alert('Data exported successfully');
  };

  // Dashboard stats cards
  const dashboardStats = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      change: stats.userGrowth > 0 ? `+${stats.userGrowth.toFixed(1)}%` : `${stats.userGrowth.toFixed(1)}%`,
      icon: Users,
      color: '#00A8E8'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers.toLocaleString(),
      change: '+15.2%',
      icon: UserCheck,
      color: '#10B981'
    },
    {
      title: 'Total Carts',
      value: stats.totalCarts.toLocaleString(),
      change: '+8.7%',
      icon: ShoppingCart,
      color: '#007EA7'
    },
    {
      title: 'Cart Value',
      value: `$${stats.totalCartValue.toLocaleString()}`,
      change: '+23.5%',
      icon: DollarSign,
      color: '#003459'
    },
    {
      title: 'Avg Cart Value',
      value: `$${stats.avgCartValue.toFixed(2)}`,
      change: '+12.3%',
      icon: TrendingUp,
      color: '#00171F'
    },
    {
      title: 'Cart Items',
      value: cartSummary.totalItems.toLocaleString(),
      change: '+5.8%',
      icon: Package,
      color: '#F59E0B'
    }
  ];

  return (
    <div className="manager-dashboard">
      {/* Dashboard Header */}
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Analytics Dashboard</h1>
          <p>Monitor users and shopping carts activity</p>
        </div>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportData}>
            <Download size={16} />
            Export Data
          </button>
          <button className="action-btn refresh-btn" onClick={fetchAllData}>
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {dashboardStats.map((stat, index) => (
          <StatCard key={index} {...stat} loading={loading.stats} />
        ))}
      </div>

      {/* Simple Charts Section (without recharts) */}
      <div className="charts-section">
        <div className="chart-row">
          <div className="chart-container">
            <div className="chart-header">
              <h3>User Growth Over Time</h3>
              <LineChartIcon size={20} color="#007EA7" />
            </div>
            <div className="simple-chart">
              <div className="chart-legend">
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#10B981' }}></div>
                  <span>New Users</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#00A8E8' }}></div>
                  <span>Active Users</span>
                </div>
              </div>
              <div className="chart-bars">
                {analytics.userGrowth.map((month, index) => (
                  <div key={index} className="chart-bar-group">
                    <div className="chart-bar-label">{month.month}</div>
                    <div className="chart-bar new-users" style={{ height: `${month.newUsers * 10}px` }}>
                      <span>{month.newUsers}</span>
                    </div>
                    <div className="chart-bar active-users" style={{ height: `${month.activeUsers * 10}px` }}>
                      <span>{month.activeUsers}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="chart-container">
            <div className="chart-header">
              <h3>User Activity Distribution</h3>
              <PieChartIcon size={20} color="#007EA7" />
            </div>
            <div className="simple-pie-chart">
              <div className="pie-chart-visual">
                <div className="pie-chart-legend">
                  {analytics.userActivity.map((item, index) => (
                    <div key={index} className="pie-legend-item">
                      <div 
                        className="pie-legend-color" 
                        style={{ 
                          backgroundColor: ['#00A8E8', '#007EA7', '#003459'][index % 3]
                        }}
                      ></div>
                      <span>{item.name}: {item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* User List */}
      <UserList
        users={users}
        loading={loading.users}
        onViewUser={handleViewUser}
      />

      {/* Cart Summary */}
      <CartSummary summary={cartSummary} loading={loading.summary} />

      {/* Recent Activity */}
      <RecentActivity activities={recentActivity} loading={loading.activity} />

      {/* User Details Modal */}
      {selectedUser && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2>User Details</h2>
              <button className="close-btn" onClick={() => setSelectedUser(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="user-details">
                <div className="detail-row">
                  <span className="detail-label">Name:</span>
                  <span className="detail-value">{userDetails?.firstName} {userDetails?.lastName}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{userDetails?.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Role:</span>
                  <span className="detail-value">
                    {Array.isArray(userDetails?.roles) && userDetails.roles.length > 0
                      ? userDetails.roles[0]?.name || userDetails.roles[0]
                      : 'USER'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Status:</span>
                  <span className={`status-badge ${userDetails?.isActive ? 'active' : 'inactive'}`}>
                    {userDetails?.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Carts:</span>
                  <span className="detail-value">{userCarts.length} cart(s)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .manager-dashboard {
          padding: 2rem;
          background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%);
          min-height: 100vh;
          color: #00171F;
        }

        /* Header Styles */
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          animation: fadeIn 0.6s ease;
        }

        .header-left h1 {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #00A8E8 0%, #003459 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .header-left p {
          color: #007EA7;
          font-size: 1.125rem;
          opacity: 0.9;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .action-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 12px;
          font-size: 0.95rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .export-btn {
          background: linear-gradient(135deg, #00A8E8 0%, #007EA7 100%);
          color: white;
        }

        .refresh-btn {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          color: #003459;
          border: 2px solid rgba(0, 168, 232, 0.2);
        }

        .action-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 168, 232, 0.25);
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2.5rem;
        }

        .stat-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          display: flex;
          gap: 1rem;
          align-items: center;
          transition: all 0.3s ease;
          animation: fadeIn 0.6s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0, 168, 232, 0.2);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .stat-content {
          flex: 1;
        }

        .stat-content h3 {
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
          color: #003459;
        }

        .stat-content p {
          color: #007EA7;
          font-size: 0.9rem;
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .stat-change {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .stat-change.positive {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .stat-change.negative {
          background: rgba(239, 68, 68, 0.1);
          color: #EF4444;
        }

        /* Charts Section */
        .charts-section {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .chart-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 2rem;
        }

        .chart-container {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          animation: fadeIn 0.6s ease;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .chart-header h3 {
          color: #003459;
          font-size: 1.125rem;
          font-weight: 700;
        }

        /* Simple Charts */
        .simple-chart {
          padding: 1rem;
        }

        .chart-legend {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }

        .chart-bars {
          display: flex;
          justify-content: space-around;
          align-items: flex-end;
          height: 200px;
          padding: 1rem;
          border-top: 1px solid rgba(0, 168, 232, 0.1);
        }

        .chart-bar-group {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          flex: 1;
        }

        .chart-bar-label {
          font-size: 0.8rem;
          color: #007EA7;
          margin-bottom: 0.5rem;
        }

        .chart-bar {
          width: 30px;
          border-radius: 4px 4px 0 0;
          position: relative;
          transition: height 0.3s ease;
        }

        .chart-bar.new-users {
          background-color: #10B981;
        }

        .chart-bar.active-users {
          background-color: #00A8E8;
          margin-top: 5px;
        }

        .chart-bar span {
          position: absolute;
          top: -25px;
          left: 50%;
          transform: translateX(-50%);
          font-size: 0.75rem;
          font-weight: 600;
          color: #003459;
        }

        .simple-pie-chart {
          padding: 1rem;
        }

        .pie-chart-legend {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .pie-legend-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.5rem;
          background: rgba(232, 244, 248, 0.5);
          border-radius: 8px;
        }

        .pie-legend-color {
          width: 16px;
          height: 16px;
          border-radius: 4px;
        }

        /* Data Cards */
        .data-card, .activity-card, .summary-section {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          margin-bottom: 2rem;
          animation: fadeIn 0.6s ease;
        }

        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .card-header h3 {
          color: #003459;
          font-size: 1.25rem;
          font-weight: 700;
        }

        .search-box {
          position: relative;
          width: 300px;
        }

        .search-box input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 12px;
          background: rgba(232, 244, 248, 0.5);
          font-size: 0.9rem;
          color: #003459;
        }

        .search-box input:focus {
          outline: none;
          border-color: #00A8E8;
          background: #fff;
        }

        .search-box svg {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: #007EA7;
        }

        /* Table Styles */
        .table-container {
          overflow-x: auto;
          border-radius: 12px;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table th {
          text-align: left;
          padding: 1rem;
          background: rgba(232, 244, 248, 0.8);
          color: #007EA7;
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
          white-space: nowrap;
        }

        .data-table td {
          padding: 1rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.08);
          color: #003459;
          font-size: 0.9rem;
        }

        .data-table tbody tr {
          transition: all 0.3s ease;
        }

        .data-table tbody tr:hover {
          background: rgba(232, 244, 248, 0.5);
        }

        .id-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar-small {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 0.8rem;
        }

        .role-badge, .status-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .role-badge {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .status-badge.active {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .status-badge.inactive {
          background: rgba(239, 68, 68, 0.1);
          color: #EF4444;
        }

        .view-btn {
          background: rgba(0, 168, 232, 0.1);
          border: 1px solid rgba(0, 168, 232, 0.2);
          padding: 0.5rem;
          border-radius: 8px;
          color: #00A8E8;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .view-btn:hover {
          background: rgba(0, 168, 232, 0.2);
          transform: translateY(-1px);
        }

        /* Loading States */
        .loading-cell, .empty-cell {
          text-align: center;
          padding: 3rem;
          color: #007EA7;
        }

        /* Activity List */
        .activity-list {
          max-height: 400px;
          overflow-y: auto;
        }

        .activity-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.08);
          transition: all 0.3s ease;
        }

        .activity-item:hover {
          background: rgba(232, 244, 248, 0.5);
        }

        .activity-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .activity-content {
          flex: 1;
        }

        .activity-title {
          color: #003459;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .activity-meta {
          display: flex;
          gap: 1rem;
          font-size: 0.8rem;
          color: #007EA7;
        }

        /* Summary Section */
        .summary-section h3 {
          color: #003459;
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
        }

        .summary-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .summary-stat {
          display: flex;
          gap: 1rem;
          align-items: center;
          padding: 1rem;
          background: rgba(232, 244, 248, 0.5);
          border-radius: 12px;
        }

        .summary-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .summary-content h4 {
          color: #003459;
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
        }

        .summary-content p {
          color: #007EA7;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .cart-distribution h4 {
          color: #003459;
          font-size: 1rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .distribution-bars {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .distribution-bar {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .bar-label {
          width: 100px;
          color: #007EA7;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .bar-container {
          flex: 1;
          height: 24px;
          background: rgba(232, 244, 248, 0.5);
          border-radius: 12px;
          overflow: hidden;
        }

        .bar-fill {
          height: 100%;
          position: relative;
          min-width: 40px;
          border-radius: 12px;
          transition: width 0.5s ease;
        }

        .bar-value {
          position: absolute;
          right: 0.5rem;
          top: 50%;
          transform: translateY(-50%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.2);
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 23, 31, 0.8);
          backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 1rem;
          animation: fadeIn 0.3s ease;
        }

        .modal {
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          width: 100%;
          max-width: 500px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 168, 232, 0.3);
          animation: slideIn 0.3s ease;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
        }

        .modal-header h2 {
          font-size: 1.5rem;
          font-weight: 800;
          color: #003459;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 1.5rem;
          color: #007EA7;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 6px;
          transition: all 0.3s ease;
        }

        .close-btn:hover {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .user-details {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .detail-row {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .detail-label {
          width: 80px;
          color: #007EA7;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .detail-value {
          flex: 1;
          color: #003459;
          font-size: 0.95rem;
        }

        /* Animations */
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
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .chart-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .manager-dashboard {
            padding: 1rem;
          }

          .dashboard-header {
            flex-direction: column;
            gap: 1rem;
          }

          .header-left h1 {
            font-size: 2rem;
          }

          .header-actions {
            width: 100%;
            flex-wrap: wrap;
          }

          .action-btn {
            flex: 1;
            justify-content: center;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .chart-container {
            padding: 1rem;
          }

          .chart-row {
            gap: 1rem;
          }

          .search-box {
            width: 100%;
          }

          .modal {
            max-width: 100%;
            margin: 1rem;
          }
        }

        @media (max-width: 480px) {
          .summary-stats {
            grid-template-columns: 1fr;
          }

          .detail-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
          }

          .distribution-bar {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }

          .bar-label {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerDashboard = () => {
  return (
    <ManagerLayout>
      <ManagerDashboardContent />
    </ManagerLayout>
  );
};

export default ManagerDashboard;