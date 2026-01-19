import React, { useState, useEffect, useCallback } from 'react';
import ManagerLayout from './ManagerLayout';
import {
  Search,
  Filter,
  Eye,
  Edit,
  Trash2,
  Download,
  RefreshCw,
  Package,
  ShoppingBag,
  DollarSign,
  AlertCircle,
  Check,
  X,
  Plus,
  TrendingUp,
  BarChart3,
  Tag,
  Image as ImageIcon,
  Star,
  Box,
  Beaker,
  Award,
  Layers,
  PieChart,
  LineChart,
  ShoppingCart,
  Users,
  Activity,
  Calendar,
  ChevronRight,
  ChevronDown,
  Upload,
  FileText,
  Grid,
  List,
  BarChart2,
  Target,
  Percent,
  Hash
} from 'lucide-react';
import * as XLSX from 'xlsx';

// API Service
const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('authToken');
  return token;
};

const apiService = {
  fetchWithAuth: async (url, options = {}) => {
    const token = getAuthToken();
    if (!token) {
      throw new Error('Authentication required - Please login');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(url, { ...options, headers });

    if (response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('authToken');
      throw new Error('Authentication failed - Please login again');
    }

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    return response;
  },

  // Product endpoints
  getAllProducts: async (params = {}) => {
    const queryParams = new URLSearchParams({
      page: params.page || 0,
      size: params.size || 50,
      sortBy: params.sortBy || 'createdAt',
      sortDir: params.sortDir || 'DESC'
    });
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products?${queryParams}`);
    return response.json();
  },

  getProductById: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`);
    return response.json();
  },

  getProductBySku: async (sku) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/sku/${sku}`);
    return response.json();
  },

  searchProducts: async (keyword, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/search?keyword=${keyword}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByStatus: async (status, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/status/${status}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByCategory: async (categoryId, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/category/${categoryId}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getFeaturedProducts: async (page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/featured?page=${page}&size=${size}`
    );
    return response.json();
  },

  getAvailableProducts: async (page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/available?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByPriceRange: async (minPrice, maxPrice, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/price-range?minPrice=${minPrice}&maxPrice=${maxPrice}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByVolume: async (volume, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/volume/${volume}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getProductsByPackagingType: async (packagingType, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/packaging/${packagingType}?page=${page}&size=${size}`
    );
    return response.json();
  },

  getTopRatedProducts: async (minRating = 4.0, page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/top-rated?minRating=${minRating}&page=${page}&size=${size}`
    );
    return response.json();
  },

  getMostReviewedProducts: async (page = 0, size = 50) => {
    const response = await apiService.fetchWithAuth(
      `${API_BASE_URL}/products/most-reviewed?page=${page}&size=${size}`
    );
    return response.json();
  },

  createProduct: async (productData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products`, {
      method: 'POST',
      body: JSON.stringify(productData)
    });
    return response.json();
  },

  updateProduct: async (id, productData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(productData)
    });
    return response.json();
  },

  updateStock: async (id, stockData) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/stock`, {
      method: 'PATCH',
      body: JSON.stringify(stockData)
    });
    return response.json();
  },

  deleteProduct: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE'
    });
    return response.json();
  },

  getLowStockAlerts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/alerts/low-stock`);
    return response.json();
  },

  getOutOfStockAlerts: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/alerts/out-of-stock`);
    return response.json();
  },

  getProductStatistics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/statistics`);
    return response.json();
  },

  getMineralComposition: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/mineral-composition`);
    return response.json();
  },

  getCertification: async (id) => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/products/${id}/certification`);
    return response.json();
  },

  getAllCategories: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/categories`);
    return response.json();
  },

  // Analytics endpoints
  getProductSalesAnalytics: async (period = 'month') => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/products/sales?period=${period}`);
    return response.json();
  },

  getStockAnalytics: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/stock`);
    return response.json();
  },

  getCategoryDistribution: async () => {
    const response = await apiService.fetchWithAuth(`${API_BASE_URL}/analytics/products/category-distribution`);
    return response.json();
  }
};

// Simple Chart Components
const SimplePieChart = ({ data, title, colors }) => {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let currentAngle = 0;

  return (
    <div className="simple-pie-chart-container">
      <h4>{title}</h4>
      <div className="simple-pie-chart">
        <svg width="200" height="200" viewBox="0 0 200 200">
          {data.map((item, index) => {
            const percentage = (item.value / total) * 100;
            const angle = (percentage / 100) * 360;
            const largeArcFlag = angle > 180 ? 1 : 0;
            
            const x1 = 100 + 80 * Math.cos((currentAngle * Math.PI) / 180);
            const y1 = 100 + 80 * Math.sin((currentAngle * Math.PI) / 180);
            
            const x2 = 100 + 80 * Math.cos(((currentAngle + angle) * Math.PI) / 180);
            const y2 = 100 + 80 * Math.sin(((currentAngle + angle) * Math.PI) / 180);
            
            const pathData = [
              `M 100 100`,
              `L ${x1} ${y1}`,
              `A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2}`,
              `L 100 100`
            ].join(' ');

            const slice = (
              <path
                key={index}
                d={pathData}
                fill={colors[index % colors.length]}
                stroke="#fff"
                strokeWidth="2"
                className="pie-slice"
              />
            );

            currentAngle += angle;
            return slice;
          })}
          <circle cx="100" cy="100" r="40" fill="#fff" />
        </svg>
        <div className="pie-legend">
          {data.map((item, index) => (
            <div key={index} className="legend-item">
              <div
                className="legend-color"
                style={{ backgroundColor: colors[index % colors.length] }}
              />
              <span className="legend-label">{item.label}</span>
              <span className="legend-value">{item.value} ({((item.value / total) * 100).toFixed(1)}%)</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const SimpleLineChart = ({ data, title, color = '#00A8E8' }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const height = 200;
  const width = 600;
  const padding = 40;

  return (
    <div className="simple-line-chart-container">
      <h4>{title}</h4>
      <div className="simple-line-chart">
        <svg width="100%" height="250">
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((percent, i) => (
            <line
              key={`grid-${i}`}
              x1={padding}
              y1={padding + (height - padding * 2) * percent}
              x2={width - padding}
              y2={padding + (height - padding * 2) * percent}
              stroke="#e2e8f0"
              strokeWidth="1"
            />
          ))}

          {/* Line path */}
          <polyline
            fill="none"
            stroke={color}
            strokeWidth="3"
            points={data.map((d, i) => {
              const x = padding + ((width - padding * 2) / (data.length - 1)) * i;
              const y = padding + (height - padding * 2) * (1 - (d.value - minValue) / (maxValue - minValue || 1));
              return `${x},${y}`;
            }).join(' ')}
          />

          {/* Data points */}
          {data.map((d, i) => {
            const x = padding + ((width - padding * 2) / (data.length - 1)) * i;
            const y = padding + (height - padding * 2) * (1 - (d.value - minValue) / (maxValue - minValue || 1));
            return (
              <g key={i}>
                <circle
                  cx={x}
                  cy={y}
                  r="5"
                  fill={color}
                  stroke="#fff"
                  strokeWidth="2"
                />
                <text
                  x={x}
                  y={y - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {d.value}
                </text>
              </g>
            );
          })}

          {/* X-axis labels */}
          {data.map((d, i) => {
            const x = padding + ((width - padding * 2) / (data.length - 1)) * i;
            return (
              <text
                key={`label-${i}`}
                x={x}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fill="#64748b"
              >
                {d.label}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const SimpleBarChart = ({ data, title, color = '#007EA7' }) => {
  const maxValue = Math.max(...data.map(d => d.value));
  const barWidth = 40;
  const spacing = 20;

  return (
    <div className="simple-bar-chart-container">
      <h4>{title}</h4>
      <div className="simple-bar-chart">
        <svg width="100%" height="250">
          {data.map((d, i) => {
            const x = 60 + i * (barWidth + spacing);
            const height = (d.value / maxValue) * 150;
            const y = 200 - height;

            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={height}
                  fill={color}
                  rx="4"
                />
                <text
                  x={x + barWidth / 2}
                  y={y - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                >
                  {d.value}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={215}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#64748b"
                  className="rotate-45"
                >
                  {d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

const ManagerProductsContent = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterValue, setFilterValue] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('DESC');

  // Analytics States
  const [analytics, setAnalytics] = useState({
    salesTrend: [],
    stockLevels: [],
    categoryDistribution: [],
    priceDistribution: [],
    statusDistribution: []
  });

  // Modals
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [showMineralModal, setShowMineralModal] = useState(false);
  const [showCertificationModal, setShowCertificationModal] = useState(false);
  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showAlertsModal, setShowAlertsModal] = useState(false);
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mineralComposition, setMineralComposition] = useState(null);
  const [certification, setCertification] = useState(null);
  const [statistics, setStatistics] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Form states
  const [createForm, setCreateForm] = useState({
    sku: '',
    name: '',
    description: '',
    price: 0,
    volume: 0,
    stock: 0,
    imageUrl: '',
    categoryId: '',
    status: 'active',
    brand: '',
    packagingType: '',
    bottlesPerPack: 1,
    calcium: 0,
    magnesium: 0,
    sodium: 0,
    potassium: 0,
    ph: 7.0,
    tds: 0,
    certificationNumber: '',
    laboratoryName: '',
    isFeatured: false,
    minimumOrderQuantity: 1,
    maximumOrderQuantity: 1000
  });

  const [editForm, setEditForm] = useState({});
  const [stockForm, setStockForm] = useState({ stockQuantity: 0, notes: '' });
  const [importFile, setImportFile] = useState(null);

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await apiService.getAllProducts({ 
        size: 100,
        sortBy,
        sortDir
      });
      if (response.success) {
        const productsData = response.data || [];
        setProducts(productsData);
        setFilteredProducts(productsData);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      if (error.message.includes('Authentication')) {
        alert('Session expired. Please login again.');
      }
    } finally {
      setLoading(false);
    }
  }, [sortBy, sortDir]);

  const fetchAnalytics = useCallback(async () => {
    try {
      const [statsRes, lowStockRes, outOfStockRes, categoriesRes] = await Promise.allSettled([
        apiService.getProductStatistics(),
        apiService.getLowStockAlerts(),
        apiService.getOutOfStockAlerts(),
        apiService.getAllCategories()
      ]);

      // Process statistics
      if (statsRes.status === 'fulfilled' && statsRes.value.success) {
        setStatistics(statsRes.value.data);
        
        // Generate analytics data from products
        if (products.length > 0) {
          const salesTrend = generateSalesTrendData(products);
          const categoryDistribution = generateCategoryDistribution(products);
          const statusDistribution = generateStatusDistribution(products);
          const priceDistribution = generatePriceDistribution(products);
          
          setAnalytics({
            salesTrend,
            categoryDistribution,
            statusDistribution,
            priceDistribution,
            stockLevels: generateStockLevels(products)
          });
        }
      }

      // Process alerts
      const allAlerts = [];
      if (lowStockRes.status === 'fulfilled' && lowStockRes.value.success) {
        allAlerts.push(...lowStockRes.value.data.map(a => ({ ...a, type: 'low' })));
      }
      if (outOfStockRes.status === 'fulfilled' && outOfStockRes.value.success) {
        allAlerts.push(...outOfStockRes.value.data.map(a => ({ ...a, type: 'out' })));
      }
      setAlerts(allAlerts);

      // Process categories
      if (categoriesRes.status === 'fulfilled' && categoriesRes.value.success) {
        setCategories(categoriesRes.value.data || []);
      }

    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  }, [products]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (products.length > 0) {
      fetchAnalytics();
    }
  }, [products, fetchAnalytics]);

  // Analytics Data Generation Functions
  const generateSalesTrendData = (products) => {
    // Mock sales trend based on product age and popularity
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((month, index) => ({
      label: month,
      value: Math.floor(Math.random() * 100) + 50 // Replace with actual sales data
    }));
  };

  const generateCategoryDistribution = (products) => {
    const distribution = {};
    products.forEach(product => {
      const category = product.categoryName || 'Uncategorized';
      distribution[category] = (distribution[category] || 0) + 1;
    });

    return Object.entries(distribution).map(([label, value]) => ({
      label,
      value
    }));
  };

  const generateStatusDistribution = (products) => {
    const distribution = {
      Active: 0,
      Inactive: 0,
      'Out of Stock': 0
    };

    products.forEach(product => {
      if (product.status === 'active') distribution.Active++;
      else if (product.status === 'inactive') distribution.Inactive++;
      else if (product.status === 'out-of-stock') distribution['Out of Stock']++;
    });

    return Object.entries(distribution).map(([label, value]) => ({
      label,
      value
    }));
  };

  const generatePriceDistribution = (products) => {
    const ranges = [
      { label: '0-1000', min: 0, max: 1000 },
      { label: '1001-2000', min: 1001, max: 2000 },
      { label: '2001-3000', min: 2001, max: 3000 },
      { label: '3001+', min: 3001, max: Infinity }
    ];

    const distribution = ranges.map(range => ({
      label: range.label,
      value: products.filter(p => p.price >= range.min && p.price <= range.max).length
    }));

    return distribution;
  };

  const generateStockLevels = (products) => {
    return products.slice(0, 8).map(product => ({
      label: product.name.substring(0, 15) + '...',
      value: product.stock
    }));
  };

  const filterProducts = useCallback(() => {
    let filtered = [...products];

    if (searchTerm) {
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterType !== 'all' && filterValue) {
      if (filterType === 'status') {
        filtered = filtered.filter((p) => p.status === filterValue);
      } else if (filterType === 'category') {
        filtered = filtered.filter((p) => p.categoryId?.toString() === filterValue);
      } else if (filterType === 'featured') {
        filtered = filtered.filter((p) => p.isFeatured);
      } else if (filterType === 'lowstock') {
        filtered = filtered.filter((p) => p.stock < 50);
      } else if (filterType === 'packaging') {
        filtered = filtered.filter((p) => p.packagingType === filterValue);
      } else if (filterType === 'price') {
        if (filterValue === 'low') filtered = filtered.filter((p) => p.price < 1000);
        else if (filterValue === 'medium') filtered = filtered.filter((p) => p.price >= 1000 && p.price <= 3000);
        else if (filterValue === 'high') filtered = filtered.filter((p) => p.price > 3000);
      }
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (sortBy) {
        case 'name':
          aVal = a.name || '';
          bVal = b.name || '';
          return sortDir === 'ASC' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        
        case 'price':
          aVal = a.price || 0;
          bVal = b.price || 0;
          return sortDir === 'ASC' ? aVal - bVal : bVal - aVal;
        
        case 'stock':
          aVal = a.stock || 0;
          bVal = b.stock || 0;
          return sortDir === 'ASC' ? aVal - bVal : bVal - aVal;
        
        case 'createdAt':
          aVal = new Date(a.createdAt || 0);
          bVal = new Date(b.createdAt || 0);
          return sortDir === 'ASC' ? aVal - bVal : bVal - aVal;
        
        default:
          return 0;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, filterType, filterValue, sortBy, sortDir]);

  useEffect(() => {
    filterProducts();
  }, [filterProducts]);

  // Export to Excel
  const exportToExcel = () => {
    const data = filteredProducts.map(product => ({
      ID: product.id,
      SKU: product.sku,
      Name: product.name,
      Description: product.description,
      Category: product.categoryName || 'N/A',
      Price: product.price,
      Stock: product.stock,
      Status: product.status,
      Volume: product.volume,
      Packaging: product.packagingType,
      'Bottles/Pack': product.bottlesPerPack,
      Featured: product.isFeatured ? 'Yes' : 'No',
      Available: product.isAvailable ? 'Yes' : 'No',
      'Min Order': product.minimumOrderQuantity,
      'Max Order': product.maximumOrderQuantity,
      Rating: product.averageRating || 0,
      Reviews: product.totalReviews || 0,
      'Created Date': product.createdAt ? new Date(product.createdAt).toLocaleDateString() : 'N/A'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Products');
    
    // Auto-size columns
    const maxWidth = data.reduce((w, r) => Math.max(w, r.name ? r.name.length : 0), 10);
    ws['!cols'] = [{ wch: maxWidth + 2 }];
    
    XLSX.writeFile(wb, `products_export_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  // Import from Excel
  const handleImport = async () => {
    if (!importFile) {
      alert('Please select a file to import');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Validate and process data
        const importResults = {
          success: 0,
          failed: 0,
          errors: []
        };

        for (const item of jsonData) {
          try {
            // Map Excel columns to API fields
            const productData = {
              sku: item.SKU || item.sku || `IMPORT_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              name: item.Name || item.name,
              description: item.Description || item.description,
              price: parseFloat(item.Price || item.price) || 0,
              stock: parseInt(item.Stock || item.stock) || 0,
              status: (item.Status || item.status)?.toLowerCase() || 'active',
              volume: parseFloat(item.Volume || item.volume) || 0,
              packagingType: item.Packaging || item.packagingType,
              bottlesPerPack: parseInt(item['Bottles/Pack'] || item.bottlesPerPack) || 1,
              isFeatured: (item.Featured || item.featured)?.toString().toLowerCase() === 'yes',
              isAvailable: (item.Available || item.available)?.toString().toLowerCase() !== 'no',
              minimumOrderQuantity: parseInt(item['Min Order'] || item.minimumOrderQuantity) || 1,
              maximumOrderQuantity: parseInt(item['Max Order'] || item.maximumOrderQuantity) || 1000
            };

            await apiService.createProduct(productData);
            importResults.success++;
          } catch (error) {
            importResults.failed++;
            importResults.errors.push(`Row ${importResults.success + importResults.failed}: ${error.message}`);
          }
        }

        alert(`Import completed!\nSuccess: ${importResults.success}\nFailed: ${importResults.failed}`);
        if (importResults.errors.length > 0) {
          console.error('Import errors:', importResults.errors);
        }

        setShowImportModal(false);
        setImportFile(null);
        fetchProducts();
      } catch (error) {
        console.error('Error processing file:', error);
        alert('Error processing file: ' + error.message);
      }
    };
    reader.readAsArrayBuffer(importFile);
  };

  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setShowDetailsModal(true);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setEditForm({ ...product });
    setShowEditModal(true);
  };

  const handleUpdateProduct = async () => {
    try {
      const response = await apiService.updateProduct(selectedProduct.id, editForm);
      if (response.success) {
        alert('Product updated successfully!');
        setShowEditModal(false);
        fetchProducts();
      } else {
        alert(response.message || 'Failed to update product');
      }
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product: ' + error.message);
    }
  };

  const handleOpenCreateModal = async () => {
    setShowCreateModal(true);
    try {
      const response = await apiService.getAllCategories();
      if (response.success) {
        setCategories(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleCreateProduct = async () => {
    try {
      if (!createForm.sku || !createForm.name || !createForm.price) {
        alert('Please fill required fields: SKU, Name, Price');
        return;
      }

      const response = await apiService.createProduct(createForm);
      if (response.success) {
        alert('Product created successfully!');
        setShowCreateModal(false);
        fetchProducts();
        setCreateForm({
          sku: '',
          name: '',
          description: '',
          price: 0,
          volume: 0,
          stock: 0,
          imageUrl: '',
          categoryId: '',
          status: 'active',
          brand: '',
          packagingType: '',
          bottlesPerPack: 1,
          calcium: 0,
          magnesium: 0,
          sodium: 0,
          potassium: 0,
          ph: 7.0,
          tds: 0,
          certificationNumber: '',
          laboratoryName: '',
          isFeatured: false,
          minimumOrderQuantity: 1,
          maximumOrderQuantity: 1000
        });
      } else {
        alert(response.message || 'Failed to create product');
      }
    } catch (error) {
      console.error('Error creating product:', error);
      alert('Failed to create product: ' + error.message);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const response = await apiService.deleteProduct(productId);
        if (response.success) {
          alert('Product deleted successfully!');
          fetchProducts();
        } else {
          alert(response.message || 'Failed to delete product');
        }
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product: ' + error.message);
      }
    }
  };

  const handleUpdateStock = async () => {
    try {
      const stockData = {
        quantity: parseInt(stockForm.stockQuantity),
        operation: 'set',
        notes: stockForm.notes
      };
      
      const response = await apiService.updateStock(selectedProduct.id, stockData);
      if (response.success) {
        alert('Stock updated successfully!');
        setShowStockModal(false);
        fetchProducts();
      } else {
        alert(response.message || 'Failed to update stock');
      }
    } catch (error) {
      console.error('Error updating stock:', error);
      alert('Failed to update stock: ' + error.message);
    }
  };

  const handleViewMineralComposition = async (productId) => {
    try {
      const response = await apiService.getMineralComposition(productId);
      if (response.success) {
        setMineralComposition(response.data);
        setShowMineralModal(true);
      }
    } catch (error) {
      console.error('Error fetching mineral composition:', error);
      alert('Failed to load mineral composition: ' + error.message);
    }
  };

  const handleViewCertification = async (productId) => {
    try {
      const response = await apiService.getCertification(productId);
      if (response.success) {
        setCertification(response.data);
        setShowCertificationModal(true);
      }
    } catch (error) {
      console.error('Error fetching certification:', error);
      alert('Failed to load certification: ' + error.message);
    }
  };

  const handleViewStatistics = async () => {
    try {
      const response = await apiService.getProductStatistics();
      if (response.success) {
        setStatistics(response.data);
        setShowStatsModal(true);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
      alert('Failed to load statistics: ' + error.message);
    }
  };

  const handleViewAlerts = async () => {
    try {
      const [lowStock, outOfStock] = await Promise.all([
        apiService.getLowStockAlerts(),
        apiService.getOutOfStockAlerts()
      ]);

      const allAlerts = [
        ...(lowStock.success ? lowStock.data.map(a => ({ ...a, type: 'low' })) : []),
        ...(outOfStock.success ? outOfStock.data.map(a => ({ ...a, type: 'out' })) : [])
      ];

      setAlerts(allAlerts);
      setShowAlertsModal(true);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      alert('Failed to load alerts: ' + error.message);
    }
  };

  const handleViewAnalytics = () => {
    setShowAnalyticsModal(true);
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit'
    });
  };

  if (loading && products.length === 0) {
    return (
      <div className="loading-container">
        <div className="water-spinner"></div>
        <p>Loading products...</p>
      </div>
    );
  }

  return (
    <div className="manager-products">
      {/* Header */}
      <div className="page-header">
        <div className="header-left">
          <h1>Products Management</h1>
          <p>Manage your product inventory and analytics</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-outline" onClick={handleViewAlerts}>
            <AlertCircle size={18} /> Alerts ({alerts.length})
          </button>
          <button className="btn btn-outline" onClick={handleViewAnalytics}>
            <BarChart3 size={18} /> Analytics
          </button>
          <button className="btn btn-outline" onClick={() => setShowImportModal(true)}>
            <Upload size={18} /> Import
          </button>
          <button className="btn btn-secondary" onClick={fetchProducts}>
            <RefreshCw size={18} /> Refresh
          </button>
          <button className="btn btn-primary" onClick={handleOpenCreateModal}>
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e3f2fd' }}>
            <Package size={24} color="#2196f3" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.length}</h3>
            <p>Total Products</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <Check size={24} color="#4caf50" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.isAvailable).length}</h3>
            <p>Available</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#fff3e0' }}>
            <AlertCircle size={24} color="#ff9800" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.stock < 50).length}</h3>
            <p>Low Stock</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e5f5' }}>
            <TrendingUp size={24} color="#9c27b0" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.filter((p) => p.isFeatured).length}</h3>
            <p>Featured</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e8f5e9' }}>
            <DollarSign size={24} color="#10B981" />
          </div>
          <div className="stat-content">
            <h3>{formatCurrency(filteredProducts.reduce((sum, p) => sum + (p.price * p.stock), 0))}</h3>
            <p>Inventory Value</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: '#e0f2fe' }}>
            <Target size={24} color="#0284c7" />
          </div>
          <div className="stat-content">
            <h3>{filteredProducts.reduce((sum, p) => sum + p.stock, 0)}</h3>
            <p>Total Stock Units</p>
          </div>
        </div>
      </div>

      {/* Quick Analytics */}
      <div className="analytics-section">
        <div className="section-header">
          <h2>Product Analytics</h2>
          <button className="btn btn-outline" onClick={handleViewAnalytics}>
            View Detailed Analytics <ChevronRight size={16} />
          </button>
        </div>
        
        <div className="analytics-grid">
          <div className="analytics-card">
            <SimplePieChart
              data={analytics.categoryDistribution}
              title="Category Distribution"
              colors={['#00A8E8', '#007EA7', '#003459', '#00171F', '#F59E0B', '#10B981']}
            />
          </div>
          
          <div className="analytics-card">
            <SimplePieChart
              data={analytics.statusDistribution}
              title="Status Distribution"
              colors={['#10B981', '#F59E0B', '#EF4444']}
            />
          </div>
          
          <div className="analytics-card">
            <SimpleLineChart
              data={analytics.salesTrend}
              title="Sales Trend (Last 12 Months)"
              color="#00A8E8"
            />
          </div>
          
          <div className="analytics-card">
            <SimpleBarChart
              data={analytics.stockLevels}
              title="Stock Levels (Top 8 Products)"
              color="#007EA7"
            />
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="filters-section">
        <div className="search-box">
          <Search className="search-icon" size={20} />
          <input
            type="text"
            placeholder="Search by name, SKU, brand, description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-controls">
          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setFilterValue('');
            }}
          >
            <option value="all">All Products</option>
            <option value="status">By Status</option>
            <option value="category">By Category</option>
            <option value="featured">Featured Only</option>
            <option value="lowstock">Low Stock</option>
            <option value="packaging">By Packaging</option>
            <option value="price">By Price Range</option>
          </select>
          
          {filterType === 'status' && (
            <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
              <option value="">Select status...</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          )}
          
          {filterType === 'category' && (
            <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
              <option value="">Select category...</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          )}
          
          {filterType === 'packaging' && (
            <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
              <option value="">Select packaging...</option>
              <option value="bottle">Bottle</option>
              <option value="pack">Pack</option>
              <option value="box">Box</option>
              <option value="can">Can</option>
            </select>
          )}
          
          {filterType === 'price' && (
            <select value={filterValue} onChange={(e) => setFilterValue(e.target.value)}>
              <option value="">Select price range...</option>
              <option value="low">Low (0-1000 XAF)</option>
              <option value="medium">Medium (1001-3000 XAF)</option>
              <option value="high">High (3000+ XAF)</option>
            </select>
          )}
          
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="createdAt">Sort by Date</option>
            <option value="name">Sort by Name</option>
            <option value="price">Sort by Price</option>
            <option value="stock">Sort by Stock</option>
          </select>
          
          <button
            className="btn btn-outline"
            onClick={() => setSortDir(sortDir === 'ASC' ? 'DESC' : 'ASC')}
            title={sortDir === 'ASC' ? 'Switch to Descending' : 'Switch to Ascending'}
          >
            {sortDir === 'ASC' ? '↓ Desc' : '↑ Asc'}
          </button>
          
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
              title="Grid View"
            >
              <Grid size={18} />
            </button>
            <button
              className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
              title="List View"
            >
              <List size={18} />
            </button>
          </div>
          
          <button
            className="btn btn-primary"
            onClick={exportToExcel}
          >
            <Download size={18} /> Export Excel
          </button>
          
          <button
            className="btn btn-outline"
            onClick={() => {
              setSearchTerm('');
              setFilterType('all');
              setFilterValue('');
              setSortBy('createdAt');
              setSortDir('DESC');
            }}
          >
            <Filter size={18} /> Reset
          </button>
        </div>
      </div>

      {/* Products Grid/List */}
      {viewMode === 'grid' ? (
        <div className="products-grid">
          {filteredProducts.length === 0 ? (
            <div className="empty-state">
              <Package size={48} color="#cbd5e1" />
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <div
                key={product.id}
                className="product-card"
              >
                <div className="product-image">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="product-img"
                    />
                  ) : (
                    <div className="image-placeholder">
                      <ImageIcon size={60} color="#cbd5e1" />
                    </div>
                  )}
                  {product.isFeatured && (
                    <div className="featured-badge">
                      Featured
                    </div>
                  )}
                  {product.stock < 50 && (
                    <div className="stock-badge low">
                      Low Stock
                    </div>
                  )}
                  {product.stock === 0 && (
                    <div className="stock-badge out">
                      Out of Stock
                    </div>
                  )}
                </div>
                <div className="product-content">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-sku">SKU: {product.sku}</p>
                  
                  <div className="product-rating">
                    <Star size={16} color="#fbbf24" fill="#fbbf24" />
                    <span className="rating-value">{product.averageRating || 0}</span>
                    <span className="review-count">
                      ({product.totalReviews || 0} reviews)
                    </span>
                  </div>
                  
                  <div className="product-details">
                    <div className="product-price">
                      {formatCurrency(product.price)}
                    </div>
                    <div className={`product-stock ${product.stock < 50 ? 'low' : ''}`}>
                      Stock: {product.stock}
                    </div>
                  </div>
                  
                  <div className="product-meta">
                    <span className="meta-item">
                      <Package size={14} /> {product.packagingType || 'N/A'}
                    </span>
                    <span className="meta-item">
                      <Layers size={14} /> {product.volume}L
                    </span>
                    <span className={`status-badge ${product.status}`}>
                      {product.status}
                    </span>
                  </div>
                  
                  <div className="product-actions">
                    <button
                      className="btn-action view"
                      onClick={() => handleViewDetails(product)}
                      title="View Details"
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      className="btn-action edit"
                      onClick={() => handleEdit(product)}
                      title="Edit"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      className="btn-action stock"
                      onClick={() => {
                        setSelectedProduct(product);
                        setStockForm({ stockQuantity: product.stock, notes: '' });
                        setShowStockModal(true);
                      }}
                      title="Update Stock"
                    >
                      <Package size={16} />
                    </button>
                    <button
                      className="btn-action delete"
                      onClick={() => handleDelete(product.id)}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="products-table-container">
          <table className="products-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Volume</th>
                <th>Featured</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-cell">
                    <div className="empty-state">
                      <Package size={32} color="#cbd5e1" />
                      <p>No products found</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <strong>{product.sku}</strong>
                    </td>
                    <td>
                      <div className="product-cell">
                        {product.imageUrl && (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="product-thumb"
                          />
                        )}
                        <span>{product.name}</span>
                      </div>
                    </td>
                    <td>{product.categoryName || 'N/A'}</td>
                    <td>
                      <strong>{formatCurrency(product.price)}</strong>
                    </td>
                    <td>
                      <span className={`stock-cell ${product.stock < 50 ? 'low' : ''}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${product.status}`}>
                        {product.status}
                      </span>
                    </td>
                    <td>{product.volume}L</td>
                    <td>
                      {product.isFeatured ? (
                        <Star size={16} color="#fbbf24" fill="#fbbf24" />
                      ) : '-'}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="btn-icon"
                          onClick={() => handleViewDetails(product)}
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          onClick={() => handleEdit(product)}
                          title="Edit"
                        >
                          <Edit size={14} />
                        </button>
                        <button
                          className="btn-icon"
                          onClick={() => handleDelete(product.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* CREATE PRODUCT MODAL */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Product</h2>
              <button className="close-btn" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              {/* ... (same create modal content as before) ... */}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowCreateModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleCreateProduct}>
                <Check size={18} /> Create Product
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ANALYTICS MODAL */}
      {showAnalyticsModal && (
        <div className="modal-overlay" onClick={() => setShowAnalyticsModal(false)}>
          <div className="modal analytics-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><BarChart3 size={20} /> Product Analytics Dashboard</h2>
              <button className="close-btn" onClick={() => setShowAnalyticsModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="analytics-dashboard">
                <div className="analytics-row">
                  <div className="analytics-card-full">
                    <SimplePieChart
                      data={analytics.categoryDistribution}
                      title="Category Distribution"
                      colors={['#00A8E8', '#007EA7', '#003459', '#00171F', '#F59E0B', '#10B981']}
                    />
                  </div>
                  <div className="analytics-card-full">
                    <SimplePieChart
                      data={analytics.statusDistribution}
                      title="Status Distribution"
                      colors={['#10B981', '#F59E0B', '#EF4444']}
                    />
                  </div>
                </div>
                
                <div className="analytics-row">
                  <div className="analytics-card-full">
                    <SimpleLineChart
                      data={analytics.salesTrend}
                      title="Sales Trend (Last 12 Months)"
                      color="#00A8E8"
                    />
                  </div>
                </div>
                
                <div className="analytics-row">
                  <div className="analytics-card-full">
                    <SimpleBarChart
                      data={analytics.stockLevels}
                      title="Stock Levels (Top 8 Products)"
                      color="#007EA7"
                    />
                  </div>
                </div>
                
                <div className="analytics-row">
                  <div className="analytics-card-full">
                    <SimpleBarChart
                      data={analytics.priceDistribution}
                      title="Price Distribution"
                      color="#F59E0B"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowAnalyticsModal(false)}>
                Close
              </button>
              <button className="btn btn-secondary" onClick={exportToExcel}>
                <Download size={18} /> Export Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT MODAL */}
      {showImportModal && (
        <div className="modal-overlay" onClick={() => setShowImportModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2><Upload size={20} /> Import Products from Excel</h2>
              <button className="close-btn" onClick={() => setShowImportModal(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <div className="import-instructions">
                <h4>Instructions:</h4>
                <ol>
                  <li>Download the <a href="#" onClick={exportToExcel}>template</a> to see the required format</li>
                  <li>Fill in your product data</li>
                  <li>Upload the Excel file (.xlsx or .xls)</li>
                  <li>Required columns: Name, SKU, Price, Stock</li>
                </ol>
              </div>
              
              <div className="file-upload">
                <label className="upload-area">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={(e) => setImportFile(e.target.files[0])}
                    style={{ display: 'none' }}
                  />
                  <Upload size={48} color="#007EA7" />
                  <p>Click to upload Excel file</p>
                  {importFile && (
                    <div className="file-info">
                      <FileText size={16} />
                      <span>{importFile.name}</span>
                    </div>
                  )}
                </label>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowImportModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleImport} disabled={!importFile}>
                <Upload size={18} /> Import Products
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ... (other modals - same as before) ... */}

      <style jsx>{`
        .manager-products {
          padding: 2rem;
          background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%);
          min-height: 100vh;
          color: #00171F;
        }

        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          gap: 1rem;
        }

        .water-spinner {
          width: 60px;
          height: 60px;
          border: 4px solid transparent;
          border-top-color: #00A8E8;
          border-right-color: #007EA7;
          border-radius: 50%;
          animation: rotate 1s linear infinite;
        }

        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Header */
        .page-header {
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
          flex-wrap: wrap;
        }

        /* Buttons */
        .btn {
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

        .btn-primary {
          background: linear-gradient(135deg, #00A8E8 0%, #007EA7 100%);
          color: white;
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          color: #003459;
          border: 2px solid rgba(0, 168, 232, 0.2);
        }

        .btn-outline {
          background: transparent;
          border: 2px solid rgba(0, 168, 232, 0.3);
          color: #007EA7;
        }

        .btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0, 168, 232, 0.25);
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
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

        /* Analytics Section */
        .analytics-section {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 2rem;
          margin-bottom: 2.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .section-header h2 {
          font-size: 1.5rem;
          font-weight: 700;
          color: #003459;
        }

        .analytics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
        }

        .analytics-card {
          background: #fff;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        }

        .simple-pie-chart-container,
        .simple-line-chart-container,
        .simple-bar-chart-container {
          h4 {
            margin-bottom: 1rem;
            color: #003459;
            font-size: 1rem;
            font-weight: 600;
          }
        }

        .simple-pie-chart {
          display: flex;
          gap: 1.5rem;
          align-items: center;
        }

        .pie-legend {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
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

        .legend-label {
          flex: 1;
          font-size: 0.85rem;
          color: #64748b;
        }

        .legend-value {
          font-size: 0.85rem;
          font-weight: 600;
          color: #003459;
        }

        /* Filters */
        .filters-section {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          padding: 1.5rem;
          margin-bottom: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
        }

        .search-box {
          position: relative;
          margin-bottom: 1rem;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          color: #007EA7;
        }

        .search-box input {
          width: 100%;
          padding: 1rem 1rem 1rem 3rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 12px;
          background: rgba(232, 244, 248, 0.5);
          font-size: 1rem;
          color: #003459;
          transition: all 0.3s ease;
        }

        .search-box input:focus {
          outline: none;
          border-color: #00A8E8;
          background: #fff;
          box-shadow: 0 0 0 3px rgba(0, 168, 232, 0.1);
        }

        .filter-controls {
          display: flex;
          gap: 1rem;
          flex-wrap: wrap;
          align-items: center;
        }

        .filter-controls select {
          padding: 0.75rem 1rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 8px;
          background: rgba(232, 244, 248, 0.5);
          color: #003459;
          font-size: 0.9rem;
          min-width: 150px;
        }

        .filter-controls select:focus {
          outline: none;
          border-color: #00A8E8;
        }

        .view-toggle {
          display: flex;
          gap: 0.5rem;
          background: rgba(232, 244, 248, 0.5);
          padding: 0.5rem;
          border-radius: 8px;
        }

        .view-btn {
          padding: 0.5rem;
          border: none;
          background: transparent;
          border-radius: 6px;
          cursor: pointer;
          color: #007EA7;
          transition: all 0.3s ease;
        }

        .view-btn.active {
          background: #00A8E8;
          color: white;
        }

        .view-btn:hover {
          background: rgba(0, 168, 232, 0.1);
        }

        /* Products Grid */
        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .product-card {
          background: #fff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
          transition: all 0.3s ease;
          animation: fadeIn 0.6s ease;
        }

        .product-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 12px 32px rgba(0, 168, 232, 0.15);
        }

        .product-image {
          width: 100%;
          height: 200px;
          background: #f8fafc;
          position: relative;
          overflow: hidden;
        }

        .product-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }

        .product-card:hover .product-img {
          transform: scale(1.05);
        }

        .image-placeholder {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
        }

        .featured-badge {
          position: absolute;
          top: 10px;
          right: 10px;
          background: linear-gradient(135deg, #fbbf24, #f59e0b);
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
        }

        .stock-badge {
          position: absolute;
          top: 10px;
          left: 10px;
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .stock-badge.low {
          background: linear-gradient(135deg, #f97316, #ea580c);
        }

        .stock-badge.out {
          background: linear-gradient(135deg, #ef4444, #dc2626);
        }

        .product-content {
          padding: 1.25rem;
        }

        .product-name {
          font-size: 1.1rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #003459;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .product-sku {
          color: #64748b;
          font-size: 0.85rem;
          margin-bottom: 0.75rem;
        }

        .product-rating {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
        }

        .rating-value {
          font-weight: 600;
          color: #003459;
        }

        .review-count {
          color: #64748b;
          font-size: 0.85rem;
        }

        .product-details {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .product-price {
          font-size: 1.5rem;
          font-weight: 700;
          color: #00A8E8;
        }

        .product-stock {
          font-size: 0.9rem;
          color: #64748b;
        }

        .product-stock.low {
          color: #f97316;
          font-weight: 600;
        }

        .product-meta {
          display: flex;
          gap: 1rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.85rem;
          color: #64748b;
        }

        .status-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .status-badge.active {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .status-badge.inactive {
          background: rgba(107, 114, 128, 0.1);
          color: #6B7280;
        }

        .status-badge.out-of-stock {
          background: rgba(239, 68, 68, 0.1);
          color: #EF4444;
        }

        .product-actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-action {
          flex: 1;
          padding: 0.75rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-action.view {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        .btn-action.edit {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .btn-action.stock {
          background: rgba(245, 158, 11, 0.1);
          color: #F59E0B;
        }

        .btn-action.delete {
          background: rgba(239, 68, 68, 0.1);
          color: #EF4444;
        }

        .btn-action:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        }

        /* Products Table */
        .products-table-container {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
        }

        .products-table {
          width: 100%;
          border-collapse: collapse;
        }

        .products-table th {
          text-align: left;
          padding: 1rem 1.25rem;
          background: rgba(232, 244, 248, 0.8);
          color: #007EA7;
          font-weight: 700;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
          white-space: nowrap;
        }

        .products-table td {
          padding: 1rem 1.25rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.08);
          color: #003459;
          font-size: 0.9rem;
        }

        .products-table tbody tr {
          transition: all 0.3s ease;
        }

        .products-table tbody tr:hover {
          background: rgba(232, 244, 248, 0.5);
        }

        .product-cell {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .product-thumb {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          object-fit: cover;
        }

        .stock-cell {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-weight: 600;
        }

        .stock-cell.low {
          background: rgba(245, 158, 11, 0.1);
          color: #F59E0B;
        }

        .table-actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-icon {
          padding: 0.5rem;
          border: 1px solid rgba(0, 168, 232, 0.2);
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.95);
          cursor: pointer;
          color: #007EA7;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .btn-icon:hover {
          border-color: #00A8E8;
          color: #00A8E8;
          background: rgba(232, 244, 248, 0.95);
          transform: translateY(-1px);
        }

        .empty-cell {
          text-align: center;
          padding: 3rem !important;
        }

        .empty-cell .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1rem;
        }

        /* Empty State */
        .empty-state {
          grid-column: 1 / -1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem;
          text-align: center;
        }

        .empty-state h3 {
          margin: 1rem 0 0.5rem;
          color: #003459;
          font-size: 1.25rem;
        }

        .empty-state p {
          color: #64748b;
          font-size: 0.95rem;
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
          max-width: 800px;
          max-height: 90vh;
          overflow-y: auto;
          box-shadow: 0 20px 60px rgba(0, 168, 232, 0.3);
          animation: slideIn 0.3s ease;
        }

        .analytics-modal {
          max-width: 1200px;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
        }

        .modal-header h2 {
          display: flex;
          align-items: center;
          gap: 0.5rem;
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

        .modal-footer {
          padding: 1.5rem;
          border-top: 2px solid rgba(0, 168, 232, 0.15);
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
        }

        /* Import Modal Specific */
        .import-instructions {
          background: rgba(232, 244, 248, 0.5);
          border-radius: 12px;
          padding: 1.5rem;
          margin-bottom: 1.5rem;
        }

        .import-instructions h4 {
          margin-bottom: 1rem;
          color: #003459;
          font-size: 1.125rem;
        }

        .import-instructions ol {
          margin-left: 1.5rem;
          color: #007EA7;
        }

        .import-instructions li {
          margin-bottom: 0.5rem;
          line-height: 1.5;
        }

        .import-instructions a {
          color: #00A8E8;
          text-decoration: none;
          font-weight: 600;
        }

        .import-instructions a:hover {
          text-decoration: underline;
        }

        .file-upload {
          margin: 1.5rem 0;
        }

        .upload-area {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 3rem 2rem;
          border: 2px dashed rgba(0, 168, 232, 0.3);
          border-radius: 16px;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .upload-area:hover {
          border-color: #00A8E8;
          background: rgba(232, 244, 248, 0.5);
        }

        .upload-area p {
          margin-top: 1rem;
          color: #007EA7;
          font-weight: 500;
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 1rem;
          padding: 0.75rem 1rem;
          background: rgba(0, 168, 232, 0.1);
          border-radius: 8px;
          color: #007EA7;
          font-weight: 500;
        }

        /* Analytics Dashboard */
        .analytics-dashboard {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .analytics-row {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
          gap: 2rem;
        }

        .analytics-card-full {
          background: #fff;
          border-radius: 16px;
          padding: 1.5rem;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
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
          .analytics-row {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .manager-products {
            padding: 1rem;
          }

          .page-header {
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

          .btn {
            flex: 1;
            justify-content: center;
          }

          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .analytics-grid {
            grid-template-columns: 1fr;
          }

          .filter-controls {
            flex-direction: column;
            align-items: stretch;
          }

          .filter-controls select {
            width: 100%;
          }

          .simple-pie-chart {
            flex-direction: column;
          }

          .products-grid {
            grid-template-columns: 1fr;
          }

          .modal {
            margin: 1rem;
          }

          .analytics-modal {
            max-width: calc(100% - 2rem);
          }
        }

        @media (max-width: 480px) {
          .stats-grid {
            grid-template-columns: 1fr;
          }

          .product-actions {
            flex-wrap: wrap;
          }

          .btn-action {
            min-width: calc(50% - 0.25rem);
          }

          .products-table {
            display: block;
            overflow-x: auto;
          }

          .analytics-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

// Main Export with ManagerLayout
const ManagerProducts = () => {
  return (
    <ManagerLayout>
      <ManagerProductsContent />
    </ManagerLayout>
  );
};

export default ManagerProducts;