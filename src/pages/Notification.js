import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css';
import { 
  Search, Filter, Eye, Trash2, Download, RefreshCw, Bell, Mail, MailOpen,
  CheckCircle, Circle, Package, Truck, CreditCard, AlertCircle, Tag, Settings,
  Check, X, Plus, Clock, ExternalLink, Trash, CheckCheck, FileText, User
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') || 
                localStorage.getItem('authToken') || 
                sessionStorage.getItem('token') ||
                sessionStorage.getItem('authToken');
  
  console.log('🔑 Token retrieved:', token ? 'Token exists' : 'No token found');
  return token;
};

const getUserId = () => {
  const userId = localStorage.getItem('userId') || 
                 localStorage.getItem('user_id') ||
                 sessionStorage.getItem('userId') ||
                 sessionStorage.getItem('user_id');
  return userId;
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
    console.log('📤 With headers:', { ...headers, Authorization: 'Bearer ***' });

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
      console.error('❌ API Error:', response.status, error);
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // Notification endpoints
  createNotification: async (notificationData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications`, {
      method: 'POST',
      body: JSON.stringify(notificationData)
    });
    const result = await response.json();
    return result;
  },
  
  getNotificationById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/${id}`);
    const result = await response.json();
    return result.data || result;
  },
  
  getUserNotifications: async (userId, page = 0, size = 20) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/notifications/user/${userId}?page=${page}&size=${size}`
    );
    const result = await response.json();
    console.log('📥 User notifications response:', result);
    return result.data || result;
  },
  
  getUnreadNotifications: async (userId, page = 0, size = 20) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/notifications/user/${userId}/unread?page=${page}&size=${size}`
    );
    const result = await response.json();
    return result.data || result;
  },
  
  getNotificationsByType: async (userId, type, page = 0, size = 20) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/notifications/user/${userId}/type/${type}?page=${page}&size=${size}`
    );
    const result = await response.json();
    return result.data || result;
  },
  
  getNotificationCount: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/user/${userId}/count`);
    const result = await response.json();
    return result.data || result;
  },
  
  getNotificationsByOrderId: async (orderId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/order/${orderId}`);
    const result = await response.json();
    return result.data || result;
  },
  
  getNotificationsByProductId: async (productId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/product/${productId}`);
    const result = await response.json();
    return result.data || result;
  },
  
  updateNotification: async (id, notificationData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/${id}`, {
      method: 'PUT',
      body: JSON.stringify(notificationData)
    });
    const result = await response.json();
    return result;
  },
  
  markAsRead: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/${id}/read`, {
      method: 'PATCH'
    });
    const result = await response.json();
    return result;
  },
  
  markAsUnread: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/${id}/unread`, {
      method: 'PATCH'
    });
    const result = await response.json();
    return result;
  },
  
  markAllAsRead: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/user/${userId}/read-all`, {
      method: 'PATCH'
    });
    const result = await response.json();
    return result;
  },
  
  deleteNotification: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/${id}`, {
      method: 'DELETE'
    });
    const result = await response.json();
    return result;
  },
  
  deleteAllUserNotifications: async (userId) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/notifications/user/${userId}`, {
      method: 'DELETE'
    });
    const result = await response.json();
    return result;
  },
  
  deleteOldReadNotifications: async (userId, daysOld = 30) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/notifications/user/${userId}/cleanup?daysOld=${daysOld}`,
      { method: 'DELETE' }
    );
    const result = await response.json();
    return result;
  },

  // Fetch users
  getAllUsers: async () => {
    try {
      console.log('🔄 Fetching all users...');
      const response = await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
      const data = await response.json();
      console.log('✅ Users API Response:', data);
      
      let usersData = [];
      
      if (Array.isArray(data)) {
        usersData = data;
      } else if (data && data.success && Array.isArray(data.data)) {
        usersData = data.data;
      } else if (data && Array.isArray(data.data)) {
        usersData = data.data;
      } else if (data && data.content && Array.isArray(data.content)) {
        usersData = data.content;
      }
      
      console.log(`✅ Successfully parsed ${usersData.length} users`);
      return usersData;
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      return [];
    }
  },

  // Fetch orders
  getAllOrders: async () => {
    try {
      console.log('🔄 Fetching all orders...');
      const response = await apiService.fetchWithAuth(
        `${API_BASE_URL}/orders?page=0&size=1000`
      );
      const data = await response.json();
      console.log('✅ Orders API Response:', data);
      
      let ordersData = [];
      
      if (Array.isArray(data)) {
        ordersData = data;
      } else if (data && data.success && data.data) {
        if (data.data.content && Array.isArray(data.data.content)) {
          ordersData = data.data.content;
        } else if (Array.isArray(data.data)) {
          ordersData = data.data;
        }
      } else if (data && data.content && Array.isArray(data.content)) {
        ordersData = data.content;
      }
      
      console.log(`✅ Successfully parsed ${ordersData.length} orders`);
      return ordersData;
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      return [];
    }
  },

  // Fetch products
  getAllProducts: async () => {
    try {
      console.log('🔄 Fetching all products...');
      const response = await apiService.fetchWithAuth(
        `${API_BASE_URL}/products?page=0&size=1000`
      );
      const data = await response.json();
      console.log('✅ Products API Response:', data);
      
      let productsData = [];
      
      if (Array.isArray(data)) {
        productsData = data;
      } else if (data && data.success && data.data) {
        if (data.data.content && Array.isArray(data.data.content)) {
          productsData = data.data.content;
        } else if (Array.isArray(data.data)) {
          productsData = data.data;
        }
      } else if (data && data.content && Array.isArray(data.content)) {
        productsData = data.content;
      }
      
      console.log(`✅ Successfully parsed ${productsData.length} products`);
      return productsData;
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      return [];
    }
  }
};

const NotificationManagement = () => {
  const [notifications, setNotifications] = useState([]);
  const [filteredNotifications, setFilteredNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [notificationCount, setNotificationCount] = useState({ total: 0, unread: 0 });
  
  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCleanupModal, setShowCleanupModal] = useState(false);
  
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [cleanupDays, setCleanupDays] = useState(30);
  
  // Form states
  const [createForm, setCreateForm] = useState({
    userId: '',
    type: 'system',
    title: '',
    message: '',
    link: '',
    relatedOrderId: '',
    relatedProductId: ''
  });

  const [editForm, setEditForm] = useState({
    type: 'system',
    title: '',
    message: '',
    link: '',
    relatedOrderId: '',
    relatedProductId: ''
  });

  // Dropdown data
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);





const fetchNotifications = useCallback(async (page = 0) => {
  try {
    setLoading(true);
    
    console.log('🔄 Fetching ALL notifications from ALL users, page:', page);
    
    // Construire l'URL en fonction du filtre
    let url;
    if (filterType === 'unread') {
      // Pour "unread", on doit utiliser l'endpoint par utilisateur
      const userId = getUserId();
      if (!userId) {
        alert('Please login to view unread notifications');
        return;
      }
      url = `${API_BASE_URL}/notifications/user/${userId}/unread?page=${page}&size=20`;
    } else if (filterType !== 'all') {
      // Pour les types spécifiques, on doit aussi utiliser l'endpoint par utilisateur
      const userId = getUserId();
      if (!userId) {
        alert('Please login to view filtered notifications');
        return;
      }
      url = `${API_BASE_URL}/notifications/user/${userId}/type/${filterType}?page=${page}&size=20`;
    } else {
      // Pour "all", utiliser le nouvel endpoint qui retourne TOUTES les notifications
      url = `${API_BASE_URL}/notifications/all?page=${page}&size=20`;
    }
    
    const response = await apiService.fetchWithAuth(url);
    const result = await response.json();
    
    console.log('✅ Raw API Response:', result);
    
    // Extraction des notifications
    let notificationsList = [];
    let paginationInfo = {
      totalPages: 1,
      totalElements: 0,
      currentPage: page
    };
    
    // Cas 1: Response directe est une Page Spring
    if (result && result.content && Array.isArray(result.content)) {
      notificationsList = result.content;
      paginationInfo.totalPages = result.totalPages || 1;
      paginationInfo.totalElements = result.totalElements || 0;
    }
    // Cas 2: Response.data est une Page Spring
    else if (result && result.data && result.data.content && Array.isArray(result.data.content)) {
      notificationsList = result.data.content;
      paginationInfo.totalPages = result.data.totalPages || 1;
      paginationInfo.totalElements = result.data.totalElements || 0;
    }
    // Cas 3: Response est un array direct
    else if (Array.isArray(result)) {
      notificationsList = result;
      paginationInfo.totalElements = result.length;
    }
    // Cas 4: Response.data est un array
    else if (result && Array.isArray(result.data)) {
      notificationsList = result.data;
      paginationInfo.totalElements = result.data.length;
    }
    
    console.log(`📊 Parsed ${notificationsList.length} notifications from ALL users`);
    console.log('📄 Pagination:', paginationInfo);
    
    setNotifications(notificationsList);
    setFilteredNotifications(notificationsList);
    setTotalPages(paginationInfo.totalPages);
    setTotalElements(paginationInfo.totalElements);
    setCurrentPage(page);
    
    // Pour le count, afficher le total global
    setNotificationCount({
      total: paginationInfo.totalElements,
      unread: notificationsList.filter(n => !n.isRead).length
    });
    
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    console.error('❌ Error details:', error.message);
    
    if (error.message.includes('Authentication')) {
      alert('Session expired. Please login again.');
    } else {
      alert('Failed to load notifications: ' + error.message);
    }
    
    setNotifications([]);
    setFilteredNotifications([]);
    setTotalPages(1);
    setTotalElements(0);
  } finally {
    setLoading(false);
  }
}, [filterType]);
  const fetchUsers = useCallback(async () => {
    try {
      setLoadingUsers(true);
      const usersData = await apiService.getAllUsers();
      setUsers(usersData);
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      setUsers([]);
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      setLoadingOrders(true);
      const ordersData = await apiService.getAllOrders();
      setOrders(ordersData);
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      setLoadingProducts(true);
      const productsData = await apiService.getAllProducts();
      setProducts(productsData);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications(0);
  }, [fetchNotifications]);

  const filterNotifications = useCallback(() => {
    let filtered = [...notifications];

    if (searchTerm) {
      filtered = filtered.filter(notification =>
        (notification.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        notification.message?.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    setFilteredNotifications(filtered);
  }, [notifications, searchTerm]);

  useEffect(() => {
    filterNotifications();
  }, [filterNotifications]);

  const handleViewDetails = (notification) => {
    setSelectedNotification(notification);
    setShowDetailsModal(true);
    
    if (!notification.isRead) {
      handleMarkAsRead(notification.id, false);
    }
  };

  const handleEdit = async (notification) => {
    setSelectedNotification(notification);
    setEditForm({
      type: notification.type || 'system',
      title: notification.title || '',
      message: notification.message || '',
      link: notification.link || '',
      relatedOrderId: notification.relatedOrderId || '',
      relatedProductId: notification.relatedProductId || ''
    });
    
    try {
      await Promise.all([
        fetchUsers(),
        fetchOrders(),
        fetchProducts()
      ]);
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
    
    setShowEditModal(true);
  };

  const handleUpdateNotification = async () => {
    try {
      if (!editForm.title.trim()) {
        alert('Please enter a title');
        return;
      }
      if (!editForm.message.trim()) {
        alert('Please enter a message');
        return;
      }

      const updateData = {
        type: editForm.type,
        title: editForm.title.trim(),
        message: editForm.message.trim(),
        link: editForm.link?.trim() || null,
        relatedOrderId: editForm.relatedOrderId ? parseInt(editForm.relatedOrderId) : null,
        relatedProductId: editForm.relatedProductId ? parseInt(editForm.relatedProductId) : null
      };

      console.log('📤 Updating notification:', updateData);
      const response = await apiService.updateNotification(selectedNotification.id, updateData);
      
      if (response.success || response.data) {
        alert('Notification updated successfully!');
        setShowEditModal(false);
        fetchNotifications(currentPage);
      } else {
        alert(response.message || 'Failed to update notification');
      }
    } catch (error) {
      console.error('Error updating notification:', error);
      alert('Failed to update notification: ' + error.message);
    }
  };

  const handleOpenCreateModal = async () => {
    const userId = getUserId();
    setCreateForm({
      userId: userId || '',
      type: 'system',
      title: '',
      message: '',
      link: '',
      relatedOrderId: '',
      relatedProductId: ''
    });
    
    try {
      await Promise.all([
        fetchUsers(),
        fetchOrders(),
        fetchProducts()
      ]);
    } catch (error) {
      console.error('Error loading dropdowns:', error);
    }
    
    setShowCreateModal(true);
  };




  const handleCreateNotification = async () => {
  try {
    if (!createForm.userId) {
      alert('Please select a user');
      return;
    }
    if (!createForm.title.trim()) {
      alert('Please enter a title');
      return;
    }
    if (!createForm.message.trim()) {
      alert('Please enter a message');
      return;
    }

    const createData = {
      userId: parseInt(createForm.userId),
      type: createForm.type,
      title: createForm.title.trim(),
      message: createForm.message.trim(),
      link: createForm.link?.trim() || null,
      relatedOrderId: createForm.relatedOrderId ? parseInt(createForm.relatedOrderId) : null,
      relatedProductId: createForm.relatedProductId ? parseInt(createForm.relatedProductId) : null
    };

    console.log('📤 Creating notification:', createData);
    const response = await apiService.createNotification(createData);
    console.log('✅ Create response:', response);
    
    // IMPORTANT: Vérifier si la notification a été créée
    if (response && (response.id || response.data?.id)) {
      alert('Notification created successfully!');
      setShowCreateModal(false);
      
      // Attendre un peu avant de rafraîchir
      setTimeout(() => {
        fetchNotifications(0);
      }, 500);
    } else {
      alert(response.message || 'Failed to create notification');
    }
  } catch (error) {
    console.error('Error creating notification:', error);
    alert('Failed to create notification: ' + error.message);
  }
};

  const handleMarkAsRead = async (notificationId, showAlert = true) => {
    try {
      const response = await apiService.markAsRead(notificationId);
      
      if (response.success || response.data) {
        if (showAlert) {
          alert('Notification marked as read!');
        }
        fetchNotifications(currentPage);
      } else {
        alert(response.message || 'Failed to mark as read');
      }
    } catch (error) {
      console.error('Error marking as read:', error);
      if (showAlert) {
        alert('Failed to mark as read: ' + error.message);
      }
    }
  };

  const handleMarkAsUnread = async (notificationId) => {
    try {
      const response = await apiService.markAsUnread(notificationId);
      
      if (response.success || response.data) {
        alert('Notification marked as unread!');
        fetchNotifications(currentPage);
      } else {
        alert(response.message || 'Failed to mark as unread');
      }
    } catch (error) {
      console.error('Error marking as unread:', error);
      alert('Failed to mark as unread: ' + error.message);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const userId = getUserId();
      if (!userId) {
        alert('User ID not found');
        return;
      }

      const result = await apiService.markAllAsRead(userId);
      
      if (result.success || result.data) {
        const count = result.count || result.data?.count || 0;
        alert(`${count} notifications marked as read!`);
        fetchNotifications(currentPage);
      } else {
        alert(result.message || 'Failed to mark all as read');
      }
    } catch (error) {
      console.error('Error marking all as read:', error);
      alert('Failed to mark all as read: ' + error.message);
    }
  };

  const handleDelete = async (notificationId) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        const response = await apiService.deleteNotification(notificationId);
        
        if (response.success || response.data) {
          alert('Notification deleted successfully!');
          fetchNotifications(currentPage);
        } else {
          alert(response.message || 'Failed to delete notification');
        }
      } catch (error) {
        console.error('Error deleting notification:', error);
        alert('Failed to delete notification: ' + error.message);
      }
    }
  };

  const handleDeleteAll = async () => {
    if (window.confirm('Are you sure you want to delete ALL notifications? This action cannot be undone.')) {
      try {
        const userId = getUserId();
        if (!userId) {
          alert('User ID not found');
          return;
        }

        const response = await apiService.deleteAllUserNotifications(userId);
        
        if (response.success || response.data) {
          alert('All notifications deleted successfully!');
          fetchNotifications(0);
        } else {
          alert(response.message || 'Failed to delete all notifications');
        }
      } catch (error) {
        console.error('Error deleting all notifications:', error);
        alert('Failed to delete all notifications: ' + error.message);
      }
    }
  };

  const handleCleanupOldNotifications = async () => {
    try {
      const userId = getUserId();
      if (!userId) {
        alert('User ID not found');
        return;
      }

      const result = await apiService.deleteOldReadNotifications(userId, cleanupDays);
      
      if (result.success || result.data) {
        const count = result.count || result.data?.count || 0;
        alert(`${count} old read notifications deleted!`);
        setShowCleanupModal(false);
        fetchNotifications(currentPage);
      } else {
        alert(result.message || 'Failed to cleanup notifications');
      }
    } catch (error) {
      console.error('Error cleaning up notifications:', error);
      alert('Failed to cleanup notifications: ' + error.message);
    }
  };

  const handleExport = () => {
    const csvContent = convertToCSV(filteredNotifications);
    downloadCSV(csvContent, `notifications_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const convertToCSV = (data) => {
    const headers = ['ID', 'Type', 'Title', 'Message', 'Read', 'Created', 'Link'];
    const rows = data.map(notification => [
      notification.id,
      notification.type,
      notification.title,
      notification.message?.substring(0, 100) || '',
      notification.isRead ? 'Yes' : 'No',
      new Date(notification.createdAt).toLocaleDateString(),
      notification.link || 'N/A'
    ]);
    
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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

  const getNotificationTypeIcon = (type) => {
    switch (type) {
      case 'order':
        return <Package size={18} color="#2563eb" />;
      case 'delivery':
        return <Truck size={18} color="#059669" />;
      case 'payment':
        return <CreditCard size={18} color="#9c27b0" />;
      case 'system':
        return <Settings size={18} color="#64748b" />;
      case 'promotion':
        return <Tag size={18} color="#ea580c" />;
      default:
        return <Bell size={18} color="#64748b" />;
    }
  };

  const getNotificationTypeBadge = (type) => {
    const styles = {
      order: { bg: '#dbeafe', color: '#2563eb', text: 'Order' },
      delivery: { bg: '#d1fae5', color: '#059669', text: 'Delivery' },
      payment: { bg: '#f3e5f5', color: '#9c27b0', text: 'Payment' },
      system: { bg: '#f1f5f9', color: '#64748b', text: 'System' },
      promotion: { bg: '#fed7aa', color: '#ea580c', text: 'Promotion' }
    };
    const style = styles[type] || { bg: '#f1f5f9', color: '#64748b', text: type };
    
    return (
      <div style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        padding: '0.35rem 0.75rem',
        background: style.bg,
        color: style.color,
        borderRadius: '12px',
        fontSize: '0.85rem',
        fontWeight: '500'
      }}>
        {getNotificationTypeIcon(type)}
        {style.text}
      </div>
    );
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="orders-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
       
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <button className="btn btn-outline" onClick={() => setShowCleanupModal(true)}>
            <Trash size={18} /> Cleanup
          </button>
          <button className="btn btn-outline" onClick={handleMarkAllAsRead}>
            <CheckCheck size={18} /> Mark All Read
          </button>
          <button className="btn btn-secondary" onClick={() => fetchNotifications(currentPage)}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Create
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Bell size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{notificationCount.total || 0}</h3>
            <p>Total Notifications</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <Mail size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{notificationCount.unread || 0}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <MailOpen size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{(notificationCount.total || 0) - (notificationCount.unread || 0)}</h3>
            <p>Read Notifications</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <Clock size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{totalElements || filteredNotifications.length}</h3>
            <p>Current View</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by title or message..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select value={filterType} onChange={(e) => {
          setFilterType(e.target.value);
          setCurrentPage(0);
        }}>
          <option value="all">All Notifications</option>
          <option value="unread">Unread Only</option>
          <option value="order">Orders</option>
          <option value="delivery">Delivery</option>
          <option value="payment">Payment</option>
          <option value="system">System</option>
          <option value="promotion">Promotions</option>
        </select>
        <button className="btn btn-outline" onClick={() => {
          setSearchTerm('');
          setFilterType('all');
        }}>
          <Filter size={18} /> Reset
        </button>
        {filteredNotifications.length > 0 && (
          <button 
            className="btn btn-outline" 
            onClick={handleDeleteAll}
            style={{ marginLeft: 'auto', color: '#dc2626' }}
          >
            <Trash2 size={18} /> Delete All
          </button>
        )}
      </div>

      {/* Notifications List */}
      <div className="table-container">
        {filteredNotifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={48} color="#cbd5e1" />
            <h3>No notifications found</h3>
            <p>You're all caught up!</p>
          </div>
        ) : (
          <>
            <table className="orders-table">
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>Status</th>
                  <th>Type</th>
                  <th>Title</th>
                  <th>Message</th>
                  <th>Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredNotifications.map((notification) => (
                  <tr 
                    key={notification.id}
                    style={{ 
                      background: notification.isRead ? '#ffffff' : '#f8fafc',
                      fontWeight: notification.isRead ? 'normal' : '500'
                    }}
                  >
                    <td style={{ textAlign: 'center' }}>
                      {notification.isRead ? (
                        <MailOpen size={20} color="#94a3b8" />
                      ) : (
                        <Mail size={20} color="#ff9800" />
                      )}
                    </td>
                    <td>
                      {getNotificationTypeBadge(notification.type)}
                    </td>
                    <td>
                      <div style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '0.5rem'
                      }}>
                        {!notification.isRead && (
                          <div style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: '#ff9800'
                          }} />
                        )}
                        <span>{notification.title}</span>
                      </div>
                    </td>
                    <td>
                      <div style={{ 
                        maxWidth: '400px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        color: '#64748b'
                      }}>
                        {notification.message}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {formatDate(notification.createdAt)}
                      </div>
                      {notification.readAt && (
                        <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>
                          Read: {formatDate(notification.readAt)}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button className="btn-icon" onClick={() => handleViewDetails(notification)} title="View Details">
                          <Eye size={16} />
                        </button>
                        <button className="btn-icon" onClick={() => handleEdit(notification)} title="Edit">
                          <Settings size={16} />
                        </button>
                        {notification.link && (
                          <a 
                            href={notification.link} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="btn-icon"
                            title="Open Link"
                          >
                            <ExternalLink size={16} />
                          </a>
                        )}
                        {notification.isRead ? (
                          <button 
                            className="btn-icon" 
                            onClick={() => handleMarkAsUnread(notification.id)} 
                            title="Mark as Unread"
                          >
                            <Circle size={16} />
                          </button>
                        ) : (
                          <button 
                            className="btn-icon" 
                            onClick={() => handleMarkAsRead(notification.id)} 
                            title="Mark as Read"
                            style={{ color: '#059669' }}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}
                        <button className="btn-icon danger" onClick={() => handleDelete(notification.id)} title="Delete">
                          <Trash2 size={16} />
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
      {totalPages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center',
          gap: '1rem',
          marginTop: '2rem',
          padding: '1rem'
        }}>
          <button 
            className="btn btn-outline"
            onClick={() => fetchNotifications(currentPage - 1)}
            disabled={currentPage === 0}
            style={{ opacity: currentPage === 0 ? 0.5 : 1 }}
          >
            Previous
          </button>
          <span style={{ color: '#64748b' }}>
            Page {currentPage + 1} of {totalPages} ({totalElements} total)
          </span>
          <button 
            className="btn btn-outline"
            onClick={() => fetchNotifications(currentPage + 1)}
            disabled={currentPage >= totalPages - 1}
            style={{ opacity: currentPage >= totalPages - 1 ? 0.5 : 1 }}
          >
            Next
          </button>
        </div>
      )}

      {/* CREATE NOTIFICATION MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Create Notification</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>
                  <User size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                  User ID *
                  {loadingUsers && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
                </label>
                <select 
                  value={createForm.userId}
                  onChange={(e) => setCreateForm({...createForm, userId: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                  required
                  disabled={loadingUsers}
                >
                  <option value="">-- Select a User --</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      #{user.id} - {user.name || user.username || 'Unnamed'} ({user.email || 'No email'})
                    </option>
                  ))}
                </select>
                {users.length === 0 && !loadingUsers && (
                  <small style={{color: '#ef4444', marginTop: '0.5rem', display: 'block'}}>
                    ⚠️ No users found. Check if you have proper permissions.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Notification Type *</label>
                <select 
                  value={createForm.type}
                  onChange={(e) => setCreateForm({...createForm, type: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="order">Order</option>
                  <option value="delivery">Delivery</option>
                  <option value="payment">Payment</option>
                  <option value="system">System</option>
                  <option value="promotion">Promotion</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  placeholder="Notification title"
                  value={createForm.title}
                  onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div className="form-group">
                <label>Message *</label>
                <textarea
                  rows="4"
                  placeholder="Notification message..."
                  value={createForm.message}
                  onChange={(e) => setCreateForm({...createForm, message: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div className="form-group">
                <label>Link (Optional)</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={createForm.link}
                  onChange={(e) => setCreateForm({...createForm, link: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    <Package size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    Related Order ID
                    {loadingOrders && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
                  </label>
                  <select 
                    value={createForm.relatedOrderId}
                    onChange={(e) => setCreateForm({...createForm, relatedOrderId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    disabled={loadingOrders}
                  >
                    <option value="">-- Select an Order (Optional) --</option>
                    {orders.map((order) => (
                      <option key={order.id} value={order.id}>
                        #{order.id} - {order.orderNumber || 'No number'} - {order.customerName || 'Unknown'} - {order.status || 'No status'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    <Tag size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    Related Product ID
                    {loadingProducts && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
                  </label>
                  <select 
                    value={createForm.relatedProductId}
                    onChange={(e) => setCreateForm({...createForm, relatedProductId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    disabled={loadingProducts}
                  >
                    <option value="">-- Select a Product (Optional) --</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        #{product.id} - {product.name || 'No name'} - ${product.price || 0} ({product.status || 'No status'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCreateNotification}
                disabled={!createForm.userId || !createForm.title || !createForm.message}
              >
                <Check size={18} /> Create Notification
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT NOTIFICATION MODAL */}
      {showEditModal && selectedNotification && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Edit Notification - #{selectedNotification.id}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Notification Type *</label>
                <select 
                  value={editForm.type}
                  onChange={(e) => setEditForm({...editForm, type: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    background: 'white',
                    cursor: 'pointer'
                  }}
                >
                  <option value="order">Order</option>
                  <option value="delivery">Delivery</option>
                  <option value="payment">Payment</option>
                  <option value="system">System</option>
                  <option value="promotion">Promotion</option>
                </select>
              </div>

              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div className="form-group">
                <label>Message *</label>
                <textarea
                  rows="4"
                  value={editForm.message}
                  onChange={(e) => setEditForm({...editForm, message: e.target.value})}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem',
                    resize: 'vertical'
                  }}
                />
              </div>

              <div className="form-group">
                <label>Link (Optional)</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={editForm.link}
                  onChange={(e) => setEditForm({...editForm, link: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    <Package size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    Related Order ID
                    {loadingOrders && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
                  </label>
                  <select 
                    value={editForm.relatedOrderId}
                    onChange={(e) => setEditForm({...editForm, relatedOrderId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    disabled={loadingOrders}
                  >
                    <option value="">-- Select an Order (Optional) --</option>
                    {orders.map((order) => (
                      <option key={order.id} value={order.id}>
                        #{order.id} - {order.orderNumber || 'No number'} - {order.customerName || 'Unknown'} - {order.status || 'No status'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>
                    <Tag size={18} style={{ marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    Related Product ID
                    {loadingProducts && <span style={{marginLeft: '0.5rem', color: '#64748b'}}>(Loading...)</span>}
                  </label>
                  <select 
                    value={editForm.relatedProductId}
                    onChange={(e) => setEditForm({...editForm, relatedProductId: e.target.value})}
                    style={{
                      width: '100%',
                      padding: '0.75rem',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      fontSize: '0.875rem',
                      background: 'white',
                      cursor: 'pointer'
                    }}
                    disabled={loadingProducts}
                  >
                    <option value="">-- Select a Product (Optional) --</option>
                    {products.map((product) => (
                      <option key={product.id} value={product.id}>
                        #{product.id} - {product.name || 'No name'} - ${product.price || 0} ({product.status || 'No status'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleUpdateNotification}
                disabled={!editForm.title || !editForm.message}
              >
                <Check size={18} /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedNotification && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Notification Details - #{selectedNotification.id}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Bell size={18} /> Basic Information</h3>
                  <p><strong>Type:</strong> {getNotificationTypeBadge(selectedNotification.type)}</p>
                  <p><strong>Title:</strong> {selectedNotification.title}</p>
                  <p><strong>Status:</strong> 
                    <span style={{ 
                      marginLeft: '0.5rem',
                      padding: '0.25rem 0.75rem',
                      background: selectedNotification.isRead ? '#e8f5e9' : '#fff3e0',
                      color: selectedNotification.isRead ? '#4caf50' : '#ff9800',
                      borderRadius: '12px',
                      fontSize: '0.85rem'
                    }}>
                      {selectedNotification.isRead ? 'Read' : 'Unread'}
                    </span>
                  </p>
                </div>
                
                <div className="details-section">
                  <h3><FileText size={18} /> Message</h3>
                  <p style={{ 
                    padding: '1rem',
                    background: '#f8fafc',
                    borderRadius: '8px',
                    lineHeight: '1.6'
                  }}>
                    {selectedNotification.message}
                  </p>
                </div>

                {(selectedNotification.link || selectedNotification.relatedOrderId || selectedNotification.relatedProductId) && (
                  <div className="details-section">
                    <h3><ExternalLink size={18} /> Related Information</h3>
                    {selectedNotification.link && (
                      <p>
                        <strong>Link:</strong>
                        <a 
                          href={selectedNotification.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ 
                            marginLeft: '0.5rem',
                            color: '#2563eb',
                            textDecoration: 'underline'
                          }}
                        >
                          Open Link
                        </a>
                      </p>
                    )}
                    {selectedNotification.relatedOrderId && (
                      <p><strong>Order ID:</strong> #{selectedNotification.relatedOrderId}</p>
                    )}
                    {selectedNotification.relatedProductId && (
                      <p><strong>Product ID:</strong> #{selectedNotification.relatedProductId}</p>
                    )}
                  </div>
                )}

                <div className="details-section">
                  <h3><Clock size={18} /> Timestamps</h3>
                  <p><strong>Created:</strong> {formatDate(selectedNotification.createdAt)}</p>
                  {selectedNotification.readAt && (
                    <p><strong>Read At:</strong> {formatDate(selectedNotification.readAt)}</p>
                  )}
                  <p><strong>User ID:</strong> #{selectedNotification.userId}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  handleEdit(selectedNotification);
                  setShowDetailsModal(false);
                }}
              >
                <Settings size={18} /> Edit
              </button>
              {!selectedNotification.isRead && (
                <button 
                  className="btn btn-primary" 
                  onClick={() => {
                    handleMarkAsRead(selectedNotification.id);
                    setShowDetailsModal(false);
                  }}
                >
                  <CheckCircle size={18} /> Mark as Read
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CLEANUP MODAL */}
      {showCleanupModal && (
        <div className="modal-overlay" onClick={() => setShowCleanupModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2>Cleanup Old Notifications</h2>
              <button className="close-btn" onClick={() => setShowCleanupModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ 
                padding: '1rem',
                background: '#fef3c7',
                borderRadius: '8px',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem'
              }}>
                <AlertCircle size={24} color="#92400e" />
                <p style={{ margin: 0, color: '#92400e' }}>
                  This will delete all read notifications older than the specified number of days.
                </p>
              </div>

              <div className="form-group">
                <label>Delete notifications older than (days) *</label>
                <input
                  type="number"
                  min="1"
                  value={cleanupDays}
                  onChange={(e) => setCleanupDays(parseInt(e.target.value) || 30)}
                  required
                  style={{
                    width: '100%',
                    padding: '0.75rem',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    fontSize: '0.875rem'
                  }}
                />
                <small style={{ color: '#64748b', marginTop: '0.5rem', display: 'block' }}>
                  Default: 30 days
                </small>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCleanupModal(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-primary" 
                onClick={handleCleanupOldNotifications}
                style={{ background: '#dc2626' }}
              >
                <Trash size={18} /> Cleanup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationManagement;