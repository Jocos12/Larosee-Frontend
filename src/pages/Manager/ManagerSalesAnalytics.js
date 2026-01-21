// ManagerSalesAnalytics.js
import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import './Manager.css';
import {
  Download, RefreshCw, TrendingUp, TrendingDown, DollarSign,
  ShoppingCart, Users, BarChart3, Calendar, ArrowUpRight,
  ArrowDownRight, Minus, X, Search, Eye, Activity, ArrowUp, ArrowDown
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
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

  getAllAnalytics: () => apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics`),
  getAnalyticsByDateRange: (startDate, endDate) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/range?startDate=${startDate}&endDate=${endDate}`),
  getDashboard: () => apiService.fetchWithAuth(`${API_BASE_URL}/analytics/dashboard`),
  getTodayAnalytics: () => apiService.fetchWithAuth(`${API_BASE_URL}/analytics/today`),
  getSalesOverview: (startDate, endDate) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return apiService.fetchWithAuth(`${API_BASE_URL}/analytics/sales?${params}`);
  },
  getSummary: (period = 'week', startDate, endDate) => {
    const params = new URLSearchParams({ period });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return apiService.fetchWithAuth(`${API_BASE_URL}/analytics/summary?${params}`);
  },
  getTrends: (days = 30) => 
    apiService.fetchWithAuth(`${API_BASE_URL}/analytics/trends?days=${days}`),
  comparePeriods: (currentStart, currentEnd, previousStart, previousEnd) => {
    const params = new URLSearchParams({
      currentStart, currentEnd,
      ...(previousStart && { previousStart }),
      ...(previousEnd && { previousEnd })
    });
    return apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/comparison?${params}`);
  },
  getTopCategories: (startDate, endDate, limit = 10) => {
    const params = new URLSearchParams({ limit: limit.toString() });
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    return apiService.fetchWithAuth(`${API_BASE_URL}/sales-analytics/top-categories?${params}`);
  }
};

// ============= HELPER FUNCTIONS =============
const formatNumber = (num) => {
  return new Intl.NumberFormat('en-US').format(num || 0);
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0
  }).format(amount || 0).replace('XAF', 'FCFA');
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

// ============= COMPARISON MODAL =============
const ComparisonModal = ({ comparison, onClose }) => {
  if (!comparison) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '1000px', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="modal-header">
          <h2>📊 Period Comparison Analysis</h2>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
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
                  <BarChart3 size={20} color="#9c27b0" />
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
            background: (comparison.salesGrowthPercent || 0) >= 0 ? '#d1fae5' : '#fee2e2',
            borderRadius: '12px'
          }}>
            <h3 style={{ 
              marginBottom: '1rem',
              color: (comparison.salesGrowthPercent || 0) >= 0 ? '#059669' : '#dc2626',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              {(comparison.salesGrowthPercent || 0) >= 0 ? 
                <TrendingUp size={20} /> : 
                <TrendingDown size={20} />
              }
              Performance Summary
            </h3>
            <div style={{ fontSize: '0.95rem', lineHeight: '1.8' }}>
              {(comparison.salesGrowthPercent || 0) >= 0 ? (
                <p>
                  ✅ <strong>Great progress!</strong> Sales increased by{' '}
                  <strong style={{ color: '#059669' }}>
                    {formatCurrency(comparison.salesGrowth || 0)}
                  </strong>
                  {' '}({Math.abs(comparison.salesGrowthPercent || 0).toFixed(1)}%) compared to the previous period.
                  {(comparison.ordersGrowthPercent || 0) >= 0 && (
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
          <button className="btn btn-primary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// ============= MAIN CONTENT COMPONENT =============
const ManagerSalesAnalyticsContent = () => {
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [customDateRange, setCustomDateRange] = useState({ start: '', end: '' });
  const [searchTerm, setSearchTerm] = useState('');
  
  // Data states
  const [analyticsList, setAnalyticsList] = useState([]);
  const [filteredAnalytics, setFilteredAnalytics] = useState([]);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [comparison, setComparison] = useState(null);
  const [topCategories, setTopCategories] = useState([]);
  const [customerGrowth, setCustomerGrowth] = useState([]);

  // Modal states
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedAnalytics, setSelectedAnalytics] = useState(null);

  // Fetch analytics data
  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch all analytics records
      const allAnalytics = await apiService.getAllAnalytics();
      const analyticsArray = Array.isArray(allAnalytics) ? allAnalytics : (allAnalytics.data || allAnalytics.content || []);
      setAnalyticsList(analyticsArray);
      setFilteredAnalytics(analyticsArray);

      // Calculate date range based on selected period
      const today = new Date();
      let startDate, endDate;
      
      switch (selectedPeriod) {
        case 'today':
          startDate = endDate = today.toISOString().split('T')[0];
          break;
        case 'week':
          startDate = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
          endDate = new Date().toISOString().split('T')[0];
          break;
        case 'month':
          startDate = new Date(today.setMonth(today.getMonth() - 1)).toISOString().split('T')[0];
          endDate = new Date().toISOString().split('T')[0];
          break;
        case 'year':
          startDate = new Date(today.setFullYear(today.getFullYear() - 1)).toISOString().split('T')[0];
          endDate = new Date().toISOString().split('T')[0];
          break;
        case 'custom':
          if (customDateRange.start && customDateRange.end) {
            startDate = customDateRange.start;
            endDate = customDateRange.end;
          } else {
            startDate = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
            endDate = new Date().toISOString().split('T')[0];
          }
          break;
        default:
          startDate = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
          endDate = new Date().toISOString().split('T')[0];
      }

      // Fetch summary
      const summaryData = await apiService.getSummary(selectedPeriod, startDate, endDate);
      setSummary(summaryData);

      // Fetch trends
      const trendsDays = selectedPeriod === 'month' ? 30 : selectedPeriod === 'year' ? 365 : 7;
      const trendsData = await apiService.getTrends(trendsDays);
      setTrends(trendsData);

      // Fetch top categories
      const categoriesData = await apiService.getTopCategories(startDate, endDate);
      const categoriesArray = Array.isArray(categoriesData) ? categoriesData : (categoriesData.data || categoriesData.content || []);
      setTopCategories(categoriesArray);

      // Generate customer growth data from trends
      if (trendsData && trendsData.analytics) {
        const growthData = trendsData.analytics.map((item, index) => ({
          date: formatDate(item.date).split(',')[0],
          customers: (item.newCustomers || 0) + (item.returningCustomers || 0),
          new: item.newCustomers || 0,
          returning: item.returningCustomers || 0
        }));
        setCustomerGrowth(growthData);
      }

    } catch (error) {
      console.error('Error fetching analytics data:', error);
      alert('Failed to load analytics data. Please check your connection and permissions.');
    } finally {
      setLoading(false);
    }
  }, [selectedPeriod, customDateRange]);

  useEffect(() => {
    fetchAnalyticsData();
  }, [fetchAnalyticsData]);

  // Filter analytics by search term
  useEffect(() => {
    if (!searchTerm) {
      setFilteredAnalytics(analyticsList);
      return;
    }

    const filtered = analyticsList.filter(analytics =>
      formatDate(analytics.date).toLowerCase().includes(searchTerm.toLowerCase()) ||
      formatCurrency(analytics.totalSales).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (analytics.totalOrders || 0).toString().includes(searchTerm)
    );
    setFilteredAnalytics(filtered);
  }, [searchTerm, analyticsList]);

  // Handle period change
  const handlePeriodChange = (period) => {
    setSelectedPeriod(period);
  };

  // Handle custom date range
  const handleCustomDateRange = async () => {
    if (!customDateRange.start || !customDateRange.end) {
      alert('Please select both start and end dates');
      return;
    }
    setSelectedPeriod('custom');
  };

  // Handle view comparison
  const handleViewComparison = async () => {
    try {
      const today = new Date();
      const currentEnd = today.toISOString().split('T')[0];
      let currentStart, previousStart, previousEnd;

      switch (selectedPeriod) {
        case 'today':
          currentStart = currentEnd;
          previousStart = previousEnd = new Date(today.setDate(today.getDate() - 1)).toISOString().split('T')[0];
          break;
        case 'week':
          currentStart = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
          previousStart = new Date(today.setDate(today.getDate() - 14)).toISOString().split('T')[0];
          previousEnd = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
          break;
        case 'month':
          currentStart = new Date(today.setMonth(today.getMonth() - 1)).toISOString().split('T')[0];
          previousStart = new Date(today.setMonth(today.getMonth() - 2)).toISOString().split('T')[0];
          previousEnd = new Date(today.setMonth(today.getMonth() - 1)).toISOString().split('T')[0];
          break;
        case 'year':
          currentStart = new Date(today.setFullYear(today.getFullYear() - 1)).toISOString().split('T')[0];
          previousStart = new Date(today.setFullYear(today.getFullYear() - 2)).toISOString().split('T')[0];
          previousEnd = new Date(today.setFullYear(today.getFullYear() - 1)).toISOString().split('T')[0];
          break;
        default:
          currentStart = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
          previousStart = new Date(today.setDate(today.getDate() - 14)).toISOString().split('T')[0];
          previousEnd = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
      }

      const comparisonData = await apiService.comparePeriods(currentStart, currentEnd, previousStart, previousEnd);
      setComparison(comparisonData);
      setShowComparisonModal(true);
    } catch (error) {
      console.error('Error fetching comparison:', error);
      alert('Failed to load comparison data');
    }
  };

  // Handle export
  const handleExport = () => {
    if (!filteredAnalytics || filteredAnalytics.length === 0) {
      alert('No data to export');
      return;
    }

    const exportData = filteredAnalytics.map(item => ({
      'Date': item.date,
      'Total Sales (FCFA)': item.totalSales || 0,
      'Total Orders': item.totalOrders || 0,
      'Total Products': item.totalProducts || 0,
      'New Customers': item.newCustomers || 0,
      'Returning Customers': item.returningCustomers || 0,
      'Average Order Value (FCFA)': item.averageOrderValue || 0,
      'Pending Orders': item.pendingOrders || 0,
      'Completed Orders': item.completedOrders || 0,
      'Cancelled Orders': item.cancelledOrders || 0
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Analytics');
    XLSX.writeFile(workbook, `sales-analytics-${new Date().toISOString().split('T')[0]}.xlsx`);
    
    alert('Excel file exported successfully!');
  };

  // Handle view details
  const handleViewDetails = (analytics) => {
    setSelectedAnalytics(analytics);
    setShowDetailsModal(true);
  };

  // Prepare chart data
  const salesTrendData = trends && trends.analytics ? trends.analytics.map(item => ({
    date: formatDate(item.date).split(',')[0].split(' ').slice(0, 2).join(' '),
    sales: parseFloat(item.totalSales) || 0
  })) : [];

  const ordersBarData = trends && trends.analytics ? trends.analytics.slice(-7).map(item => ({
    date: formatDate(item.date).split(',')[0].split(' ').slice(0, 2).join(' '),
    orders: parseInt(item.totalOrders) || 0
  })) : [];

  const pieData = topCategories.length > 0 ? topCategories.slice(0, 5).map((cat, index) => ({
    name: cat.categoryName || cat.name || `Category ${index + 1}`,
    value: parseFloat(cat.totalRevenue || cat.revenue || 0),
    color: ['#00A8E8', '#059669', '#2196f3', '#f59e0b', '#9c27b0'][index % 5]
  })) : [];

  const COLORS = ['#00A8E8', '#059669', '#2196f3', '#f59e0b', '#9c27b0'];

  return (
    <div className="manager-users">
      {/* Header */}
      <div className="users-header" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <p style={{ color: '#007EA7', fontSize: '1.125rem', opacity: 0.9, margin: 0 }}>Track, analyze, and manage sales performance data</p>
        </div>
        <div className="header-actions">
          <button className="action-btn export-btn" onClick={handleExport}>
            <Download size={18} />
            Export CSV
          </button>
          <button className="action-btn export-btn" onClick={handleViewComparison}>
            <BarChart3 size={18} />
            Compare Periods
          </button>
          <button className="action-btn refresh-btn" onClick={fetchAnalyticsData}>
            <RefreshCw size={18} />
            Refresh
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="data-card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <button
            className={`action-btn ${selectedPeriod === 'today' ? 'export-btn' : 'refresh-btn'}`}
            onClick={() => handlePeriodChange('today')}
            style={{ flex: selectedPeriod === 'custom' ? 'none' : 1, minWidth: '120px' }}
          >
            TODAY
          </button>
          <button
            className={`action-btn ${selectedPeriod === 'week' ? 'export-btn' : 'refresh-btn'}`}
            onClick={() => handlePeriodChange('week')}
            style={{ flex: selectedPeriod === 'custom' ? 'none' : 1, minWidth: '120px' }}
          >
            THIS WEEK
          </button>
          <button
            className={`action-btn ${selectedPeriod === 'month' ? 'export-btn' : 'refresh-btn'}`}
            onClick={() => handlePeriodChange('month')}
            style={{ flex: selectedPeriod === 'custom' ? 'none' : 1, minWidth: '120px' }}
          >
            THIS MONTH
          </button>
          <button
            className={`action-btn ${selectedPeriod === 'year' ? 'export-btn' : 'refresh-btn'}`}
            onClick={() => handlePeriodChange('year')}
            style={{ flex: selectedPeriod === 'custom' ? 'none' : 1, minWidth: '120px' }}
          >
            THIS YEAR
          </button>
          <button
            className={`action-btn ${selectedPeriod === 'custom' ? 'export-btn' : 'refresh-btn'}`}
            onClick={() => handlePeriodChange('custom')}
            style={{ flex: selectedPeriod === 'custom' ? 'none' : 1, minWidth: '120px' }}
          >
            CUSTOM RANGE
          </button>
        </div>

        {/* Custom Date Range */}
        {selectedPeriod === 'custom' && (
          <div style={{
            display: 'flex',
            gap: '1rem',
            marginTop: '1.5rem',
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
            <button className="action-btn export-btn" onClick={handleCustomDateRange}>
              <Calendar size={18} />
              Apply
            </button>
          </div>
        )}
      </div>

      {/* Statistics Cards */}
      {summary && (
        <div className="stats-grid" style={{ marginBottom: '2rem' }}>
          <StatCard
            title="Total Sales"
            value={formatCurrency(summary.totalSales || 0)}
            change={summary.salesGrowth !== undefined ? `${summary.salesGrowth >= 0 ? '+' : ''}${summary.salesGrowth.toFixed(1)}%` : null}
            icon={DollarSign}
            color="#059669"
            loading={loading}
          />
          <StatCard
            title="Total Orders"
            value={formatNumber(summary.totalOrders || 0)}
            change={summary.ordersGrowth !== undefined ? `${summary.ordersGrowth >= 0 ? '+' : ''}${summary.ordersGrowth.toFixed(1)}%` : null}
            icon={ShoppingCart}
            color="#00A8E8"
            loading={loading}
          />
          <StatCard
            title="New Customers"
            value={formatNumber(summary.newCustomers || 0)}
            change={summary.customersGrowth !== undefined ? `${summary.customersGrowth >= 0 ? '+' : ''}${summary.customersGrowth.toFixed(1)}%` : null}
            icon={Users}
            color="#f59e0b"
            loading={loading}
          />
          <StatCard
            title="Average Order Value"
            value={formatCurrency(summary.averageOrderValue || 0)}
            change={summary.aovGrowth !== undefined ? `${summary.aovGrowth >= 0 ? '+' : ''}${summary.aovGrowth.toFixed(1)}%` : null}
            icon={BarChart3}
            color="#9c27b0"
            loading={loading}
          />
        </div>
      )}

      {/* Charts Section */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
        gap: '2rem',
        marginBottom: '2rem'
      }}>
        {/* Sales Trend Line Chart */}
        {salesTrendData.length > 0 && (
          <div className="data-card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#003459' }}>
              <TrendingUp size={20} color="#00A8E8" />
              Sales Trend
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#00A8E8" strokeWidth={3} name="Sales (FCFA)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Orders Bar Chart */}
        {ordersBarData.length > 0 && (
          <div className="data-card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#003459' }}>
              <ShoppingCart size={20} color="#00A8E8" />
              Orders Over Time
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={ordersBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="orders" fill="#00A8E8" name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Revenue by Category Pie Chart */}
        {pieData.length > 0 && (
          <div className="data-card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#003459' }}>
              <BarChart3 size={20} color="#00A8E8" />
              Revenue by Category
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Customer Growth Area Chart */}
        {customerGrowth.length > 0 && (
          <div className="data-card">
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#003459' }}>
              <Users size={20} color="#00A8E8" />
              Customer Growth
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={customerGrowth}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" stroke="#64748b" />
                <YAxis stroke="#64748b" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                />
                <Legend />
                <Area type="monotone" dataKey="customers" stackId="1" stroke="#00A8E8" fill="#00A8E8" fillOpacity={0.6} name="Total Customers" />
                <Area type="monotone" dataKey="new" stackId="2" stroke="#059669" fill="#059669" fillOpacity={0.6} name="New Customers" />
                <Area type="monotone" dataKey="returning" stackId="3" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} name="Returning Customers" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Analytics Records Table */}
      <div className="data-card">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem'
        }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#003459' }}>
            <Activity size={20} color="#00A8E8" />
            Analytics Records
          </h3>
          <div className="search-box">
            <input
              type="text"
              placeholder="Search records..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search size={18} />
          </div>
        </div>

        <div style={{ overflowX: 'auto', marginTop: '1.5rem' }}>
          {loading ? (
            <div className="loading-cell">
              <div className="loading-spinner"></div>
              Loading analytics...
            </div>
          ) : filteredAnalytics.length === 0 ? (
            <div className="empty-cell">
              <BarChart3 size={48} color="#007EA7" style={{ opacity: 0.3 }} />
              <h3>No analytics records found</h3>
              <p>Analytics are automatically generated by the system</p>
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(232, 244, 248, 0.8)', borderBottom: '2px solid rgba(0, 168, 232, 0.15)' }}>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Date</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Sales</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Orders</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Products</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Customers</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Avg Order</th>
                  <th style={{ padding: '1rem', textAlign: 'left', color: '#007EA7', fontWeight: '700', fontSize: '0.85rem', textTransform: 'uppercase' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAnalytics.map((analytics) => (
                  <tr key={analytics.id} style={{ borderBottom: '1px solid rgba(0, 168, 232, 0.08)', transition: 'all 0.3s ease' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(232, 244, 248, 0.5)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      {formatDate(analytics.date)}
                    </td>
                    <td style={{ padding: '1rem', color: '#003459', fontWeight: '500' }}>
                      <strong style={{ color: '#059669' }}>
                        {formatCurrency(analytics.totalSales)}
                      </strong>
                    </td>
                    <td style={{ padding: '1rem', color: '#003459' }}>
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
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      {formatNumber(analytics.totalProducts)}
                    </td>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      <div style={{ fontSize: '0.9rem' }}>
                        <div>New: <strong style={{ color: '#059669' }}>{analytics.newCustomers}</strong></div>
                        <div>Returning: <strong style={{ color: '#64748b' }}>{analytics.returningCustomers}</strong></div>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', color: '#003459' }}>
                      {formatCurrency(analytics.averageOrderValue)}
                    </td>
                    <td style={{ padding: '1rem' }}>
                      <button
                        onClick={() => handleViewDetails(analytics)}
                        style={{
                          padding: '0.5rem',
                          background: 'rgba(0, 168, 232, 0.1)',
                          border: '1px solid rgba(0, 168, 232, 0.2)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          color: '#00A8E8',
                          transition: 'all 0.3s ease',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(0, 168, 232, 0.2)';
                          e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(0, 168, 232, 0.1)';
                          e.currentTarget.style.transform = 'translateY(0)';
                        }}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedAnalytics && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Analytics Details - {formatDate(selectedAnalytics.date)}</h2>
              <button className="close-btn" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="details-grid">
                <div className="details-section">
                  <h3><Calendar size={18} /> Date Information</h3>
                  <p><strong>Date:</strong> {formatDate(selectedAnalytics.date)}</p>
                  {selectedAnalytics.createdAt && (
                    <p><strong>Created:</strong> {formatDate(selectedAnalytics.createdAt)}</p>
                  )}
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
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {showComparisonModal && (
        <ComparisonModal comparison={comparison} onClose={() => setShowComparisonModal(false)} />
      )}
    </div>
  );
};

// ============= MAIN EXPORT =============
const ManagerSalesAnalytics = () => {
  return (
    <ManagerLayout activePage="sales-analytics">
      <ManagerSalesAnalyticsContent />
    </ManagerLayout>
  );
};

export default ManagerSalesAnalytics;
