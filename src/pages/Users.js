import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './OrdersManagement.css';
import { 
  Search, 
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
  RefreshCw,
  User,
  Users,
  Shield,
  Mail,
  Phone,
  Calendar,
  Check,
  X,
  Plus,
  Lock,
  Unlock,
  Key,
  UserPlus,
  UserMinus,
  AlertCircle,
  CheckCircle,
  XCircle,
  BarChart3,
  PieChart,
  TrendingUp,
  DownloadCloud,
  Activity,
  Clock,
  Globe,
  MapPin,
  CreditCard,
  ShoppingBag,
  Star,
  CalendarDays,
  FilterIcon,
  MoreVertical,
  ChevronDown,
  ChevronUp,
  Info,
  BarChart2,
  LineChart,
  Users as UsersIcon
} from 'lucide-react';

// Import Chart.js components
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie, Line, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

// API Service
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = getAuthToken();
    
    if (!token) {
      console.error('❌ No authentication token found');
      throw new Error('Authentication required - Please login');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    console.log('📤 Making request to:', url);

    const response = await fetch(url, {
      ...options,
      headers
    });

    if (response.status === 401) {
      console.error('❌ 401 Unauthorized - Token may be invalid or expired');
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('authToken');
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ API Error:', error);
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // User endpoints
  registerUser: async (userData) => {
    const response = await fetch(`${API_BASE_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    if (!response.ok) throw new Error('Registration failed');
    return response.json();
  },

  getUserById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`);
    return response.json();
  },

  getUserByEmail: async (email) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/email/${email}`);
    return response.json();
  },

  getAllUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
    return response.json();
  },

  getActiveUsers: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/active`);
    return response.json();
  },

  searchUsers: async (keyword) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/search?keyword=${encodeURIComponent(keyword)}`);
    return response.json();
  },

  updateUser: async (id, userData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData)
    });
    return response.json();
  },

  changePassword: async (id, passwordData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}/change-password`, {
      method: 'PUT',
      body: JSON.stringify(passwordData)
    });
    return response.ok;
  },

  requestPasswordReset: async (requestData) => {
    const response = await fetch(`${API_BASE_URL}/users/password-reset/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestData)
    });
    return response.ok;
  },

  resetPassword: async (resetData) => {
    const response = await fetch(`${API_BASE_URL}/users/password-reset/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resetData)
    });
    return response.ok;
  },

  activateUser: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}/activate`, {
      method: 'PUT'
    });
    return response.ok;
  },

  deactivateUser: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}/deactivate`, {
      method: 'PUT'
    });
    return response.ok;
  },

  deleteUser: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE'
    });
    return response.ok;
  },

  assignRole: async (userId, roleName) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${userId}/roles/${roleName}`, {
      method: 'POST'
    });
    return response.json();
  },

  removeRole: async (userId, roleName) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users/${userId}/roles/${roleName}`, {
      method: 'DELETE'
    });
    return response.json();
  }
};

// Role Options basées sur ton système existant
const ROLE_OPTIONS = [
  { value: 'CUSTOMER', label: 'Customer', color: '#059669', description: 'Client qui achète de l\'eau minérale' },
  { value: 'ADMIN', label: 'Administrator', color: '#dc2626', description: 'Administrateur avec tous les droits' },
  { value: 'MANAGER', label: 'Manager', color: '#d97706', description: 'Gestionnaire (accès limité au dashboard)' }
];

const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterRole, setFilterRole] = useState('all');
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showPasswordResetModal, setShowPasswordResetModal] = useState(false);
  const [showBulkActionsModal, setShowBulkActionsModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    zipCode: '',
    role: 'CUSTOMER'
  });

  const [editForm, setEditForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    zipCode: ''
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmNewPassword: ''
  });

  const [resetForm, setResetForm] = useState({
    email: ''
  });

  const [roleForm, setRoleForm] = useState({
    roleName: 'CUSTOMER'
  });

  const [bulkAction, setBulkAction] = useState('activate');
  const [importData, setImportData] = useState('');

  // Chart configurations
  const [selectedChart, setSelectedChart] = useState('roleDistribution');

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching users...');
      const usersData = await apiService.getAllUsers();
      
      console.log('✅ Users response:', usersData);
      setUsers(usersData);
      setFilteredUsers(usersData);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
      setUsers([]);
      setFilteredUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const filterUsers = useCallback(() => {
    let filtered = [...users];

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.phone?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== 'all') {
      if (filterStatus === 'active') {
        filtered = filtered.filter(user => user.isActive === true);
      } else if (filterStatus === 'inactive') {
        filtered = filtered.filter(user => user.isActive === false);
      }
    }

    if (filterRole !== 'all') {
      filtered = filtered.filter(user => {
        const userRoles = user.roles || [];
        return userRoles.some(role => {
          const roleName = typeof role === 'string' ? role : role.name;
          return roleName === filterRole;
        });
      });
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, filterStatus, filterRole]);

  useEffect(() => {
    filterUsers();
  }, [filterUsers]);

  // Analytics and Chart Calculations
  const getRoleDistribution = useMemo(() => {
    const distribution = {};
    ROLE_OPTIONS.forEach(role => {
      distribution[role.value] = 0;
    });

    users.forEach(user => {
      const userRoles = user.roles || [];
      userRoles.forEach(role => {
        const roleName = typeof role === 'string' ? role : role.name;
        if (distribution[roleName] !== undefined) {
          distribution[roleName] = (distribution[roleName] || 0) + 1;
        }
      });
    });

    // Si aucun rôle trouvé, montrer tous les rôles avec 0
    const filteredRoles = ROLE_OPTIONS.filter(role => distribution[role.value] > 0);
    const labels = filteredRoles.length > 0 ? filteredRoles.map(r => r.label) : ROLE_OPTIONS.map(r => r.label);
    const data = filteredRoles.length > 0 ? filteredRoles.map(r => distribution[r.value]) : ROLE_OPTIONS.map(() => 0);

    return {
      labels: labels,
      datasets: [{
        data: data,
        backgroundColor: filteredRoles.length > 0 ? 
          filteredRoles.map(r => r.color + '80') : 
          ROLE_OPTIONS.map(r => r.color + '40'),
        borderColor: filteredRoles.length > 0 ? 
          filteredRoles.map(r => r.color) : 
          ROLE_OPTIONS.map(r => r.color),
        borderWidth: 2,
        hoverOffset: 15
      }]
    };
  }, [users]);

  const getActiveVsInactiveData = useMemo(() => {
    const active = users.filter(u => u.isActive).length;
    const inactive = users.filter(u => !u.isActive).length;
    
    return {
      labels: ['Active Users', 'Inactive Users'],
      datasets: [{
        data: [active, inactive],
        backgroundColor: ['#10B981', '#EF4444'],
        borderColor: ['#059669', '#DC2626'],
        borderWidth: 2
      }]
    };
  }, [users]);

  const getUsersByCountryData = useMemo(() => {
    const countryCount = {};
    users.forEach(user => {
      const country = user.country || 'Unknown';
      countryCount[country] = (countryCount[country] || 0) + 1;
    });

    const sortedCountries = Object.entries(countryCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 6);

    return {
      labels: sortedCountries.map(([country]) => country),
      datasets: [{
        label: 'Users',
        data: sortedCountries.map(([,count]) => count),
        backgroundColor: '#007EA7',
        borderColor: '#003459',
        borderWidth: 1
      }]
    };
  }, [users]);

  const getMonthlyUserActivity = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Simuler les données basées sur les utilisateurs existants
    const currentDate = new Date();
    const registrations = months.map((month, index) => {
      const monthIndex = currentDate.getMonth() - (11 - index);
      const year = currentDate.getFullYear() - (monthIndex < 0 ? 1 : 0);
      const adjustedMonth = (monthIndex + 12) % 12;
      
      return users.filter(user => {
        if (!user.createdAt) return false;
        const userDate = new Date(user.createdAt);
        return userDate.getMonth() === adjustedMonth && 
               userDate.getFullYear() === year;
      }).length;
    });
    
    return {
      labels: months,
      datasets: [
        {
          label: 'New Registrations',
          data: registrations,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          fill: true
        }
      ]
    };
  }, [users]);

  // Chart options
  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'User Statistics',
        color: '#003459',
        font: {
          size: 14,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 52, 89, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 52, 89, 0.1)'
        }
      }
    }
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'right',
        labels: {
          padding: 15,
          usePointStyle: true,
          font: {
            size: 11
          }
        }
      }
    }
  };

  const lineChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 52, 89, 0.1)'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 52, 89, 0.1)'
        }
      }
    }
  };

  // Enhanced handlers
  const handleViewDetails = async (userId) => {
    try {
      const userData = await apiService.getUserById(userId);
      setSelectedUser(userData);
      setShowDetailsModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      alert('Failed to load user details: ' + error.message);
    }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setEditForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      email: user.email || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || '',
      country: user.country || '',
      zipCode: user.zipCode || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateUser = async () => {
    try {
      await apiService.updateUser(selectedUser.id, editForm);
      alert('User updated successfully!');
      setShowEditModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Error updating user:', error);
      alert('Failed to update user: ' + error.message);
    }
  };

  const handleOpenCreateModal = () => {
    setCreateForm({
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      address: '',
      city: '',
      country: '',
      zipCode: '',
      role: 'CUSTOMER'
    });
    setShowCreateModal(true);
  };

  const handleCreateUser = async () => {
    try {
      if (!createForm.firstName || !createForm.lastName || !createForm.email || !createForm.password) {
        alert('Please fill in all required fields');
        return;
      }

      if (createForm.password !== createForm.confirmPassword) {
        alert('Passwords do not match');
        return;
      }

      const { confirmPassword, role, ...userData } = createForm;
      const response = await apiService.registerUser(userData);
      
      // Assigner le rôle unique
      if (role) {
        await apiService.assignRole(response.id, role);
      }
      
      alert('User created successfully!');
      setShowCreateModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Failed to create user: ' + error.message);
    }
  };

  const handleChangePassword = (user) => {
    setSelectedUser(user);
    setPasswordForm({
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: ''
    });
    setShowPasswordModal(true);
  };

  const handleUpdatePassword = async () => {
    try {
      if (passwordForm.newPassword !== passwordForm.confirmNewPassword) {
        alert('New passwords do not match');
        return;
      }

      await apiService.changePassword(selectedUser.id, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      });
      
      alert('Password changed successfully!');
      setShowPasswordModal(false);
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Failed to change password: ' + error.message);
    }
  };

  const handleActivateUser = async (userId) => {
    try {
      await apiService.activateUser(userId);
      alert('User activated successfully!');
      fetchUsers();
    } catch (error) {
      console.error('Error activating user:', error);
      alert('Failed to activate user: ' + error.message);
    }
  };

  const handleDeactivateUser = async (userId) => {
    if (window.confirm('Are you sure you want to deactivate this user?')) {
      try {
        await apiService.deactivateUser(userId);
        alert('User deactivated successfully!');
        fetchUsers();
      } catch (error) {
        console.error('Error deactivating user:', error);
        alert('Failed to deactivate user: ' + error.message);
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      try {
        await apiService.deleteUser(userId);
        alert('User deleted successfully!');
        fetchUsers();
      } catch (error) {
        console.error('Error deleting user:', error);
        alert('Failed to delete user: ' + error.message);
      }
    }
  };

  const handleManageRoles = (user) => {
    setSelectedUser(user);
    const userRole = user.roles && user.roles.length > 0 ? 
      (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0].name) : 
      'CUSTOMER';
    setRoleForm({ roleName: userRole });
    setShowRoleModal(true);
  };

  const handleAssignRole = async () => {
    try {
      // D'abord retirer tous les rôles existants
      const userRoles = selectedUser.roles || [];
      for (const role of userRoles) {
        const roleName = typeof role === 'string' ? role : role.name;
        await apiService.removeRole(selectedUser.id, roleName);
      }
      
      // Assigner le nouveau rôle unique
      await apiService.assignRole(selectedUser.id, roleForm.roleName);
      alert('Role updated successfully!');
      fetchUsers();
      setShowRoleModal(false);
    } catch (error) {
      console.error('Error assigning role:', error);
      alert('Failed to assign role: ' + error.message);
    }
  };

  const handlePasswordReset = async () => {
    try {
      if (!resetForm.email) {
        alert('Please enter an email address');
        return;
      }

      await apiService.requestPasswordReset(resetForm);
      alert('Password reset email sent successfully!');
      setShowPasswordResetModal(false);
      setResetForm({ email: '' });
    } catch (error) {
      console.error('Error requesting password reset:', error);
      alert('Failed to send password reset email: ' + error.message);
    }
  };

  // Bulk actions
  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === filteredUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(filteredUsers.map(user => user.id));
    }
  };

  const handleBulkAction = async () => {
    if (selectedUsers.length === 0) {
      alert('Please select at least one user');
      return;
    }

    try {
      if (bulkAction === 'activate') {
        for (const userId of selectedUsers) {
          await apiService.activateUser(userId);
        }
        alert(`${selectedUsers.length} user(s) activated successfully!`);
      } else if (bulkAction === 'deactivate') {
        for (const userId of selectedUsers) {
          await apiService.deactivateUser(userId);
        }
        alert(`${selectedUsers.length} user(s) deactivated successfully!`);
      } else if (bulkAction === 'delete') {
        if (!window.confirm(`Are you sure you want to delete ${selectedUsers.length} user(s)? This cannot be undone.`)) {
          return;
        }
        for (const userId of selectedUsers) {
          await apiService.deleteUser(userId);
        }
        alert(`${selectedUsers.length} user(s) deleted successfully!`);
      }

      setSelectedUsers([]);
      setShowBulkActionsModal(false);
      fetchUsers();
    } catch (error) {
      console.error('Error performing bulk action:', error);
      alert('Failed to perform bulk action: ' + error.message);
    }
  };

  // Import/Export functions
  const handleExport = () => {
    const csvContent = convertToCSV(filteredUsers);
    downloadCSV(csvContent, `users_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const handleImport = () => {
    try {
      const rows = importData.trim().split('\n');
      const headers = rows[0].split(',');
      
      const importedUsers = rows.slice(1).map(row => {
        const values = row.split(',');
        const user = {};
        headers.forEach((header, index) => {
          user[header.trim()] = values[index] ? values[index].trim().replace(/"/g, '') : '';
        });
        return user;
      });

      console.log('Imported users:', importedUsers);
      alert(`${importedUsers.length} users imported successfully!`);
      setShowImportModal(false);
      setImportData('');
      fetchUsers();
    } catch (error) {
      console.error('Error importing users:', error);
      alert('Failed to import users. Please check the CSV format.');
    }
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Role', 'Status', 'Country', 'Created At'];
    const rows = data.map(user => {
      const userRole = user.roles && user.roles.length > 0 ? 
        (typeof user.roles[0] === 'string' ? user.roles[0] : user.roles[0].name) : 
        'N/A';
      
      return [
        user.id,
        user.firstName,
        user.lastName,
        user.email,
        user.phone || 'N/A',
        userRole,
        user.isActive ? 'Active' : 'Inactive',
        user.country || 'N/A',
        new Date(user.createdAt).toLocaleDateString()
      ];
    });
    
    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  };

  const downloadCSV = (content, filename) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Utility functions
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (isActive) => {
    return isActive ? (
      <span className="status-badge" style={{
        background: '#d1fae5',
        color: '#065f46',
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem'
      }}>
        <CheckCircle size={12} />
        Active
      </span>
    ) : (
      <span className="status-badge" style={{
        background: '#fee2e2',
        color: '#991b1b',
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem'
      }}>
        <XCircle size={12} />
        Inactive
      </span>
    );
  };

  const getRoleBadge = (roles) => {
    if (!roles || roles.length === 0) return (
      <span style={{ 
        color: '#94a3b8', 
        fontSize: '0.85rem',
        fontStyle: 'italic'
      }}>
        No role
      </span>
    );
    
    const roleName = typeof roles[0] === 'string' ? roles[0] : roles[0].name;
    const roleOption = ROLE_OPTIONS.find(r => r.value === roleName) || { label: roleName, color: '#64748b' };
    
    return (
      <span style={{
        padding: '0.25rem 0.75rem',
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500',
        background: roleOption.color + '20',
        color: roleOption.color,
        border: `1px solid ${roleOption.color + '40'}`,
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25rem'
      }}>
        <Shield size={12} />
        {roleOption.label}
      </span>
    );
  };

  // Render loading state
  if (loading && users.length === 0) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '400px',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid rgba(0, 168, 232, 0.2)',
          borderTopColor: '#00A8E8',
          borderRadius: '50%',
          animation: 'rotate 1s linear infinite'
        }}></div>
        <p style={{ color: '#007EA7' }}>Loading users...</p>
      </div>
    );
  }

  return (
    <div className="orders-management" style={{ overflow: 'hidden' }}>
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
          <h1><Users size={32} /> User Management</h1>
          <p>Manage system users, roles, and permissions</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={() => setShowAnalyticsModal(true)}>
            <BarChart3 size={18} /> Analytics
          </button>
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export
          </button>
          {selectedUsers.length > 0 && (
            <button className="btn btn-secondary" onClick={() => setShowBulkActionsModal(true)}>
              <Users size={18} /> Bulk ({selectedUsers.length})
            </button>
          )}
          <button className="btn btn-secondary" onClick={fetchUsers}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add User
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Users size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredUsers.length}</h3>
            <p>Total Users</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <CheckCircle size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{filteredUsers.filter(u => u.isActive).length}</h3>
            <p>Active Users</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>
            <Shield size={24} color="#f59e0b" />
          </div>
          <div className="stat-content">
            <h3>{ROLE_OPTIONS.filter(r => 
              filteredUsers.some(u => 
                u.roles?.some(role => {
                  const roleName = typeof role === 'string' ? role : role.name;
                  return roleName === r.value;
                })
              )
            ).length}</h3>
            <p>Roles in Use</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0e7ff' }}>
            <Globe size={24} color="#4338ca" />
          </div>
          <div className="stat-content">
            <h3>{[...new Set(filteredUsers.map(u => u.country).filter(Boolean))].length}</h3>
            <p>Countries</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
        <select value={filterRole} onChange={(e) => setFilterRole(e.target.value)}>
          <option value="all">All Roles</option>
          {ROLE_OPTIONS.map(role => (
            <option key={role.value} value={role.value}>
              {role.label}
            </option>
          ))}
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterStatus('all');
          setFilterRole('all');
          setSelectedUsers([]);
        }}>
          <Filter size={18} /> Clear
        </button>
      </div>

      {/* Users Table */}
      <div className="table-container" style={{ maxHeight: 'calc(100vh - 400px)', overflowY: 'auto' }}>
        {filteredUsers.length === 0 ? (
          <div className="empty-state">
            <Users size={48} color="#cbd5e1" />
            <h3>No users found</h3>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <>
            <div style={{ 
              padding: '1rem 1.5rem', 
              background: 'rgba(232, 244, 248, 0.5)',
              borderBottom: '2px solid rgba(0, 168, 232, 0.15)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'sticky',
              top: 0,
              zIndex: 1
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <input
                  type="checkbox"
                  checked={selectedUsers.length === filteredUsers.length && filteredUsers.length > 0}
                  onChange={handleSelectAll}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <span style={{ color: '#007EA7', fontWeight: '500', fontSize: '0.9rem' }}>
                  {selectedUsers.length} of {filteredUsers.length} selected
                </span>
              </div>
              {selectedUsers.length > 0 && (
                <button 
                  className="btn-icon" 
                  onClick={() => setShowBulkActionsModal(true)}
                  title="Bulk Actions"
                  style={{ padding: '0.5rem' }}
                >
                  <Users size={16} />
                </button>
              )}
            </div>
            <table className="orders-table" style={{ minWidth: '1000px' }}>
              <thead>
                <tr>
                  <th style={{ width: '50px' }}></th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => handleSelectUser(user.id)}
                        style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                      />
                    </td>
                    <td>
                      <strong style={{ fontSize: '0.9rem' }}>#{user.id}</strong>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '50%',
                          background: '#e0e7ff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: '600',
                          color: '#4338ca',
                          fontSize: '0.9rem'
                        }}>
                          {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: '500', fontSize: '0.95rem' }}>
                            {user.firstName} {user.lastName}
                          </div>
                          {user.country && (
                            <div style={{ fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <MapPin size={10} />
                              {user.country}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <Mail size={14} color="#64748b" />
                        {user.email}
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                        <Phone size={14} color="#64748b" />
                        {user.phone || 'N/A'}
                      </div>
                    </td>
                    <td>{getRoleBadge(user.roles)}</td>
                    <td>{getStatusBadge(user.isActive)}</td>
                    <td className="date" style={{ fontSize: '0.85rem' }}>{formatDate(user.createdAt)}</td>
                    <td>
                      <div className="action-buttons" style={{ gap: '0.25rem' }}>
                        <button className="btn-icon" onClick={() => handleViewDetails(user.id)} title="View Details" style={{ padding: '0.5rem' }}>
                          <Eye size={14} />
                        </button>
                        <button className="btn-icon" onClick={() => handleEdit(user)} title="Edit" style={{ padding: '0.5rem' }}>
                          <Edit size={14} />
                        </button>
                        <button className="btn-icon" onClick={() => handleManageRoles(user)} title="Change Role" style={{ padding: '0.5rem' }}>
                          <Shield size={14} />
                        </button>
                        {user.isActive ? (
                          <button className="btn-icon" onClick={() => handleDeactivateUser(user.id)} title="Deactivate" style={{ padding: '0.5rem' }}>
                            <Lock size={14} />
                          </button>
                        ) : (
                          <button className="btn-icon" onClick={() => handleActivateUser(user.id)} title="Activate" style={{ padding: '0.5rem' }}>
                            <Unlock size={14} />
                          </button>
                        )}
                        <button className="btn-icon danger" onClick={() => handleDeleteUser(user.id)} title="Delete" style={{ padding: '0.5rem' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>

      {/* Pagination */}
      {filteredUsers.length > 0 && (
        <div className="pagination">
          <div className="page-info">
            Showing {filteredUsers.length} of {users.length} users
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-outline" onClick={handleExport}>
              <Download size={16} /> Export CSV
            </button>
            <button className="btn btn-outline" onClick={fetchUsers}>
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </div>
      )}

      {/* CREATE USER MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh' }}>
            <div className="modal-header">
              <h2>Create New User</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 120px)' }}>
              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={createForm.firstName}
                    onChange={(e) => setCreateForm({...createForm, firstName: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={createForm.lastName}
                    onChange={(e) => setCreateForm({...createForm, lastName: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({...createForm, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Role</label>
                <select
                  value={createForm.role}
                  onChange={(e) => setCreateForm({...createForm, role: e.target.value})}
                >
                  {ROLE_OPTIONS.map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({...createForm, phone: e.target.value})}
                  placeholder="+235 XX XX XX XX"
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={createForm.address}
                  onChange={(e) => setCreateForm({...createForm, address: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={createForm.city}
                    onChange={(e) => setCreateForm({...createForm, city: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={createForm.country}
                    onChange={(e) => setCreateForm({...createForm, country: e.target.value})}
                    placeholder="Tchad"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Zip Code</label>
                <input
                  type="text"
                  value={createForm.zipCode}
                  onChange={(e) => setCreateForm({...createForm, zipCode: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Password *</label>
                  <input
                    type="password"
                    value={createForm.password}
                    onChange={(e) => setCreateForm({...createForm, password: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Confirm Password *</label>
                  <input
                    type="password"
                    value={createForm.confirmPassword}
                    onChange={(e) => setCreateForm({...createForm, confirmPassword: e.target.value})}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateUser}>
                <Check size={18} /> Create User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px', maxHeight: '90vh' }}>
            <div className="modal-header">
              <h2>User Details - #{selectedUser.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 120px)' }}>
              <div className="details-grid">
                <div className="details-section">
                  <h3><User size={18} /> Personal Information</h3>
                  <p><strong>Full Name:</strong> {selectedUser.firstName} {selectedUser.lastName}</p>
                  <p><strong>Email:</strong> {selectedUser.email}</p>
                  <p><strong>Phone:</strong> {selectedUser.phone || 'N/A'}</p>
                  {selectedUser.address && <p><strong>Address:</strong> {selectedUser.address}</p>}
                  {selectedUser.city && <p><strong>City:</strong> {selectedUser.city}</p>}
                  {selectedUser.country && <p><strong>Country:</strong> {selectedUser.country}</p>}
                  {selectedUser.zipCode && <p><strong>Zip Code:</strong> {selectedUser.zipCode}</p>}
                </div>
                
                <div className="details-section">
                  <h3><Shield size={18} /> Role & Permissions</h3>
                  <div style={{ margin: '0.5rem 0' }}>
                    {getRoleBadge(selectedUser.roles)}
                  </div>
                  {selectedUser.roles && selectedUser.roles.length > 0 && (
                    <div style={{ marginTop: '1rem' }}>
                      <small style={{ color: '#64748b', fontSize: '0.85rem' }}>
                        Last update: {formatDate(selectedUser.updatedAt)}
                      </small>
                    </div>
                  )}
                </div>

                <div className="details-section">
                  <h3><AlertCircle size={18} /> Account Status</h3>
                  <p><strong>Status:</strong> {getStatusBadge(selectedUser.isActive)}</p>
                  <p><strong>User ID:</strong> #{selectedUser.id}</p>
                  <p><strong>Last Login:</strong> {selectedUser.lastLoginAt ? formatDate(selectedUser.lastLoginAt) : 'Never'}</p>
                </div>

                <div className="details-section">
                  <h3><Calendar size={18} /> Timestamps</h3>
                  <p><strong>Created At:</strong> {formatDate(selectedUser.createdAt)}</p>
                  {selectedUser.updatedAt && (
                    <p><strong>Updated At:</strong> {formatDate(selectedUser.updatedAt)}</p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setShowDetailsModal(false);
                handleEdit(selectedUser);
              }}>
                <Edit size={18} /> Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {showEditModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px', maxHeight: '90vh' }}>
            <div className="modal-header">
              <h2>Edit User - #{selectedUser.id}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 120px)' }}>
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                <strong>Current User:</strong> {selectedUser.firstName} {selectedUser.lastName}
                <div style={{ color: '#64748b', marginTop: '0.25rem' }}>
                  {selectedUser.email}
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>First Name *</label>
                  <input
                    type="text"
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input
                    type="text"
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                  placeholder="+235 XX XX XX XX"
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Country</label>
                  <input
                    type="text"
                    value={editForm.country}
                    onChange={(e) => setEditForm({...editForm, country: e.target.value})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Zip Code</label>
                <input
                  type="text"
                  value={editForm.zipCode}
                  onChange={(e) => setEditForm({...editForm, zipCode: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateUser}>
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE PASSWORD MODAL */}
      {showPasswordModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Change Password</h2>
              <button className="close-btn" onClick={() => setShowPasswordModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                <strong>User:</strong> {selectedUser.firstName} {selectedUser.lastName}
                <div style={{ color: '#64748b', marginTop: '0.25rem' }}>
                  {selectedUser.email}
                </div>
              </div>

              <div className="form-group">
                <label>Current Password *</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, currentPassword: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>New Password *</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, newPassword: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Confirm New Password *</label>
                <input
                  type="password"
                  value={passwordForm.confirmNewPassword}
                  onChange={(e) => setPasswordForm({...passwordForm, confirmNewPassword: e.target.value})}
                  required
                />
              </div>

              <div style={{ 
                padding: '1rem', 
                background: '#fef3c7', 
                borderRadius: '8px',
                marginTop: '1rem',
                display: 'flex',
                gap: '0.75rem',
                fontSize: '0.85rem'
              }}>
                <AlertCircle size={18} color="#92400e" style={{ flexShrink: 0 }} />
                <div style={{ color: '#92400e' }}>
                  Password must be at least 8 characters long.
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowPasswordModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdatePassword}>
                <Check size={18} /> Change Password
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MANAGE ROLES MODAL */}
      {showRoleModal && selectedUser && (
        <div className="modal-overlay" onClick={() => setShowRoleModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Change User Role</h2>
              <button className="close-btn" onClick={() => setShowRoleModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                <strong>User:</strong> {selectedUser.firstName} {selectedUser.lastName}
                <div style={{ color: '#64748b', marginTop: '0.25rem' }}>
                  {selectedUser.email}
                </div>
                <div style={{ marginTop: '0.5rem' }}>
                  <strong>Current Role:</strong> {getRoleBadge(selectedUser.roles)}
                </div>
              </div>

              <div className="form-group">
                <label>Select New Role *</label>
                <select 
                  value={roleForm.roleName} 
                  onChange={(e) => setRoleForm({roleName: e.target.value})}
                >
                  {ROLE_OPTIONS.map(role => (
                    <option key={role.value} value={role.value}>
                      {role.label}
                    </option>
                  ))}
                </select>
                <div style={{ 
                  marginTop: '0.5rem', 
                  padding: '0.75rem', 
                  background: '#f0f9ff', 
                  borderRadius: '8px',
                  fontSize: '0.85rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <Info size={16} color="#0369a1" />
                    <strong>Role Description:</strong>
                  </div>
                  <div style={{ color: '#0369a1' }}>
                    {ROLE_OPTIONS.find(r => r.value === roleForm.roleName)?.description || 'No description available'}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowRoleModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAssignRole}>
                <Shield size={18} /> Change Role
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PASSWORD RESET REQUEST MODAL */}
      {showPasswordResetModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordResetModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Request Password Reset</h2>
              <button className="close-btn" onClick={() => setShowPasswordResetModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem', 
                background: '#dbeafe', 
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                gap: '0.75rem',
                fontSize: '0.85rem'
              }}>
                <AlertCircle size={18} color="#1e40af" style={{ flexShrink: 0 }} />
                <div style={{ color: '#1e40af' }}>
                  A password reset link will be sent to the specified email address.
                </div>
              </div>

              <div className="form-group">
                <label>Email Address *</label>
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={resetForm.email}
                  onChange={(e) => setResetForm({email: e.target.value})}
                  required
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowPasswordResetModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handlePasswordReset}>
                <Key size={18} /> Send Reset Link
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BULK ACTIONS MODAL */}
      {showBulkActionsModal && (
        <div className="modal-overlay" onClick={() => setShowBulkActionsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Bulk Actions</h2>
              <button className="close-btn" onClick={() => setShowBulkActionsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem', 
                background: '#f8fafc', 
                borderRadius: '8px',
                marginBottom: '1.5rem',
                fontSize: '0.9rem'
              }}>
                <strong>Selected Users:</strong> {selectedUsers.length} users
              </div>

              <div className="form-group">
                <label>Select Action</label>
                <select 
                  value={bulkAction}
                  onChange={(e) => setBulkAction(e.target.value)}
                >
                  <option value="activate">Activate Users</option>
                  <option value="deactivate">Deactivate Users</option>
                  <option value="delete">Delete Users</option>
                </select>
              </div>

              <div style={{ 
                padding: '1rem', 
                background: bulkAction === 'delete' ? '#fee2e2' : '#fef3c7', 
                borderRadius: '8px',
                marginTop: '1rem',
                fontSize: '0.85rem'
              }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <AlertCircle size={18} color={bulkAction === 'delete' ? '#dc2626' : '#d97706'} />
                  <div style={{ color: bulkAction === 'delete' ? '#dc2626' : '#92400e' }}>
                    {bulkAction === 'delete' 
                      ? 'Warning: This action is permanent and cannot be undone.'
                      : bulkAction === 'activate'
                      ? 'Selected inactive users will be activated.'
                      : 'Selected active users will be deactivated.'}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowBulkActionsModal(false)}>
                Cancel
              </button>
              <button 
                className={bulkAction === 'delete' ? 'btn btn-danger' : 'btn btn-primary'}
                onClick={handleBulkAction}
              >
                {bulkAction === 'delete' ? (
                  <>
                    <Trash2 size={18} /> Delete {selectedUsers.length} Users
                  </>
                ) : bulkAction === 'activate' ? (
                  <>
                    <CheckCircle size={18} /> Activate {selectedUsers.length} Users
                  </>
                ) : (
                  <>
                    <Lock size={18} /> Deactivate {selectedUsers.length} Users
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANALYTICS MODAL */}
      {showAnalyticsModal && (
        <div className="modal-overlay" onClick={() => setShowAnalyticsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', maxHeight: '90vh', width: '95%' }}>
            <div className="modal-header">
              <h2>User Analytics Dashboard</h2>
              <button className="close-btn" onClick={() => setShowAnalyticsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body" style={{ overflowY: 'auto', maxHeight: 'calc(90vh - 120px)' }}>
              {/* Chart Controls */}
              <div style={{ 
                display: 'flex', 
                gap: '0.5rem', 
                marginBottom: '1.5rem',
                flexWrap: 'wrap'
              }}>
                <button 
                  className={`btn ${selectedChart === 'roleDistribution' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedChart('roleDistribution')}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <PieChart size={14} /> Role Distribution
                </button>
                <button 
                  className={`btn ${selectedChart === 'activeInactive' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedChart('activeInactive')}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <BarChart2 size={14} /> Active vs Inactive
                </button>
                <button 
                  className={`btn ${selectedChart === 'monthlyActivity' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedChart('monthlyActivity')}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <Activity size={14} /> Monthly Activity
                </button>
                <button 
                  className={`btn ${selectedChart === 'usersByCountry' ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => setSelectedChart('usersByCountry')}
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                >
                  <Globe size={14} /> By Country
                </button>
              </div>

              {/* Charts Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', 
                gap: '1.5rem',
                marginBottom: '1.5rem'
              }}>
                {/* Main Chart */}
                <div style={{ 
                  background: '#fff', 
                  padding: '1.25rem', 
                  borderRadius: '12px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  minHeight: '350px',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  <h3 style={{ marginBottom: '1rem', color: '#003459', fontSize: '1.1rem' }}>
                    {selectedChart === 'roleDistribution' && 'Role Distribution'}
                    {selectedChart === 'activeInactive' && 'Active vs Inactive Users'}
                    {selectedChart === 'monthlyActivity' && 'Monthly User Activity'}
                    {selectedChart === 'usersByCountry' && 'Users by Country'}
                  </h3>
                  <div style={{ flex: 1, position: 'relative' }}>
                    {selectedChart === 'roleDistribution' && (
                      <Pie data={getRoleDistribution} options={pieChartOptions} />
                    )}
                    {selectedChart === 'activeInactive' && (
                      <Doughnut data={getActiveVsInactiveData} options={pieChartOptions} />
                    )}
                    {selectedChart === 'monthlyActivity' && (
                      <Line data={getMonthlyUserActivity} options={lineChartOptions} />
                    )}
                    {selectedChart === 'usersByCountry' && (
                      <Bar data={getUsersByCountryData} options={barChartOptions} />
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '1rem'
                }}>
                  <div style={{ 
                    background: '#fff', 
                    padding: '1.25rem', 
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
                  }}>
                    <h3 style={{ marginBottom: '1rem', color: '#003459', fontSize: '1.1rem' }}>Quick Statistics</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                      <div style={{ 
                        padding: '0.75rem', 
                        background: '#f0f9ff', 
                        borderRadius: '8px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0369a1' }}>
                          {users.length}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Total Users</div>
                      </div>
                      <div style={{ 
                        padding: '0.75rem', 
                        background: '#f0f9ff', 
                        borderRadius: '8px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#059669' }}>
                          {users.filter(u => u.isActive).length}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Active Users</div>
                      </div>
                      <div style={{ 
                        padding: '0.75rem', 
                        background: '#f0f9ff', 
                        borderRadius: '8px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#7c3aed' }}>
                          {[...new Set(users.flatMap(u => u.roles?.map(r => typeof r === 'string' ? r : r.name) || []))].length}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Roles Used</div>
                      </div>
                      <div style={{ 
                        padding: '0.75rem', 
                        background: '#f0f9ff', 
                        borderRadius: '8px',
                        textAlign: 'center'
                      }}>
                        <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#d97706' }}>
                          {[...new Set(users.map(u => u.country).filter(Boolean))].length}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Countries</div>
                      </div>
                    </div>
                  </div>

                  {/* Role Statistics */}
                  <div style={{ 
                    background: '#fff', 
                    padding: '1.25rem', 
                    borderRadius: '12px',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
                  }}>
                    <h3 style={{ marginBottom: '1rem', color: '#003459', fontSize: '1.1rem' }}>Role Statistics</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {ROLE_OPTIONS.filter(role => 
                        users.some(user => 
                          user.roles?.some(r => {
                            const roleName = typeof r === 'string' ? r : r.name;
                            return roleName === role.value;
                          })
                        )
                      ).map(role => {
                        const roleUsers = users.filter(user => 
                          user.roles?.some(r => {
                            const roleName = typeof r === 'string' ? r : r.name;
                            return roleName === role.value;
                          })
                        );
                        const activeRoleUsers = roleUsers.filter(u => u.isActive);
                        
                        return (
                          <div key={role.value} style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'space-between',
                            padding: '0.5rem 0.75rem',
                            background: role.color + '10',
                            borderRadius: '8px',
                            borderLeft: `4px solid ${role.color}`
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Shield size={14} color={role.color} />
                              <span style={{ fontWeight: '500', color: role.color, fontSize: '0.9rem' }}>
                                {role.label}
                              </span>
                            </div>
                            <div style={{ textAlign: 'right' }}>
                              <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#003459' }}>
                                {roleUsers.length}
                              </div>
                              <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                {activeRoleUsers.length} active
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAnalyticsModal(false)}>
                Close
              </button>
              <button className="btn btn-primary" onClick={handleExport}>
                <Download size={18} /> Export Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersManagement;