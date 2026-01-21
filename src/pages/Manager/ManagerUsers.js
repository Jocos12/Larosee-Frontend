// ManagerUsers.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  Users, UserPlus, Download, RefreshCw, Search,
  BarChart3, PieChart, TrendingUp, ArrowUp, ArrowDown,
  Calendar, Mail, Phone, MapPin, Shield, Activity,
  UserCheck, UserX, Clock, Target, Award
} from 'lucide-react';
import * as XLSX from 'xlsx';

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

  getAllUsers: () => apiService.fetchWithAuth(`${API_BASE_URL}/users`),
  getActiveUsers: () => apiService.fetchWithAuth(`${API_BASE_URL}/users/active`),
  getUserById: (id) => apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`)
};

// ============= STAT CARD COMPONENT =============
const StatCard = ({ title, value, change, icon: Icon, color, loading }) => (
  <div className="stat-card" style={{ '--card-color': color }}>
    <div className="stat-icon" style={{ backgroundColor: `${color}20` }}>
      <Icon size={28} color={color} />
    </div>
    <div className="stat-content">
      <h3>{loading ? '...' : value}</h3>
      <p>{title}</p>
      {change && (
        <div className={`stat-change ${change.startsWith('+') ? 'positive' : 'negative'}`}>
          {change.startsWith('+') ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
          <span>{change}</span>
        </div>
      )}
    </div>
  </div>
);

// ============= USER DETAILS MODAL =============
const UserDetailsModal = ({ user, onClose }) => {
  const getRoleName = (user) => {
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const role = user.roles[0];
      return typeof role === 'object' ? role.name : role;
    }
    return 'USER';
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>User Details</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="user-details">
            <div className="user-details-header">
              <div className="user-avatar-large">
                {user.firstName?.[0]}{user.lastName?.[0]}
              </div>
              <div>
                <h3>{user.firstName} {user.lastName}</h3>
                <span className={`role-badge ${getRoleName(user).toLowerCase()}`}>
                  {getRoleName(user)}
                </span>
              </div>
            </div>

            <div className="details-grid">
              <div className="detail-item">
                <div className="detail-icon">
                  <Mail size={20} color="#00A8E8" />
                </div>
                <div>
                  <span className="detail-label">Email</span>
                  <span className="detail-value">{user.email}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Phone size={20} color="#10B981" />
                </div>
                <div>
                  <span className="detail-label">Phone</span>
                  <span className="detail-value">{user.phone || 'Not provided'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <MapPin size={20} color="#F59E0B" />
                </div>
                <div>
                  <span className="detail-label">Address</span>
                  <span className="detail-value">{user.address || 'Not provided'}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Shield size={20} color="#3B82F6" />
                </div>
                <div>
                  <span className="detail-label">User ID</span>
                  <span className="detail-value">#{user.id}</span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Activity size={20} color={user.isActive ? '#10B981' : '#EF4444'} />
                </div>
                <div>
                  <span className="detail-label">Status</span>
                  <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              <div className="detail-item">
                <div className="detail-icon">
                  <Calendar size={20} color="#8B5CF6" />
                </div>
                <div>
                  <span className="detail-label">Member Since</span>
                  <span className="detail-value">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= USER LIST COMPONENT =============
const UserList = ({ users, loading, onViewUser, currentPage, totalPages, onPageChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    if (users && users.length > 0) {
      let filtered = users.filter(user => {
        const matchesSearch = 
          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.phone?.includes(searchTerm);

        const matchesRole = roleFilter === 'all' || 
          (Array.isArray(user.roles) && user.roles.some(role => 
            role.name === roleFilter || role === roleFilter
          ));

        const matchesStatus = statusFilter === 'all' || 
          (statusFilter === 'active' && user.isActive) ||
          (statusFilter === 'inactive' && !user.isActive);

        return matchesSearch && matchesRole && matchesStatus;
      });
      setFilteredUsers(filtered);
    }
  }, [users, searchTerm, roleFilter, statusFilter]);

  const getRoleName = (user) => {
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const role = user.roles[0];
      return typeof role === 'object' ? role.name : role;
    }
    return 'USER';
  };

  return (
    <div className="data-card">
      <div className="card-header">
        <h3>
          <Users size={24} style={{ marginRight: '10px', verticalAlign: 'middle' }} />
          User Directory ({filteredUsers.length} users)
        </h3>
        <div className="search-box">
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search size={18} />
        </div>
      </div>

      <div className="filter-controls">
        <div className="filter-group">
          <label>Filter by Role:</label>
          <select 
            className="filter-select" 
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="MANAGER">Manager</option>
            <option value="CUSTOMER">Customer</option>
            <option value="USER">User</option>
          </select>
        </div>
        <div className="filter-group">
          <label>Filter by Status:</label>
          <select 
            className="filter-select" 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      <div className="users-grid-list">
        {loading ? (
          <div className="loading-cell">
            <div className="loading-spinner"></div>
            Loading users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-cell">
            <Users size={48} color="#007EA7" style={{ opacity: 0.3 }} />
            <p>No users found matching your criteria</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div 
              key={user.id} 
              className="user-card"
              onClick={() => onViewUser(user)}
            >
              <div className="user-card-header">
                <span className="user-id-badge">#{user.id}</span>
                <span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>
                  {user.isActive ? <UserCheck size={14} /> : <UserX size={14} />}
                  {user.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="user-card-body">
                <div className="user-avatar-medium">
                  {user.firstName?.[0]}{user.lastName?.[0]}
                </div>
                <h4 className="user-card-name">{user.firstName} {user.lastName}</h4>
                <span className={`role-badge ${getRoleName(user).toLowerCase()}`}>
                  <Shield size={12} />
                  {getRoleName(user)}
                </span>
              </div>

              <div className="user-card-info">
                <div className="info-row">
                  <Mail size={16} color="#007EA7" />
                  <span>{user.email}</span>
                </div>
                <div className="info-row">
                  <Phone size={16} color="#10B981" />
                  <span>{user.phone || 'N/A'}</span>
                </div>
                <div className="info-row">
                  <Clock size={16} color="#8B5CF6" />
                  <span>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button 
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// ============= ADVANCED CHARTS COMPONENT =============
const UserCharts = ({ analytics, loading }) => {
  if (loading) {
    return (
      <div className="charts-section">
        <div className="loading-placeholder">
          <div className="loading-spinner"></div>
          Loading analytics...
        </div>
      </div>
    );
  }

  const colors = ['#00A8E8', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

  return (
    <div className="charts-section">
      {/* First Row - Role Distribution with Donut Chart */}
      <div className="chart-row-single">
        <div className="chart-container chart-large">
          <div className="chart-header">
            <div>
              <h3>User Distribution by Role</h3>
              <p className="chart-subtitle">Interactive role breakdown with percentages</p>
            </div>
            <PieChart size={24} color="#007EA7" />
          </div>
          <div className="donut-chart-container">
            <div className="donut-chart-wrapper">
              {analytics.roleDistribution && Object.entries(analytics.roleDistribution).map(([role, count], index) => {
                const percentage = ((count / analytics.totalUsers) * 100).toFixed(1);
                return (
                  <div key={role} className="donut-segment" style={{ '--segment-color': colors[index % colors.length] }}>
                    <div className="donut-segment-visual">
                      <div 
                        className="donut-circle"
                        style={{ 
                          background: `conic-gradient(${colors[index % colors.length]} ${percentage}%, transparent 0)`,
                          transform: `rotate(${index * 72}deg)`
                        }}
                      >
                        <div className="donut-center">
                          <span className="donut-percentage">{percentage}%</span>
                        </div>
                      </div>
                    </div>
                    <div className="donut-segment-info">
                      <div 
                        className="donut-color-indicator" 
                        style={{ backgroundColor: colors[index % colors.length] }}
                      ></div>
                      <div>
                        <span className="donut-role">{role}</span>
                        <span className="donut-count">{count} users</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Second Row - Bar Chart & Histogram */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Monthly User Growth</h3>
              <p className="chart-subtitle">Bar chart - Last 6 months</p>
            </div>
            <BarChart3 size={24} color="#007EA7" />
          </div>
          <div className="bar-chart-modern">
            {analytics.monthlyGrowth && analytics.monthlyGrowth.map((month, index) => {
              const maxCount = Math.max(...analytics.monthlyGrowth.map(m => m.count));
              const heightPercent = maxCount > 0 ? (month.count / maxCount) * 100 : 0;
              return (
                <div key={index} className="bar-item">
                  <div className="bar-value-top">{month.count}</div>
                  <div 
                    className="bar-fill-modern" 
                    style={{ 
                      height: `${Math.max(heightPercent, 5)}%`,
                      background: `linear-gradient(180deg, ${colors[index % colors.length]}, ${colors[(index + 1) % colors.length]})`
                    }}
                  >
                    <div className="bar-shine"></div>
                  </div>
                  <div className="bar-label-modern">{month.month}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Registration Histogram</h3>
              <p className="chart-subtitle">Distribution pattern</p>
            </div>
            <Activity size={24} color="#007EA7" />
          </div>
          <div className="histogram-chart">
            {analytics.monthlyGrowth && analytics.monthlyGrowth.map((month, index) => {
              const avgRegistrations = analytics.totalUsers / 6;
              const variance = ((month.count - avgRegistrations) / avgRegistrations * 100).toFixed(1);
              const isPositive = variance >= 0;
              return (
                <div key={index} className="histogram-item">
                  <div className="histogram-label">{month.month}</div>
                  <div className="histogram-bar-container">
                    <div 
                      className="histogram-bar"
                      style={{ 
                        width: `${(month.count / analytics.totalUsers) * 100}%`,
                        backgroundColor: isPositive ? '#10B981' : '#EF4444'
                      }}
                    >
                      <span className="histogram-value">{month.count}</span>
                    </div>
                  </div>
                  <div className={`histogram-variance ${isPositive ? 'positive' : 'negative'}`}>
                    {isPositive ? '+' : ''}{variance}%
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Third Row - Circle Progress & Comparison */}
      <div className="chart-row">
        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Activity Status Circles</h3>
              <p className="chart-subtitle">Visual status representation</p>
            </div>
            <Target size={24} color="#007EA7" />
          </div>
          <div className="circle-progress-grid">
            {analytics.statusDistribution && Object.entries(analytics.statusDistribution).map(([status, count], index) => {
              const percentage = ((count / analytics.totalUsers) * 100).toFixed(1);
              const circumference = 2 * Math.PI * 70;
              const strokeDashoffset = circumference - (percentage / 100) * circumference;
              const statusColor = status === 'Active' ? '#10B981' : '#EF4444';
              
              return (
                <div key={status} className="circle-progress-item">
                  <svg className="circle-progress-svg" viewBox="0 0 160 160">
                    <circle
                      className="circle-progress-bg"
                      cx="80"
                      cy="80"
                      r="70"
                    />
                    <circle
                      className="circle-progress-fill"
                      cx="80"
                      cy="80"
                      r="70"
                      style={{
                        stroke: statusColor,
                        strokeDasharray: circumference,
                        strokeDashoffset: strokeDashoffset
                      }}
                    />
                    <text x="80" y="75" className="circle-progress-percent">{percentage}%</text>
                    <text x="80" y="95" className="circle-progress-label">{status}</text>
                  </svg>
                  <div className="circle-progress-info">
                    <span className="circle-progress-count">{count} users</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="chart-container">
          <div className="chart-header">
            <div>
              <h3>Performance Comparison</h3>
              <p className="chart-subtitle">Month vs Target analysis</p>
            </div>
            <Award size={24} color="#007EA7" />
          </div>
          <div className="comparison-chart-modern">
            {analytics.monthlyGrowth && analytics.monthlyGrowth.map((month, index) => {
              const avgTarget = analytics.totalUsers / 6;
              const achievement = ((month.count / avgTarget) * 100).toFixed(0);
              const isAboveTarget = month.count >= avgTarget;
              
              return (
                <div key={index} className="comparison-row">
                  <div className="comparison-month-label">{month.month}</div>
                  <div className="comparison-bar-dual">
                    <div className="comparison-bar-actual" style={{ width: `${(month.count / analytics.totalUsers) * 100}%` }}>
                      <span>{month.count}</span>
                    </div>
                    <div className="comparison-bar-target" style={{ left: `${(avgTarget / analytics.totalUsers) * 100}%` }}></div>
                  </div>
                  <div className={`comparison-achievement ${isAboveTarget ? 'above' : 'below'}`}>
                    {achievement}%
                    {isAboveTarget ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============= MAIN COMPONENT =============
const ManagerUsersContent = ({ showOnlyActive = false }) => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newToday: 0,
    avgRegistrations: 0,
    growthRate: 0,
    inactiveUsers: 0
  });
  
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState({
    roleDistribution: {},
    monthlyGrowth: [],
    statusDistribution: {},
    totalUsers: 0
  });
  
  const [loading, setLoading] = useState({
    stats: true,
    users: true,
    analytics: true
  });
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  const getRoleName = (user) => {
    if (Array.isArray(user.roles) && user.roles.length > 0) {
      const role = user.roles[0];
      return typeof role === 'object' ? role.name : role;
    }
    return 'USER';
  };

  const fetchAllData = useCallback(async () => {
    try {
      const usersData = await apiService.getAllUsers();
      const activeUsersData = await apiService.getActiveUsers();

      if (!Array.isArray(usersData)) {
        throw new Error('Invalid users data format');
      }

      const usersArray = usersData;
      const activeUsersArray = Array.isArray(activeUsersData) ? activeUsersData : [];

      // Filter users if showOnlyActive is true
      const filteredUsersArray = showOnlyActive 
        ? usersArray.filter(user => user.isActive === true)
        : usersArray;

      const today = new Date().toISOString().split('T')[0];
      const newToday = showOnlyActive 
        ? filteredUsersArray.filter(user => 
            user.createdAt && user.createdAt.startsWith(today)
          ).length
        : usersArray.filter(user => 
            user.createdAt && user.createdAt.startsWith(today)
          ).length;

      const last30Days = new Date();
      last30Days.setDate(last30Days.getDate() - 30);
      const recentUsers = filteredUsersArray.filter(user => 
        user.createdAt && new Date(user.createdAt) > last30Days
      ).length;
      
      const avgRegistrations = recentUsers / 30;

      const displayUsersCount = filteredUsersArray.length;
      const displayActiveCount = showOnlyActive ? displayUsersCount : activeUsersArray.length;
      
      setStats({
        totalUsers: displayUsersCount,
        activeUsers: displayActiveCount,
        newToday,
        avgRegistrations: avgRegistrations.toFixed(1),
        growthRate: displayUsersCount > 0 ? ((displayActiveCount / displayUsersCount) * 100).toFixed(1) : 0,
        inactiveUsers: showOnlyActive ? 0 : usersArray.length - activeUsersArray.length
      });
      
      setUsers(filteredUsersArray);

      const roleDistribution = {};
      const statusDistribution = showOnlyActive 
        ? { 'Active': displayUsersCount }
        : {
            'Active': activeUsersArray.length,
            'Inactive': usersArray.length - activeUsersArray.length
          };

      filteredUsersArray.forEach(user => {
        const role = getRoleName(user);
        roleDistribution[role] = (roleDistribution[role] || 0) + 1;
      });

      const last6Months = Array.from({ length: 6 }, (_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        return {
          month: date.toLocaleString('default', { month: 'short' }),
          count: 0
        };
      }).reverse();

      filteredUsersArray.forEach(user => {
        if (user.createdAt) {
          const userDate = new Date(user.createdAt);
          const monthIndex = last6Months.findIndex(m => 
            m.month === userDate.toLocaleString('default', { month: 'short' })
          );
          if (monthIndex !== -1) {
            last6Months[monthIndex].count++;
          }
        }
      });

      setAnalytics({
        roleDistribution,
        monthlyGrowth: last6Months,
        statusDistribution,
        totalUsers: filteredUsersArray.length
      });

      setLoading({
        stats: false,
        users: false,
        analytics: false
      });

    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Failed to load user data. Please check your connection and permissions.');
    }
  }, [showOnlyActive]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleExportExcel = () => {
    try {
      const usersToExport = showOnlyActive ? users.filter(user => user.isActive === true) : users;
      const exportData = usersToExport.map(user => ({
        ID: user.id,
        'First Name': user.firstName,
        'Last Name': user.lastName,
        Email: user.email,
        Phone: user.phone || '',
        Role: getRoleName(user),
        Status: user.isActive ? 'Active' : 'Inactive',
        'Created Date': user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '',
        Address: user.address || ''
      }));

      const worksheet = XLSX.utils.json_to_sheet(exportData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');
      XLSX.writeFile(workbook, `users-export-${new Date().toISOString().split('T')[0]}.xlsx`);
      
      alert('Excel file exported successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file');
    }
  };

  const dashboardStats = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toLocaleString(),
      change: '+12.5%',
      icon: Users,
      color: '#00A8E8'
    },
    {
      title: 'Active Users',
      value: stats.activeUsers.toLocaleString(),
      change: `+${stats.growthRate}%`,
      icon: UserCheck,
      color: '#10B981'
    },
    {
      title: 'New Today',
      value: stats.newToday.toString(),
      change: '+5.2%',
      icon: UserPlus,
      color: '#007EA7'
    },
    {
      title: 'Avg Daily Reg',
      value: stats.avgRegistrations,
      change: '+8.7%',
      icon: TrendingUp,
      color: '#8B5CF6'
    },
    {
      title: 'Inactive Users',
      value: stats.inactiveUsers.toString(),
      change: '-2.3%',
      icon: UserX,
      color: '#EF4444'
    },
    {
      title: 'Growth Rate',
      value: `${stats.growthRate}%`,
      change: '+3.1%',
      icon: BarChart3,
      color: '#F59E0B'
    }
  ];

  const totalPages = Math.ceil(users.length / itemsPerPage);
  const paginatedUsers = users.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="manager-users">
      {/* Header */}
      <div className="users-header">
        <div className="header-left">
          <p>{showOnlyActive ? 'View and analyze active users with advanced visualizations' : 'View and analyze all users with advanced visualizations'}</p>
        </div>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExportExcel}>
            <Download size={18} />
            Export Excel
          </button>
          <button className="action-btn refresh-btn" onClick={fetchAllData}>
            <RefreshCw size={18} />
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

      {/* Charts */}
      <UserCharts analytics={analytics} loading={loading.analytics} />

      {/* User List */}
      <UserList
        users={paginatedUsers}
        loading={loading.users}
        onViewUser={setSelectedUser}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
      />

      {/* User Details Modal */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerUsers = () => {
  return (
    <ManagerLayout activePage="users">
      <ManagerUsersContent />
    </ManagerLayout>
  );
};

// ============= ACTIVE USERS COMPONENT =============
const ManagerActiveUsers = () => {
  return (
    <ManagerLayout activePage="active-users">
      <ManagerUsersContent showOnlyActive={true} />
    </ManagerLayout>
  );
};

export default ManagerUsers;
export { ManagerActiveUsers };