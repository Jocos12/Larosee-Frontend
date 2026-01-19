// src/services/api.js
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/api/auth/refresh-token`, {
            refreshToken
          });

          const { token: newToken } = response.data;
          localStorage.setItem('token', newToken);
          
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// ===========================
// AUTH SERVICE
// ===========================
export const authService = {
  login: (credentials) => api.post('/api/auth/login', credentials),
  verifyCredentials: (email, password) => 
    api.post('/api/auth/verify-credentials', { email, password }),
  requestOTP: (email) => api.post('/api/auth/request-otp', { email }),
  verifyOTP: (email, otp) => api.post('/api/auth/verify-otp', { email, otp }),
  register: (userData) => api.post('/api/auth/register', userData),
  logout: () => api.post('/api/auth/logout'),
  getCurrentUser: () => api.get('/api/auth/me'),
  refreshToken: (refreshToken) => api.post('/api/auth/refresh-token', { refreshToken }),
  forgotPassword: (email) => api.post('/api/auth/forgot-password', { email }),
  resetPassword: (token, newPassword) => 
    api.post('/api/auth/reset-password', { token, newPassword }),
  changePassword: (oldPassword, newPassword) => 
    api.post('/api/auth/change-password', { oldPassword, newPassword }),
  verifyEmail: (token) => api.post('/api/auth/verify-email', { token }),
  resendVerification: (email) => 
    api.post('/api/auth/resend-verification', { email })
};

// ===========================
// USER SERVICE
// ===========================
export const userService = {
  getAllUsers: (params) => api.get('/api/users', { params }),
  getUserById: (id) => api.get(`/api/users/${id}`),
  createUser: (data) => api.post('/api/users', data),
  updateUser: (id, data) => api.put(`/api/users/${id}`, data),
  deleteUser: (id) => api.delete(`/api/users/${id}`),
  updateUserStatus: (id, isActive) => 
    api.patch(`/api/users/${id}/status`, { isActive }),
  assignRole: (userId, roleName) => 
    api.post(`/api/users/${userId}/roles/${roleName}`),
  removeRole: (userId, roleName) => 
    api.delete(`/api/users/${userId}/roles/${roleName}`),
  getActiveUsers: () => api.get('/api/users/active'),
  searchUsers: (keyword) => api.get('/api/users/search', { params: { keyword } })
};

// ===========================
// ROLE SERVICE
// ===========================
export const roleService = {
  getAllRoles: () => api.get('/api/roles'),
  getRoleById: (id) => api.get(`/api/roles/${id}`),
  createRole: (data) => api.post('/api/roles', data),
  updateRole: (id, data) => api.put(`/api/roles/${id}`, data),
  deleteRole: (id) => api.delete(`/api/roles/${id}`)
};

// ===========================
// CATEGORY SERVICE
// ===========================
export const categoryService = {
  getAllCategories: () => api.get('/api/categories'),
  getActiveCategories: () => api.get('/api/categories/active'),
  getParentCategories: () => api.get('/api/categories/parents'),
  getSubcategories: (id) => api.get(`/api/categories/${id}/subcategories`),
  getCategorySummaries: () => api.get('/api/categories/summary'),
  getCategoryById: (id) => api.get(`/api/categories/${id}`),
  getCategoryBySlug: (slug) => api.get(`/api/categories/slug/${slug}`),
  createCategory: (data) => api.post('/api/categories', data),
  updateCategory: (id, data) => api.put(`/api/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/api/categories/${id}`),
  toggleCategoryStatus: (id) => api.patch(`/api/categories/${id}/toggle-status`)
};

// ===========================
// PRODUCT SERVICE
// ===========================
export const productService = {
  getAllProducts: (params) => api.get('/api/products', { params }),
  getProductById: (id) => api.get(`/api/products/${id}`),
  getProductBySlug: (slug) => api.get(`/api/products/slug/${slug}`),
  createProduct: (data) => api.post('/api/products', data),
  updateProduct: (id, data) => api.put(`/api/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/api/products/${id}`),
  updateProductStatus: (id, isActive) => 
    api.patch(`/api/products/${id}/status`, { isActive }),
  getProductsByCategory: (categoryId) => 
    api.get(`/api/products/category/${categoryId}`),
  searchProducts: (query) => api.get('/api/products/search', { params: { q: query } }),
  getLowStockAlerts: () => api.get('/api/products/low-stock')
};

// ===========================
// ORDER SERVICE
// ===========================
export const orderService = {
  getAllOrders: (params) => api.get('/api/orders', { params }),
  getOrderById: (id) => api.get(`/api/orders/${id}`),
  getOrderByNumber: (orderNumber) => api.get(`/api/orders/number/${orderNumber}`),
  createOrder: (data) => api.post('/api/orders', data),
  updateOrder: (id, data) => api.put(`/api/orders/${id}`, data),
  deleteOrder: (id) => api.delete(`/api/orders/${id}`),
  updateOrderStatus: (id, status) => 
    api.patch(`/api/orders/${id}/status`, { status }),
  confirmOrder: (id) => api.patch(`/api/orders/${id}/confirm`),
  shipOrder: (id) => api.patch(`/api/orders/${id}/ship`),
  deliverOrder: (id) => api.patch(`/api/orders/${id}/deliver`),
  cancelOrder: (id, reason) => 
    api.patch(`/api/orders/${id}/cancel`, { reason }),
  assignDeliveryPerson: (id, deliveryPersonId) => 
    api.patch(`/api/orders/${id}/assign`, { deliveryPersonId }),
  getOrdersByCustomer: (customerId, params) => 
    api.get(`/api/orders/customer/${customerId}`, { params }),
  getOrdersByUser: (userId, params) => 
    api.get(`/api/orders/user/${userId}`, { params }),
  getOrdersByStatus: (status) => 
    api.get(`/api/orders/status/${status}`),
  getOrderStatistics: () => api.get('/api/orders/stats/overview'),
  getRevenueStats: () => api.get('/api/orders/stats/revenue')
};

// ===========================
// ORDER ITEMS SERVICE
// ===========================
export const orderItemService = {
  getAllOrderItems: () => api.get('/api/order-items'),
  getOrderItemById: (id) => api.get(`/api/order-items/${id}`),
  getOrderItemsByOrderId: (orderId) => 
    api.get(`/api/order-items/order/${orderId}`),
  getOrderItemsByProductId: (productId) => 
    api.get(`/api/order-items/product/${productId}`),
  getOrderItemsByUserId: (userId) => 
    api.get(`/api/order-items/user/${userId}`),
  createOrderItem: (data) => api.post('/api/order-items', data),
  updateOrderItem: (id, data) => api.put(`/api/order-items/${id}`, data),
  deleteOrderItem: (id) => api.delete(`/api/order-items/${id}`),
  getProductSalesStats: (productId) => 
    api.get(`/api/order-items/stats/product/${productId}`),
  getTopSellingProducts: () => 
    api.get('/api/order-items/stats/top-selling')
};

// ===========================
// ANALYTICS SERVICE
// ===========================
export const analyticsService = {
  getDashboardStats: () => api.get('/api/analytics/dashboard'),
  getTodaySummary: () => api.get('/api/analytics/today'),
  getSalesReport: (startDate, endDate) => 
    api.get('/api/analytics/sales', { 
      params: startDate && endDate ? { startDate, endDate } : {} 
    }),
  getSummary: (period = 'week', startDate, endDate) => 
    api.get('/api/analytics/summary', { 
      params: { period, startDate, endDate } 
    }),
  getTrends: (days = 30) => 
    api.get('/api/analytics/trends', { params: { days } }),
  
  // Sales Analytics
  getSalesAnalytics: {
    getAll: () => api.get('/api/sales-analytics'),
    getById: (id) => api.get(`/api/sales-analytics/${id}`),
    getByDate: (date) => api.get(`/api/sales-analytics/date/${date}`),
    getByDateRange: (startDate, endDate) => 
      api.get('/api/sales-analytics/range', { params: { startDate, endDate } }),
    getRecent: (days = 7) => 
      api.get('/api/sales-analytics/recent', { params: { days } }),
    getByMonth: (year, month) => 
      api.get(`/api/sales-analytics/month/${year}/${month}`),
    getByYear: (year) => 
      api.get(`/api/sales-analytics/year/${year}`),
  },
  
  getDashboardSummary: (startDate, endDate) => 
    api.get('/api/sales-analytics/dashboard/summary', { params: { startDate, endDate } }),
  getTodayDashboard: () => 
    api.get('/api/sales-analytics/dashboard/summary/today'),
  getWeeklySummary: () => 
    api.get('/api/sales-analytics/dashboard/summary/week'),
  getMonthlySummary: () => 
    api.get('/api/sales-analytics/dashboard/summary/month'),
  getYearlySummary: () => 
    api.get('/api/sales-analytics/dashboard/summary/year'),
  
  comparePeriods: (currentStart, currentEnd) => 
    api.get('/api/sales-analytics/comparison', { 
      params: { currentStart, currentEnd } 
    }),
  
  getTopCategories: (startDate, endDate, limit = 10) => 
    api.get('/api/sales-analytics/top-categories', { 
      params: { startDate, endDate, limit } 
    }),
  
  getMonthlyReport: (year, month) => 
    api.get(`/api/sales-analytics/report/monthly/${year}/${month}`),
  getCurrentMonthReport: () => 
    api.get('/api/sales-analytics/report/current-month')
};

// ===========================
// PAYMENT SERVICE
// ===========================
export const paymentService = {
  getAllPayments: (params) => api.get('/api/payments', { params }),
  getPaymentById: (id) => api.get(`/api/payments/${id}`),
  getPaymentByOrder: (orderId) => api.get(`/api/payments/order/${orderId}`),
  getPaymentsByUser: (userId, params) => 
    api.get(`/api/payments/user/${userId}`, { params }),
  createPayment: (data) => api.post('/api/payments', data),
  updatePayment: (id, data) => api.put(`/api/payments/${id}`, data),
  updatePaymentStatus: (id, status) => 
    api.patch(`/api/payments/${id}/status`, { status }),
  refundPayment: (id, amount) => 
    api.post(`/api/payments/${id}/refund`, { amount })
};

// ===========================
// INVENTORY SERVICE
// ===========================
export const inventoryService = {
  getAllInventory: (params) => api.get('/api/inventory', { params }),
  getInventoryById: (id) => api.get(`/api/inventory/${id}`),
  getInventoryByProduct: (productId) => 
    api.get(`/api/inventory/product/${productId}`),
  createInventory: (data) => api.post('/api/inventory', data),
  updateInventory: (id, data) => api.put(`/api/inventory/${id}`, data),
  deleteInventory: (id) => api.delete(`/api/inventory/${id}`),
  adjustStock: (productId, quantity, type, reason) => 
    api.post(`/api/inventory/${productId}/adjust`, { quantity, type, reason }),
  getLowStockProducts: () => api.get('/api/inventory/low-stock')
};

// ===========================
// DELIVERY SERVICE
// ===========================
export const deliveryService = {
  getAllDeliveries: (params) => api.get('/api/deliveries', { params }),
  getDeliveryById: (id) => api.get(`/api/deliveries/${id}`),
  getDeliveryByOrder: (orderId) => api.get(`/api/deliveries/order/${orderId}`),
  createDelivery: (data) => api.post('/api/deliveries', data),
  updateDelivery: (id, data) => api.put(`/api/deliveries/${id}`, data),
  deleteDelivery: (id) => api.delete(`/api/deliveries/${id}`),
  updateDeliveryStatus: (id, status) => 
    api.patch(`/api/deliveries/${id}/status`, { status }),
  getDeliveriesByPerson: (personId) => 
    api.get(`/api/deliveries/person/${personId}`),
  getDeliveriesByStatus: (status) => 
    api.get(`/api/deliveries/status/${status}`)
};

// ===========================
// CUSTOMER SERVICE
// ===========================
export const customerService = {
  // Profile Management
  getMyProfile: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/users/${user.id}`);
  },
  
  updateMyProfile: (data) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.put(`/api/users/${user.id}`, data);
  },

  changeMyPassword: (passwordData) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.put(`/api/users/${user.id}/change-password`, passwordData);
  },

  // Customer Orders
  getMyOrders: (params = {}) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/orders/user/${user.id}`, { params });
  },

  getMyOrderById: (orderId) => {
    return api.get(`/api/orders/${orderId}`);
  },

  getMyOrderByNumber: (orderNumber) => {
    return api.get(`/api/orders/number/${orderNumber}`);
  },

  createMyOrder: (data) => {
    return api.post('/api/orders', data);
  },

  cancelMyOrder: (orderId, reason) => {
    return api.patch(`/api/orders/${orderId}/cancel`, { reason });
  },

  // Customer Order Items
  getMyOrderItems: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/order-items/user/${user.id}`);
  },

  getOrderItemsByOrderId: (orderId) => {
    return api.get(`/api/order-items/order/${orderId}`);
  },

  // Customer Payments
  getMyPayments: (params = {}) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/payments/user/${user.id}`, { params });
  },

  getMyPaymentById: (paymentId) => {
    return api.get(`/api/payments/${paymentId}`);
  },

  getPaymentByOrderId: (orderId) => {
    return api.get(`/api/payments/order/${orderId}`);
  },

  // Customer Analytics
  getMyAnalytics: async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const response = await api.get(`/api/orders/user/${user.id}`);
      const orders = response.data?.content || response.data?.data || response.data || [];
      
      return {
        data: {
          totalOrders: orders.length,
          totalSpent: orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
          pendingOrders: orders.filter(o => o.status === 'PENDING' || o.status === 'pending').length,
          completedOrders: orders.filter(o => o.status === 'DELIVERED' || o.status === 'delivered').length,
          cancelledOrders: orders.filter(o => o.status === 'CANCELLED' || o.status === 'cancelled').length
        }
      };
    } catch (error) {
      console.error('Failed to get customer analytics:', error);
      throw error;
    }
  },

  // Customer Deliveries
  getMyDeliveries: (params = {}) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/orders/user/${user.id}`, { params });
  },

  getDeliveryByOrderId: (orderId) => {
    return api.get(`/api/deliveries/order/${orderId}`);
  },

  // Customer Reviews
  getMyReviews: () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return api.get(`/api/reviews/user/${user.id}`);
  },

  createReview: (data) => {
    return api.post('/api/reviews', data);
  },

  updateReview: (reviewId, data) => {
    return api.put(`/api/reviews/${reviewId}`, data);
  },

  deleteReview: (reviewId) => {
    return api.delete(`/api/reviews/${reviewId}`);
  },

  // Customer Statistics
  getMyStatistics: async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const ordersResponse = await api.get(`/api/orders/user/${user.id}`);
      const orders = ordersResponse.data?.content || ordersResponse.data?.data || ordersResponse.data || [];
      
      const totalOrders = orders.length;
      const totalSpent = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const pendingOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'pending').length;
      const completedOrders = orders.filter(o => o.status === 'DELIVERED' || o.status === 'delivered').length;
      const cancelledOrders = orders.filter(o => o.status === 'CANCELLED' || o.status === 'cancelled').length;
      const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;

      const monthlySpending = {};
      orders.forEach(order => {
        const date = new Date(order.createdAt || order.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        monthlySpending[monthKey] = (monthlySpending[monthKey] || 0) + (order.totalAmount || 0);
      });

      return {
        data: {
          totalOrders,
          totalSpent,
          pendingOrders,
          completedOrders,
          cancelledOrders,
          avgOrderValue,
          monthlySpending: Object.entries(monthlySpending).map(([month, amount]) => ({
            month,
            amount
          }))
        }
      };
    } catch (error) {
      console.error('Failed to get statistics:', error);
      throw error;
    }
  }
};

// ===========================
// DISCOUNT SERVICE
// ===========================
export const discountService = {
  getAllDiscounts: () => api.get('/api/discounts'),
  getDiscountById: (id) => api.get(`/api/discounts/${id}`),
  getDiscountByCode: (code) => api.get(`/api/discounts/code/${code}`),
  createDiscount: (data) => api.post('/api/discounts', data),
  updateDiscount: (id, data) => api.put(`/api/discounts/${id}`, data),
  deleteDiscount: (id) => api.delete(`/api/discounts/${id}`),
  validateDiscount: (code) => api.post(`/api/discounts/validate`, { code })
};

// ===========================
// SETTINGS SERVICE
// ===========================
export const settingsService = {
  getAllSettings: () => api.get('/api/settings'),
  getSettingById: (id) => api.get(`/api/settings/${id}`),
  getSettingByKey: (key) => api.get(`/api/settings/key/${key}`),
  createSetting: (data) => api.post('/api/settings', data),
  updateSetting: (id, data) => api.put(`/api/settings/${id}`, data),
  deleteSetting: (id) => api.delete(`/api/settings/${id}`)
};

export default api;