import React, { useState, useEffect, useCallback } from 'react';
import './OrdersManagement.css';



import { 
  Download,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  BarChart3,
  Calendar,
  Clock,
  Award,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  X,
  Target,
  Plus,
  Edit,
  Trash2,
  Eye,
  Search,
  Filter,
  Check,
  AlertTriangle  // ← AJOUTEZ CETTE LIGNE
} from 'lucide-react';

// API Service with authentication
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
      console.error('❌ 401 Unauthorized');
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      console.error('❌ API Error:', error);
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // CRUD Operations for Sales Analytics
  createAnalytics: async (data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  updateAnalytics: async (id, data) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
    return response.json();
  },

  deleteAnalytics: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/${id}`, {
      method: 'DELETE'
    });
    return response;
  },

  getAllAnalytics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics`);
    return response.json();
  },

  getAnalyticsById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/${id}`);
    return response.json();
  },

  getAnalyticsByDate: async (date) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/date/${date}`);
    return response.json();
  },

  getAnalyticsByDateRange: async (startDate, endDate) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/range?startDate=${startDate}&endDate=${endDate}`
    );
    return response.json();
  },

  getRecentAnalytics: async (days = 7) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/recent?days=${days}`);
    return response.json();
  },

  getAnalyticsByMonth: async (year, month) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/month/${year}/${month}`
    );
    return response.json();
  },

  getAnalyticsByYear: async (year) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/year/${year}`);
    return response.json();
  },

  // Dashboard endpoints
  getDashboard: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/dashboard`);
    return response.json();
  },

  getTodayAnalytics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/today`);
    return response.json();
  },

  getSalesOverview: async (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/sales?${params}`);
    return response.json();
  },

  getSummary: async (period = 'week', startDate, endDate) => {
    const params = new URLSearchParams({ period });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/summary?${params}`);
    return response.json();
  },

  getTrends: async (days = 30) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/trends?days=${days}`);
    return response.json();
  },

  // Advanced analytics
  getDashboardSummary: async (startDate, endDate) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/dashboard/summary?startDate=${startDate}&endDate=${endDate}`
    );
    return response.json();
  },

  getTodaySummary: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/dashboard/summary/today`);
    return response.json();
  },

  getWeeklySummary: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/dashboard/summary/week`);
    return response.json();
  },

  getMonthlySummary: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/dashboard/summary/month`);
    return response.json();
  },

  getYearlySummary: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/dashboard/summary/year`);
    return response.json();
  },

  comparePeriods: async (currentStart, currentEnd) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/comparison?currentStart=${currentStart}&currentEnd=${currentEnd}`
    );
    return response.json();
  },

  getTopCategories: async (startDate, endDate, limit = 10) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/top-categories?startDate=${startDate}&endDate=${endDate}&limit=${limit}`
    );
    return response.json();
  },

  getMonthlyReport: async (year, month) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/sales-analytics/report/monthly/${year}/${month}`
    );
    return response.json();
  },

  getCurrentMonthReport: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/report/current-month`);
    return response.json();
  }
};

// Helper functions
const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num || 0);
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0
  }).format(amount || 0);
};

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit'
  });
};

const getTrendIcon = (value) => {
  if (value > 0) return <ArrowUpRight size={16} color="#059669" />;
  if (value < 0) return <ArrowDownRight size={16} color="#dc2626" />;
  return <Minus size={16} color="#64748b" />;
};

const getTrendColor = (value) => {
  if (value > 0) return '#059669';
  if (value < 0) return '#dc2626';
  return '#64748b';
};

// Chart Components (keep existing chart components from your code)
const BarChart = ({ data, height = 200, showValues = true }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div style={{ 
      display: 'flex', 
      alignItems: 'flex-end', 
      gap: '8px', 
      height: `${height}px`,
      padding: '1rem 0'
    }}>
      {data.map((item, index) => (
        <div
          key={index}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            position: 'relative'
          }}
          onMouseEnter={() => setHoveredIndex(index)}
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <div style={{ 
            width: '100%', 
            background: hoveredIndex === index ? item.hoverColor || '#1976d2' : item.color || '#2196f3',
            height: `${(item.value / maxValue) * 100}%`,
            minHeight: '4px',
            borderRadius: '4px 4px 0 0',
            transition: 'all 0.3s ease',
            position: 'relative',
            cursor: 'pointer',
            transform: hoveredIndex === index ? 'scaleY(1.05)' : 'scaleY(1)',
            transformOrigin: 'bottom',
            boxShadow: hoveredIndex === index ? '0 4px 12px rgba(0,0,0,0.15)' : 'none'
          }}>
            {showValues && (
              <div style={{
                position: 'absolute',
                top: '-24px',
                left: '50%',
                transform: 'translateX(-50%)',
                fontSize: '0.75rem',
                fontWeight: '600',
                color: '#1e293b',
                whiteSpace: 'nowrap',
                opacity: hoveredIndex === index ? 1 : 0.7,
                transition: 'opacity 0.3s ease'
              }}>
                {formatNumber(item.value)}
              </div>
            )}
            {hoveredIndex === index && item.details && (
              <div style={{
                position: 'absolute',
                bottom: '105%',
                left: '50%',
                transform: 'translateX(-50%)',
                background: '#1e293b',
                color: 'white',
                padding: '0.5rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.75rem',
                whiteSpace: 'nowrap',
                zIndex: 10,
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)'
              }}>
                {item.details}
              </div>
            )}
          </div>
          <div style={{ 
            fontSize: '0.75rem', 
            color: hoveredIndex === index ? '#1e293b' : '#64748b',
            textAlign: 'center',
            fontWeight: hoveredIndex === index ? '600' : '400',
            transition: 'all 0.3s ease'
          }}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};

const LineChart = ({ data, height = 200, color = '#2196f3' }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue || 1;

  const getPoint = (index, value) => {
    const x = (index / (data.length - 1)) * 100;
    const y = 100 - (((value - minValue) / range) * 85) - 5;
    return { x, y };
  };

  const points = data.map((item, index) => getPoint(index, item.value));
  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x}% ${p.y}%`).join(' ');
  const areaData = `${pathData} L 100% 100% L 0% 100% Z`;

  return (
    <div style={{ position: 'relative', height: `${height}px`, padding: '1rem 0' }}>
      <svg width="100%" height={height} style={{ overflow: 'visible' }}>
        <defs>
          <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.2" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map(y => (
          <line
            key={y}
            x1="0%"
            y1={`${y}%`}
            x2="100%"
            y2={`${y}%`}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="4"
          />
        ))}
        
        {/* Area under line */}
        <path
          d={areaData}
          fill="url(#lineGradient)"
        />
        
        {/* Main line */}
        <path
          d={pathData}
          fill="none"
          stroke={color}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Data points */}
        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={`${point.x}%`}
              cy={`${point.y}%`}
              r={hoveredIndex === index ? "6" : "4"}
              fill="white"
              stroke={color}
              strokeWidth="2"
              style={{ 
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            />
            {hoveredIndex === index && (
              <g>
                <rect
                  x={`${point.x}%`}
                  y={`${point.y - 40}%`}
                  width="80"
                  height="30"
                  rx="4"
                  fill="#1e293b"
                  transform="translate(-40, 0)"
                />
                <text
                  x={`${point.x}%`}
                  y={`${point.y - 22}%`}
                  textAnchor="middle"
                  fill="white"
                  fontSize="12"
                  fontWeight="600"
                >
                  {formatNumber(data[index].value)}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between',
        marginTop: '0.5rem',
        fontSize: '0.75rem',
        color: '#64748b'
      }}>
        {data.map((item, index) => (
          <div 
            key={index} 
            style={{ 
              textAlign: 'center', 
              flex: 1,
              fontWeight: hoveredIndex === index ? '600' : '400',
              color: hoveredIndex === index ? '#1e293b' : '#64748b'
            }}
          >
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
};

const PieChartComponent = ({ data, size = 200 }) => {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!data || data.length === 0) return null;

  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = -90;

  const slices = data.map((item, index) => {
    const percentage = (item.value / total) * 100;
    const angle = (percentage / 100) * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle = endAngle;

    const startRad = (startAngle * Math.PI) / 180;
    const endRad = (endAngle * Math.PI) / 180;
    
    const x1 = size/2 + (size/2 - 10) * Math.cos(startRad);
    const y1 = size/2 + (size/2 - 10) * Math.sin(startRad);
    const x2 = size/2 + (size/2 - 10) * Math.cos(endRad);
    const y2 = size/2 + (size/2 - 10) * Math.sin(endRad);
    
    const largeArc = angle > 180 ? 1 : 0;
    
    const pathData = [
      `M ${size/2} ${size/2}`,
      `L ${x1} ${y1}`,
      `A ${size/2 - 10} ${size/2 - 10} 0 ${largeArc} 1 ${x2} ${y2}`,
      'Z'
    ].join(' ');

    return { ...item, pathData, percentage, startAngle, endAngle };
  });

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
      <svg width={size} height={size}>
        {slices.map((slice, index) => (
          <path
            key={index}
            d={slice.pathData}
            fill={slice.color}
            stroke="white"
            strokeWidth="2"
            style={{
              cursor: 'pointer',
              opacity: hoveredIndex === null || hoveredIndex === index ? 1 : 0.6,
              transition: 'all 0.3s ease',
              transform: hoveredIndex === index ? 'scale(1.05)' : 'scale(1)',
              transformOrigin: 'center'
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          />
        ))}
        <circle
          cx={size/2}
          cy={size/2}
          r={size/4}
          fill="white"
        />
      </svg>
      <div style={{ flex: 1 }}>
        {slices.map((slice, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.5rem',
              marginBottom: '0.5rem',
              background: hoveredIndex === index ? '#f8fafc' : 'transparent',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background 0.3s ease'
            }}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '12px',
                height: '12px',
                borderRadius: '3px',
                background: slice.color
              }} />
              <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>
                {slice.label}
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                {slice.percentage.toFixed(1)}%
              </span>
              <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>
                {formatNumber(slice.value)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const SalesAnalytics = () => {
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  
  // Data states
  const [analyticsList, setAnalyticsList] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [topCategories, setTopCategories] = useState([]);
  const [monthlyReport, setMonthlyReport] = useState(null);

  // Modal states
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Selected item
  const [selectedAnalytics, setSelectedAnalytics] = useState(null);

  // Form states
  const [createForm, setCreateForm] = useState({
    date: new Date().toISOString().split('T')[0],
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    newCustomers: 0,
    returningCustomers: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    topProductName: '',
    topProductQuantity: 0,
    topCategory: ''
  });

  const [editForm, setEditForm] = useState({
    date: '',
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    newCustomers: 0,
    returningCustomers: 0,
    averageOrderValue: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    topProductName: '',
    topProductQuantity: 0,
    topCategory: ''
  });

  // Fetch all analytics data
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      console.log('🔄 Fetching analytics data...');

      // Fetch all analytics records
      const allAnalytics = await apiService.getAllAnalytics();
      console.log('✅ All analytics:', allAnalytics);
      setAnalyticsList(allAnalytics);

      // Fetch dashboard data
      const dashboard = await apiService.getDashboard();
      console.log('✅ Dashboard data:', dashboard);
      setDashboardData(dashboard);

      // Fetch summary based on selected period
      const summaryData = await apiService.getSummary(selectedPeriod);
      setSummary(summaryData);

      // Fetch trends
      const trendsDays = selectedPeriod === 'month' ? 30 : selectedPeriod === 'year' ? 365 : 7;
      const trendsData = await apiService.getTrends(trendsDays);
      setTrends(trendsData);

    } catch (error) {
      console.error('❌ Error fetching analytics data:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // Handle create analytics
  const handleCreateAnalytics = async () => {
    try {
      // Validate form
      if (!createForm.date) {
        alert('Date is required');
        return;
      }

      const analyticsData = {
        date: createForm.date,
        totalSales: parseFloat(createForm.totalSales) || 0,
        totalOrders: parseInt(createForm.totalOrders) || 0,
        totalProducts: parseInt(createForm.totalProducts) || 0,
        newCustomers: parseInt(createForm.newCustomers) || 0,
        returningCustomers: parseInt(createForm.returningCustomers) || 0,
        averageOrderValue: parseFloat(createForm.averageOrderValue) || 0,
        pendingOrders: parseInt(createForm.pendingOrders) || 0,
        completedOrders: parseInt(createForm.completedOrders) || 0,
        cancelledOrders: parseInt(createForm.cancelledOrders) || 0,
        topProductName: createForm.topProductName,
        topProductQuantity: parseInt(createForm.topProductQuantity) || 0,
        topCategory: createForm.topCategory
      };

      console.log('📤 Creating analytics:', analyticsData);

      const response = await apiService.createAnalytics(analyticsData);
      console.log('✅ Analytics created:', response);

      alert('Analytics record created successfully!');
      setShowCreateModal(false);
      resetCreateForm();
      fetchAnalyticsData();
    } catch (error) {
      console.error('❌ Error creating analytics:', error);
      alert('Failed to create analytics: ' + error.message);
    }
  };

  // Handle update analytics
  const handleUpdateAnalytics = async () => {
    try {
      if (!selectedAnalytics || !selectedAnalytics.id) {
        alert('No analytics selected for update');
        return;
      }

      const updateData = {
        date: editForm.date,
        totalSales: parseFloat(editForm.totalSales) || 0,
        totalOrders: parseInt(editForm.totalOrders) || 0,
        totalProducts: parseInt(editForm.totalProducts) || 0,
        newCustomers: parseInt(editForm.newCustomers) || 0,
        returningCustomers: parseInt(editForm.returningCustomers) || 0,
        averageOrderValue: parseFloat(editForm.averageOrderValue) || 0,
        pendingOrders: parseInt(editForm.pendingOrders) || 0,
        completedOrders: parseInt(editForm.completedOrders) || 0,
        cancelledOrders: parseInt(editForm.cancelledOrders) || 0,
        topProductName: editForm.topProductName,
        topProductQuantity: parseInt(editForm.topProductQuantity) || 0,
        topCategory: editForm.topCategory
      };

      const response = await apiService.updateAnalytics(selectedAnalytics.id, updateData);
      console.log('✅ Analytics updated:', response);

      alert('Analytics record updated successfully!');
      setShowEditModal(false);
      fetchAnalyticsData();
    } catch (error) {
      console.error('❌ Error updating analytics:', error);
      alert('Failed to update analytics: ' + error.message);
    }
  };

  // Handle delete analytics
  const handleDeleteAnalytics = async (id) => {
    try {
      await apiService.deleteAnalytics(id);
      alert('Analytics record deleted successfully!');
      setShowDeleteConfirm(false);
      fetchAnalyticsData();
    } catch (error) {
      console.error('❌ Error deleting analytics:', error);
      alert('Failed to delete analytics: ' + error.message);
    }
  };

  // Handle edit click
  const handleEditClick = (analytics) => {
    setSelectedAnalytics(analytics);
    setEditForm({
      date: analytics.date || '',
      totalSales: analytics.totalSales || 0,
      totalOrders: analytics.totalOrders || 0,
      totalProducts: analytics.totalProducts || 0,
      newCustomers: analytics.newCustomers || 0,
      returningCustomers: analytics.returningCustomers || 0,
      averageOrderValue: analytics.averageOrderValue || 0,
      pendingOrders: analytics.pendingOrders || 0,
      completedOrders: analytics.completedOrders || 0,
      cancelledOrders: analytics.cancelledOrders || 0,
      topProductName: analytics.topProduct?.name || '',
      topProductQuantity: analytics.topProductQuantity || 0,
      topCategory: analytics.topCategory || ''
    });
    setShowEditModal(true);
  };

  // Handle view details
  const handleViewDetails = (analytics) => {
    setSelectedAnalytics(analytics);
    setShowDetailsModal(true);
  };

  // Reset create form
  const resetCreateForm = () => {
    setCreateForm({
      date: new Date().toISOString().split('T')[0],
      totalSales: 0,
      totalOrders: 0,
      totalProducts: 0,
      newCustomers: 0,
      returningCustomers: 0,
      averageOrderValue: 0,
      pendingOrders: 0,
      completedOrders: 0,
      cancelledOrders: 0,
      topProductName: '',
      topProductQuantity: 0,
      topCategory: ''
    });
  };

  // Handle period change
  const handlePeriodChange = async (period) => {
    setSelectedPeriod(period);
    try {
      const summaryData = await apiService.getSummary(period);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error changing period:', error);
    }
  };

  // Handle custom date range
  const handleCustomDateRange = async () => {
    if (!customDateRange.start || !customDateRange.end) {
      alert('Please select both start and end dates');
      return;
    }

    try {
      setLoading(true);
      const summaryData = await apiService.getSummary('custom', customDateRange.start, customDateRange.end);
      setSummary(summaryData);
    } catch (error) {
      console.error('Error fetching custom date range:', error);
      alert('Failed to fetch data for custom date range');
    } finally {
      setLoading(false);
    }
  };

  // Handle view comparison
  const handleViewComparison = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const comparisonData = await apiService.comparePeriods(weekAgo, today);
      setComparison(comparisonData);
      setShowComparisonModal(true);
    } catch (error) {
      console.error('Error fetching comparison:', error);
      alert('Failed to load comparison data');
    }
  };

  // Handle export
  const convertToCSV = (data) => {
    const headers = ['Date', 'Total Sales', 'Orders', 'Products', 'New Customers', 'Returning Customers', 'Avg Order Value'];
    const rows = data.map(item => [
      item.date,
      item.totalSales || 0,
      item.totalOrders || 0,
      item.totalProducts || 0,
      item.newCustomers || 0,
      item.returningCustomers || 0,
      item.averageOrderValue || 0
    ]);

    return [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');
  };

  const handleExport = () => {
    if (!analyticsList || analyticsList.length === 0) {
      alert('No data to export');
      return;
    }

    const csvContent = convertToCSV(analyticsList);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-analytics_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <div>Loading analytics...</div>
      </div>
    );
  }

  return (
    <div className="orders-management">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
          <p>Track, analyze, and manage sales performance data</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleExport}>
            <Download size={18} /> Export CSV
          </button>
          <button className="btn btn-outline" onClick={handleViewComparison}>
            <BarChart3 size={18} /> Compare Periods
          </button>
          <button className="btn btn-secondary" onClick={fetchAnalyticsData}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
            <Plus size={18} /> Add Analytics
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        padding: '1.5rem',
        background: 'white',
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginBottom: '2rem'
      }}>
        <button
          className={`btn ${selectedPeriod === 'today' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handlePeriodChange('today')}
          style={{ flex: 1 }}
        >
          Today
        </button>
        <button
          className={`btn ${selectedPeriod === 'week' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handlePeriodChange('week')}
          style={{ flex: 1 }}
        >
          This Week
        </button>
        <button
          className={`btn ${selectedPeriod === 'month' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handlePeriodChange('month')}
          style={{ flex: 1 }}
        >
          This Month
        </button>
        <button
          className={`btn ${selectedPeriod === 'year' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => handlePeriodChange('year')}
          style={{ flex: 1 }}
        >
          This Year
        </button>
        <button
          className={`btn ${selectedPeriod === 'custom' ? 'btn-primary' : 'btn-outline'}`}
          onClick={() => setSelectedPeriod('custom')}
          style={{ flex: 1 }}
        >
          Custom Range
        </button>
      </div>

      {/* Custom Date Range */}
      {selectedPeriod === 'custom' && (
        <div style={{
          display: 'flex',
          gap: '1rem',
          padding: '1.5rem',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '2rem',
          alignItems: 'flex-end'
        }}>
          <div className="form-group" style={{ flex: 1, margin: 0 }}>
            <label>Start Date</label>
            <input
              type="date"
              value={customDateRange.start}
              onChange={(e) => setCustomDateRange({ ...customDateRange, start: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ flex: 1, margin: 0 }}>
            <label>End Date</label>
            <input
              type="date"
              value={customDateRange.end}
              onChange={(e) => setCustomDateRange({ ...customDateRange, end: e.target.value })}
            />
          </div>
          <button className="btn btn-primary" onClick={handleCustomDateRange}>
            Apply
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#d1fae5' }}>
              <DollarSign size={24} color="#059669" />
            </div>
            <div className="stat-content">
              <h3>{formatCurrency(summary.totalSales || 0)}</h3>
              <p>Total Sales</p>
              {summary.salesGrowth !== undefined && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.85rem',
                  color: getTrendColor(summary.salesGrowth),
                  marginTop: '0.5rem'
                }}>
                  {getTrendIcon(summary.salesGrowth)}
                  {Math.abs(summary.salesGrowth).toFixed(1)}%
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#dbeafe' }}>
              <ShoppingCart size={24} color="#2196f3" />
            </div>
            <div className="stat-content">
              <h3>{formatNumber(summary.totalOrders || 0)}</h3>
              <p>Total Orders</p>
              {summary.ordersGrowth !== undefined && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.85rem',
                  color: getTrendColor(summary.ordersGrowth),
                  marginTop: '0.5rem'
                }}>
                  {getTrendIcon(summary.ordersGrowth)}
                  {Math.abs(summary.ordersGrowth).toFixed(1)}%
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#fef3c7' }}>
              <Users size={24} color="#f59e0b" />
            </div>
            <div className="stat-content">
              <h3>{formatNumber(summary.newCustomers || 0)}</h3>
              <p>New Customers</p>
              {summary.customersGrowth !== undefined && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.85rem',
                  color: getTrendColor(summary.customersGrowth),
                  marginTop: '0.5rem'
                }}>
                  {getTrendIcon(summary.customersGrowth)}
                  {Math.abs(summary.customersGrowth).toFixed(1)}%
                </div>
              )}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon" style={{ background: '#e0e7ff' }}>
              <BarChart3 size={24} color="#4f46e5" />
            </div>
            <div className="stat-content">
              <h3>{formatCurrency(summary.averageOrderValue || 0)}</h3>
              <p>Avg Order Value</p>
              {summary.aovGrowth !== undefined && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.85rem',
                  color: getTrendColor(summary.aovGrowth),
                  marginTop: '0.5rem'
                }}>
                  {getTrendIcon(summary.aovGrowth)}
                  {Math.abs(summary.aovGrowth).toFixed(1)}%
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
        gap: '2rem',
        marginTop: '2rem'
      }}>
        {trends && trends.analytics && trends.analytics.length > 0 && (
          <>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <TrendingUp size={20} color="#2196f3" />
                Sales Trend
              </h3>
              <LineChart
                data={trends.analytics.map(item => ({
                  label: formatDate(item.date).split(',')[0].split(' ').slice(0, 2).join(' '),
                  value: parseFloat(item.totalSales) || 0
                }))}
                height={250}
                color="#059669"
              />
            </div>

            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShoppingCart size={20} color="#2196f3" />
                Orders Over Time
              </h3>
              <BarChart
                data={trends.analytics.slice(-7).map(item => ({
                  label: formatDate(item.date).split(',')[0].split(' ').slice(0, 2).join(' '),
                  value: parseInt(item.totalOrders) || 0,
                  color: '#2196f3',
                  hoverColor: '#1976d2',
                  details: `${parseInt(item.totalOrders) || 0} orders`
                }))}
                height={250}
              />
            </div>
          </>
        )}
      </div>

      {/* Analytics Records Table */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '1.5rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        marginTop: '2rem'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={20} color="#64748b" />
            Analytics Records
          </h3>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Search size={18} color="#64748b" />
            <input
              type="text"
              placeholder="Search records..."
              style={{
                padding: '0.5rem',
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                width: '200px'
              }}
            />
          </div>
        </div>

        <div className="table-container">
          {analyticsList.length === 0 ? (
            <div className="empty-state">
              <BarChart3 size={48} color="#cbd5e1" />
              <h3>No analytics records found</h3>
              <p>Add your first analytics record to get started</p>
              <button 
                className="btn btn-primary" 
                onClick={() => setShowCreateModal(true)}
                style={{ marginTop: '1rem' }}
              >
                <Plus size={18} /> Add Analytics
              </button>
            </div>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sales</th>
                  <th>Orders</th>
                  <th>Products</th>
                  <th>Customers</th>
                  <th>Avg Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {analyticsList.map((analytics) => (
                  <tr key={analytics.id}>
                    <td>
                      <div style={{ fontWeight: '500' }}>
                        {formatDate(analytics.date)}
                      </div>
                    </td>
                    <td>
                      <strong style={{ color: '#059669' }}>
                        {formatCurrency(analytics.totalSales)}
                      </strong>
                    </td>
                    <td>
                      <div style={{ 
                        display: 'inline-block',
                        padding: '0.25rem 0.5rem',
                        background: '#dbeafe',
                        color: '#1d4ed8',
                        borderRadius: '12px',
                        fontSize: '0.85rem',
                        fontWeight: '600'
                      }}>
                        {formatNumber(analytics.totalOrders)}
                      </div>
                    </td>
                    <td>{formatNumber(analytics.totalProducts)}</td>
                    <td>
                      <div style={{ fontSize: '0.9rem' }}>
                        <div>New: <strong style={{ color: '#059669' }}>{analytics.newCustomers}</strong></div>
                        <div>Returning: <strong style={{ color: '#64748b' }}>{analytics.returningCustomers}</strong></div>
                      </div>
                    </td>
                    <td>{formatCurrency(analytics.averageOrderValue)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <div style={{
                          padding: '0.25rem 0.5rem',
                          background: '#d1fae5',
                          color: '#059669',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          ✓ {analytics.completedOrders}
                        </div>
                        <div style={{
                          padding: '0.25rem 0.5rem',
                          background: '#fef3c7',
                          color: '#92400e',
                          borderRadius: '12px',
                          fontSize: '0.75rem',
                          fontWeight: '500'
                        }}>
                          ⏱️ {analytics.pendingOrders}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button 
                          className="btn-icon" 
                          onClick={() => handleViewDetails(analytics)}
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button 
                          className="btn-icon" 
                          onClick={() => handleEditClick(analytics)}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                        <button 
                          className="btn-icon danger" 
                          onClick={() => {
                            setSelectedAnalytics(analytics);
                            setShowDeleteConfirm(true);
                          }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CREATE ANALYTICS MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h2>Create Analytics Record</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={createForm.date}
                  onChange={(e) => setCreateForm({...createForm, date: e.target.value})}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Sales (XAF) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={createForm.totalSales}
                    onChange={(e) => setCreateForm({...createForm, totalSales: parseFloat(e.target.value) || 0})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Total Orders *</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.totalOrders}
                    onChange={(e) => setCreateForm({...createForm, totalOrders: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Products Sold *</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.totalProducts}
                    onChange={(e) => setCreateForm({...createForm, totalProducts: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Average Order Value (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={createForm.averageOrderValue}
                    onChange={(e) => setCreateForm({...createForm, averageOrderValue: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>New Customers</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.newCustomers}
                    onChange={(e) => setCreateForm({...createForm, newCustomers: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Returning Customers</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.returningCustomers}
                    onChange={(e) => setCreateForm({...createForm, returningCustomers: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Pending Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.pendingOrders}
                    onChange={(e) => setCreateForm({...createForm, pendingOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Completed Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.completedOrders}
                    onChange={(e) => setCreateForm({...createForm, completedOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Cancelled Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.cancelledOrders}
                    onChange={(e) => setCreateForm({...createForm, cancelledOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Top Product Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={createForm.topProductQuantity}
                    onChange={(e) => setCreateForm({...createForm, topProductQuantity: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Top Product Name</label>
                <input
                  type="text"
                  placeholder="Enter top product name"
                  value={createForm.topProductName}
                  onChange={(e) => setCreateForm({...createForm, topProductName: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Top Category</label>
                <input
                  type="text"
                  placeholder="Enter top category"
                  value={createForm.topCategory}
                  onChange={(e) => setCreateForm({...createForm, topCategory: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateAnalytics}>
                <Check size={18} /> Create Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT ANALYTICS MODAL */}
      {showEditModal && selectedAnalytics && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '800px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h2>Edit Analytics Record - {formatDate(selectedAnalytics.date)}</h2>
              <button className="close-btn" onClick={() => setShowEditModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  value={editForm.date}
                  onChange={(e) => setEditForm({...editForm, date: e.target.value})}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Sales (XAF) *</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.totalSales}
                    onChange={(e) => setEditForm({...editForm, totalSales: parseFloat(e.target.value) || 0})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Total Orders *</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.totalOrders}
                    onChange={(e) => setEditForm({...editForm, totalOrders: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Total Products Sold *</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.totalProducts}
                    onChange={(e) => setEditForm({...editForm, totalProducts: parseInt(e.target.value) || 0})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Average Order Value (XAF)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.averageOrderValue}
                    onChange={(e) => setEditForm({...editForm, averageOrderValue: parseFloat(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>New Customers</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.newCustomers}
                    onChange={(e) => setEditForm({...editForm, newCustomers: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Returning Customers</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.returningCustomers}
                    onChange={(e) => setEditForm({...editForm, returningCustomers: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Pending Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.pendingOrders}
                    onChange={(e) => setEditForm({...editForm, pendingOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Completed Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.completedOrders}
                    onChange={(e) => setEditForm({...editForm, completedOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Cancelled Orders</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.cancelledOrders}
                    onChange={(e) => setEditForm({...editForm, cancelledOrders: parseInt(e.target.value) || 0})}
                  />
                </div>
                <div className="form-group">
                  <label>Top Product Quantity</label>
                  <input
                    type="number"
                    min="0"
                    value={editForm.topProductQuantity}
                    onChange={(e) => setEditForm({...editForm, topProductQuantity: parseInt(e.target.value) || 0})}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Top Product Name</label>
                <input
                  type="text"
                  placeholder="Enter top product name"
                  value={editForm.topProductName}
                  onChange={(e) => setEditForm({...editForm, topProductName: e.target.value})}
                />
              </div>

              <div className="form-group">
                <label>Top Category</label>
                <input
                  type="text"
                  placeholder="Enter top category"
                  value={editForm.topCategory}
                  onChange={(e) => setEditForm({...editForm, topCategory: e.target.value})}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowEditModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleUpdateAnalytics}>
                <Check size={18} /> Update Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DETAILS MODAL */}
      {showDetailsModal && selectedAnalytics && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Analytics Details - {formatDate(selectedAnalytics.date)}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Calendar size={18} /> Date Information</h3>
                  <p><strong>Date:</strong> {formatDate(selectedAnalytics.date)}</p>
                  <p><strong>Created:</strong> {formatDate(selectedAnalytics.createdAt)}</p>
                </div>
                
                <div className="details-section">
                  <h3><DollarSign size={18} /> Sales Information</h3>
                  <p><strong>Total Sales:</strong> {formatCurrency(selectedAnalytics.totalSales)}</p>
                  <p><strong>Total Orders:</strong> {formatNumber(selectedAnalytics.totalOrders)}</p>
                  <p><strong>Total Products:</strong> {formatNumber(selectedAnalytics.totalProducts)}</p>
                  <p><strong>Avg Order Value:</strong> {formatCurrency(selectedAnalytics.averageOrderValue)}</p>
                </div>

                <div className="details-section">
                  <h3><Users size={18} /> Customer Information</h3>
                  <p><strong>New Customers:</strong> {formatNumber(selectedAnalytics.newCustomers)}</p>
                  <p><strong>Returning Customers:</strong> {formatNumber(selectedAnalytics.returningCustomers)}</p>
                </div>

                <div className="details-section">
                  <h3><ShoppingCart size={18} /> Order Status</h3>
                  <p><strong>Pending Orders:</strong> {formatNumber(selectedAnalytics.pendingOrders)}</p>
                  <p><strong>Completed Orders:</strong> {formatNumber(selectedAnalytics.completedOrders)}</p>
                  <p><strong>Cancelled Orders:</strong> {formatNumber(selectedAnalytics.cancelledOrders)}</p>
                </div>

                {selectedAnalytics.topProductName && (
                  <div className="details-section">
                    <h3><Award size={18} /> Top Product</h3>
                    <p><strong>Product Name:</strong> {selectedAnalytics.topProductName}</p>
                    <p><strong>Quantity Sold:</strong> {formatNumber(selectedAnalytics.topProductQuantity)}</p>
                    {selectedAnalytics.topCategory && (
                      <p><strong>Category:</strong> {selectedAnalytics.topCategory}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button className="btn btn-secondary" onClick={() => {
                setShowDetailsModal(false);
                handleEditClick(selectedAnalytics);
              }}>
                <Edit size={18} /> Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && selectedAnalytics && (
        <div className="modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h2 style={{ color: '#dc2626' }}>Delete Analytics Record</h2>
              <button className="close-btn" onClick={() => setShowDeleteConfirm(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <AlertTriangle size={48} color="#dc2626" style={{ marginBottom: '1rem' }} />
                <h3 style={{ marginBottom: '0.5rem' }}>Are you sure?</h3>
                <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                  You are about to delete the analytics record for{' '}
                  <strong>{formatDate(selectedAnalytics.date)}</strong>. This action cannot be undone.
                </p>
                <div style={{ 
                  background: '#fef2f2', 
                  padding: '1rem', 
                  borderRadius: '8px',
                  marginBottom: '1.5rem'
                }}>
                  <p><strong>Details:</strong></p>
                  <p>Sales: {formatCurrency(selectedAnalytics.totalSales)}</p>
                  <p>Orders: {formatNumber(selectedAnalytics.totalOrders)}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDeleteConfirm(false)}>
                Cancel
              </button>
              <button 
                className="btn btn-danger" 
                onClick={() => handleDeleteAnalytics(selectedAnalytics.id)}
              >
                <Trash2 size={18} /> Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPARISON MODAL */}
      {showComparisonModal && comparison && (
        <div className="modal-overlay" onClick={() => setShowComparisonModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h2>📊 Period Comparison Analysis</h2>
              <button className="close-btn" onClick={() => setShowComparisonModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* Comparison content from your existing code */}
              <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                <div className="stat-card">
                  <div className="stat-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <DollarSign size={20} color="#059669" />
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Sales Growth</span>
                    </div>
                    <h3 style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      color: getTrendColor(comparison.salesGrowthPercent || 0) 
                    }}>
                      {getTrendIcon(comparison.salesGrowthPercent || 0)}
                      {Math.abs(comparison.salesGrowthPercent || 0).toFixed(1)}%
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                      {formatCurrency(comparison.salesGrowth || 0)}
                    </p>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <ShoppingCart size={20} color="#2196f3" />
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Orders Growth</span>
                    </div>
                    <h3 style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      color: getTrendColor(comparison.ordersGrowthPercent || 0) 
                    }}>
                      {getTrendIcon(comparison.ordersGrowthPercent || 0)}
                      {Math.abs(comparison.ordersGrowthPercent || 0).toFixed(1)}%
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                      +{comparison.ordersGrowth || 0} orders
                    </p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Users size={20} color="#f59e0b" />
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>Customer Growth</span>
                    </div>
                    <h3 style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      color: getTrendColor(comparison.customersGrowthPercent || 0) 
                    }}>
                      {getTrendIcon(comparison.customersGrowthPercent || 0)}
                      {Math.abs(comparison.customersGrowthPercent || 0).toFixed(1)}%
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                      +{comparison.customersGrowth || 0} customers
                    </p>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <Target size={20} color="#9c27b0" />
                      <span style={{ fontSize: '0.85rem', color: '#64748b' }}>AOV Growth</span>
                    </div>
                    <h3 style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      color: getTrendColor(comparison.aovGrowthPercent || 0) 
                    }}>
                      {getTrendIcon(comparison.aovGrowthPercent || 0)}
                      {Math.abs(comparison.aovGrowthPercent || 0).toFixed(1)}%
                    </h3>
                    <p style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.5rem' }}>
                      {formatCurrency(comparison.aovGrowth || 0)}
                    </p>
                  </div>
                </div>
              </div>

              <div style={{
                marginTop: '2rem',
                padding: '1.5rem',
                background: comparison.salesGrowthPercent >= 0 ? '#d1fae5' : '#fee2e2',
                borderRadius: '12px'
              }}>
                <h3 style={{ 
                  marginBottom: '1rem',
                  color: comparison.salesGrowthPercent >= 0 ? '#059669' : '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  {comparison.salesGrowthPercent >= 0 ? 
                    <TrendingUp size={20} /> : 
                    <TrendingDown size={20} />
                  }
                  Performance Summary
                </h3>
                <div style={{ fontSize: '0.95rem', lineHeight: '1.8' }}>
                  {comparison.salesGrowthPercent >= 0 ? (
                    <p>
                      ✅ <strong>Great progress!</strong> Sales increased by{' '}
                      <strong style={{ color: '#059669' }}>
                        {formatCurrency(comparison.salesGrowth || 0)}
                      </strong>
                      {' '}({Math.abs(comparison.salesGrowthPercent || 0).toFixed(1)}%) compared to the previous period.
                      {comparison.ordersGrowthPercent >= 0 && (
                        <> Orders also grew by <strong>{Math.abs(comparison.ordersGrowthPercent || 0).toFixed(1)}%</strong>.</>
                      )}
                    </p>
                  ) : (
                    <p>
                      ⚠️ <strong>Attention needed.</strong> Sales decreased by{' '}
                      <strong style={{ color: '#dc2626' }}>
                        {formatCurrency(Math.abs(comparison.salesGrowth || 0))}
                      </strong>
                      {' '}({Math.abs(comparison.salesGrowthPercent || 0).toFixed(1)}%) compared to the previous period.
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowComparisonModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesAnalytics;