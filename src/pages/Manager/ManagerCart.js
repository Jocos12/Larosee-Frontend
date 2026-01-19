    import React, { useState, useEffect, useCallback } from 'react';
    import ManagerLayout from './ManagerLayout';
    import {
    Search, Filter, Eye, Edit, Trash2, Download, RefreshCw, ShoppingCart,
    Package, User, DollarSign, Plus, X, Check, AlertCircle, Image as ImageIcon,
    BarChart3, PieChart, TrendingUp, LineChart, ShoppingBag, Calendar, Activity,
    ArrowUpRight, ArrowDownRight, Users, FileSpreadsheet, ChevronDown, MoreVertical,
    FileText, Percent, Clock, Tag
    } from 'lucide-react';
    import {
    LineChart as RechartsLine,
    Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    PieChart as RechartsPie, Pie, Cell, BarChart, Bar, AreaChart, Area, ComposedChart,
    Scatter, ReferenceLine
    } from 'recharts';
    import * as XLSX from 'xlsx';

    // ============= API SERVICE =============
    const API_BASE_URL = 'http://localhost:8080/api';

    const getAuthToken = () => {
    return localStorage.getItem('token') || 
            localStorage.getItem('authToken') || 
            sessionStorage.getItem('token') ||
            sessionStorage.getItem('authToken');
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

        const response = await fetch(url, {
        ...options,
        headers
        });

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

        return response.json();
    },

    getAllCarts: async () => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart`);
    },

    getCart: async (userId) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`);
    },

    createCart: async (userId) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`, {
        method: 'POST'
        });
    },

    addToCart: async (userId, data) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items`, {
        method: 'POST',
        body: JSON.stringify(data)
        });
    },

    updateCartItem: async (userId, cartItemId, data) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items/${cartItemId}`, {
        method: 'PUT',
        body: JSON.stringify(data)
        });
    },

    removeFromCart: async (userId, cartItemId) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/items/${cartItemId}`, {
        method: 'DELETE'
        });
    },

    clearCart: async (userId) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}`, {
        method: 'DELETE'
        });
    },

    getCartSummary: async (userId) => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/cart/${userId}/summary`);
    },

    getAllUsers: async () => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/users`);
    },

    getAllProducts: async () => {
        return await apiService.fetchWithAuth(`${API_BASE_URL}/products`);
    },

    getCartAnalytics: async () => {
        try {
        const carts = await apiService.getAllCarts();
        const users = await apiService.getAllUsers();
        
        // Analyser les données réelles
        const today = new Date();
        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            return {
            date: date.toISOString().split('T')[0],
            cartsCreated: 0,
            totalValue: 0,
            avgItems: 0
            };
        }).reverse();

        // Analyse par statut
        const statusCounts = {
            ACTIVE: 0,
            PENDING: 0,
            COMPLETED: 0,
            ABANDONED: 0
        };

        // Analyse par valeur
        const valueRanges = {
            '0-5000': 0,
            '5001-20000': 0,
            '20001-50000': 0,
            '50001+': 0
        };

        let totalValue = 0;
        let totalItems = 0;
        let activeCarts = 0;

        carts.forEach(cart => {
            const cartDate = new Date(cart.createdAt || cart.updatedAt || Date.now());
            const dayIndex = last7Days.findIndex(d => 
            d.date === cartDate.toISOString().split('T')[0]
            );
            
            if (dayIndex !== -1) {
            last7Days[dayIndex].cartsCreated++;
            last7Days[dayIndex].totalValue += (cart.totalAmount || 0);
            last7Days[dayIndex].avgItems += (cart.totalItems || 0);
            }

            // Compter par statut
            const status = cart.status || 'ACTIVE';
            statusCounts[status] = (statusCounts[status] || 0) + 1;

            // Compter par plage de valeur
            const amount = cart.totalAmount || 0;
            if (amount <= 5000) valueRanges['0-5000']++;
            else if (amount <= 20000) valueRanges['5001-20000']++;
            else if (amount <= 50000) valueRanges['20001-50000']++;
            else valueRanges['50001+']++;

            totalValue += amount;
            totalItems += (cart.totalItems || 0);
            if (status === 'ACTIVE') activeCarts++;
        });

        // Calculer la moyenne des items
        last7Days.forEach(day => {
            if (day.cartsCreated > 0) {
            day.avgItems = Math.round(day.avgItems / day.cartsCreated);
            }
        });

        // Préparer les données pour les graphiques
        const cartStatusDistribution = Object.entries(statusCounts)
            .filter(([_, value]) => value > 0)
            .map(([name, value]) => ({
            name,
            value,
            color: getStatusColor(name)
            }));

        const cartValueDistribution = Object.entries(valueRanges)
            .filter(([_, value]) => value > 0)
            .map(([name, value]) => ({
            name,
            value,
            color: getValueRangeColor(name)
            }));

        // Analyse des utilisateurs avec paniers
        const usersWithCarts = users.filter(user => 
            carts.some(cart => cart.userId === user.id)
        );

        const userCartStats = usersWithCarts.map(user => {
            const userCarts = carts.filter(cart => cart.userId === user.id);
            const totalUserValue = userCarts.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);
            const avgUserValue = userCarts.length > 0 ? totalUserValue / userCarts.length : 0;
            
            return {
            userId: user.id,
            userName: `${user.firstName} ${user.lastName}`,
            cartCount: userCarts.length,
            totalValue: totalUserValue,
            avgValue: avgUserValue
            };
        }).sort((a, b) => b.totalValue - a.totalValue).slice(0, 10);

        return {
            summary: {
            totalCarts: carts.length,
            activeCarts,
            totalValue,
            totalItems,
            avgCartValue: carts.length > 0 ? totalValue / carts.length : 0,
            avgItemsPerCart: carts.length > 0 ? totalItems / carts.length : 0,
            usersWithCarts: usersWithCarts.length,
            cartsPerUser: usersWithCarts.length > 0 ? carts.length / usersWithCarts.length : 0
            },
            dailyActivity: last7Days,
            cartStatusDistribution,
            cartValueDistribution,
            topUsers: userCartStats,
            trends: {
            dailyGrowth: calculateDailyGrowth(last7Days.map(d => d.cartsCreated)),
            valueGrowth: calculateDailyGrowth(last7Days.map(d => d.totalValue)),
            avgItemsGrowth: calculateDailyGrowth(last7Days.map(d => d.avgItems))
            }
        };
        } catch (error) {
        console.error('Error generating analytics:', error);
        return null;
        }
    }
    };

    // ============= UTILITY FUNCTIONS =============
    const getStatusColor = (status) => {
    const colors = {
        'ACTIVE': '#00A8E8',
        'PENDING': '#F59E0B',
        'COMPLETED': '#10B981',
        'ABANDONED': '#EF4444'
    };
    return colors[status] || '#6B7280';
    };

    const getValueRangeColor = (range) => {
    const colors = {
        '0-5000': '#00A8E8',
        '5001-20000': '#007EA7',
        '20001-50000': '#003459',
        '50001+': '#00171F'
    };
    return colors[range] || '#F59E0B';
    };

    const calculateDailyGrowth = (values) => {
    if (values.length < 2) return 0;
    const lastValue = values[values.length - 1];
    const previousValue = values[values.length - 2];
    if (previousValue === 0) return lastValue > 0 ? 100 : 0;
    return ((lastValue - previousValue) / previousValue) * 100;
    };

    const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'XAF',
        minimumFractionDigits: 0
    }).format(amount || 0);
    };

    const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    };

    const formatShortDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
        month: 'short',
        day: 'numeric'
    });
    };

    // ============= STAT CARD COMPONENT =============
    const StatCard = ({ title, value, change, icon: Icon, color, loading, tooltip }) => (
    <div className="stat-card" style={{ '--card-color': color }}>
        <div className="stat-icon" style={{ backgroundColor: `${color}20` }}>
        <Icon size={24} color={color} />
        </div>
        <div className="stat-content">
        <h3>{loading ? '...' : value}</h3>
        <p>{title}</p>
        {change !== undefined && (
            <div className={`stat-change ${change >= 0 ? 'positive' : 'negative'}`}>
            {change >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            <span>{change >= 0 ? '+' : ''}{change.toFixed(1)}%</span>
            </div>
        )}
        </div>
        {tooltip && <div className="stat-tooltip">{tooltip}</div>}
    </div>
    );

    // ============= CHART COMPONENTS =============
    const DailyActivityChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
        <div className="chart-empty">
            <LineChart size={48} color="#94a3b8" />
            <p>Aucune donnée d'activité disponible</p>
        </div>
        );
    }

    return (
        <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f7fa" />
            <XAxis 
            dataKey="date" 
            tick={{ fill: '#007EA7' }}
            axisLine={{ stroke: '#00A8E8' }}
            />
            <YAxis 
            yAxisId="left"
            tick={{ fill: '#007EA7' }}
            axisLine={{ stroke: '#00A8E8' }}
            />
            <YAxis 
            yAxisId="right" 
            orientation="right"
            tick={{ fill: '#F59E0B' }}
            axisLine={{ stroke: '#F59E0B' }}
            />
            <Tooltip 
            contentStyle={{ 
                backgroundColor: 'rgba(0, 52, 89, 0.95)',
                borderColor: '#00A8E8',
                borderRadius: '8px'
            }}
            labelStyle={{ color: '#E8F4F8' }}
            />
            <Legend />
            <Area 
            yAxisId="left"
            type="monotone" 
            dataKey="cartsCreated" 
            name="Paniers créés"
            stroke="#00A8E8" 
            fill="url(#colorCarts)" 
            strokeWidth={2}
            />
            <Bar 
            yAxisId="right"
            dataKey="totalValue" 
            name="Valeur totale (XAF)"
            fill="#F59E0B"
            barSize={20}
            />
            <Line 
            yAxisId="left"
            type="monotone" 
            dataKey="avgItems" 
            name="Moyenne d'articles"
            stroke="#10B981" 
            strokeWidth={2}
            dot={{ r: 4 }}
            />
            <defs>
            <linearGradient id="colorCarts" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#00A8E8" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#00A8E8" stopOpacity={0.1}/>
            </linearGradient>
            </defs>
        </ComposedChart>
        </ResponsiveContainer>
    );
    };

    const StatusDistributionChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
        <div className="chart-empty">
            <PieChart size={48} color="#94a3b8" />
            <p>Aucune donnée de distribution disponible</p>
        </div>
        );
    }

    const RADIAN = Math.PI / 180;
    const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
        const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
        const x = cx + radius * Math.cos(-midAngle * RADIAN);
        const y = cy + radius * Math.sin(-midAngle * RADIAN);

        return (
        <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
            {`${(percent * 100).toFixed(0)}%`}
        </text>
        );
    };

    return (
        <ResponsiveContainer width="100%" height={300}>
        <RechartsPie>
            <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderCustomizedLabel}
            outerRadius={100}
            fill="#8884d8"
            dataKey="value"
            >
            {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
            </Pie>
            <Tooltip 
            formatter={(value) => [`${value} paniers`, 'Quantité']}
            contentStyle={{ 
                backgroundColor: 'rgba(0, 52, 89, 0.95)',
                borderColor: '#00A8E8',
                borderRadius: '8px'
            }}
            />
            <Legend />
        </RechartsPie>
        </ResponsiveContainer>
    );
    };

    const TopUsersChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
        <div className="chart-empty">
            <Users size={48} color="#94a3b8" />
            <p>Aucune donnée utilisateur disponible</p>
        </div>
        );
    }

    return (
        <div className="top-users-list">
        {data.map((user, index) => (
            <div key={user.userId} className="top-user-item">
            <div className="user-rank">{index + 1}</div>
            <div className="user-info">
                <div className="user-name">{user.userName}</div>
                <div className="user-stats">
                <span className="stat">
                    <ShoppingCart size={12} />
                    {user.cartCount} paniers
                </span>
                <span className="stat">
                    <DollarSign size={12} />
                    {formatCurrency(user.totalValue)}
                </span>
                </div>
            </div>
            <div className="user-avg">
                <div className="avg-label">Moyenne</div>
                <div className="avg-value">{formatCurrency(user.avgValue)}</div>
            </div>
            </div>
        ))}
        </div>
    );
    };

    // ============= MAIN COMPONENT =============
    const ManagerCart = () => {
    const [carts, setCarts] = useState([]);
    const [filteredCarts, setFilteredCarts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [analytics, setAnalytics] = useState(null);
    const [analyticsLoading, setAnalyticsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUserId, setSelectedUserId] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [dateRange, setDateRange] = useState('all');
    const [users, setUsers] = useState([]);
    
    // Modals
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showAddItemModal, setShowAddItemModal] = useState(false);
    const [showEditItemModal, setShowEditItemModal] = useState(false);
    const [showCreateCartModal, setShowCreateCartModal] = useState(false);
    
    const [selectedCart, setSelectedCart] = useState(null);
    const [selectedCartItem, setSelectedCartItem] = useState(null);
    const [products, setProducts] = useState([]);
    
    // Form states
    const [addItemForm, setAddItemForm] = useState({
        productId: '',
        quantity: 1
    });

    const [editItemForm, setEditItemForm] = useState({
        quantity: 1
    });

    const [createCartForm, setCreateCartForm] = useState({
        userId: ''
    });

    // Validation states
    const [validationErrors, setValidationErrors] = useState({
        addItem: {},
        editItem: {},
        createCart: {}
    });

    // Fetch all data
    const fetchAllData = useCallback(async () => {
        try {
        setLoading(true);
        setAnalyticsLoading(true);
        
        console.log('🔄 Chargement des données...');
        
        // Fetch all data in parallel
        const [cartsData, usersData, analyticsData] = await Promise.allSettled([
            apiService.getAllCarts(),
            apiService.getAllUsers(),
            apiService.getCartAnalytics()
        ]);

        // Process carts
        if (cartsData.status === 'fulfilled') {
            const cartsArray = Array.isArray(cartsData.value) ? cartsData.value : [];
            
            // Enrich cart data with user information
            const usersArray = usersData.status === 'fulfilled' ? 
            (Array.isArray(usersData.value) ? usersData.value : []) : [];
            
            const cartsWithUserInfo = cartsArray.map(cart => {
            const user = usersArray.find(u => u.id === cart.userId);
            return {
                ...cart,
                userName: user ? `${user.firstName} ${user.lastName}` : 'Utilisateur inconnu',
                userEmail: user?.email || ''
            };
            });
            
            setCarts(cartsWithUserInfo);
            setFilteredCarts(cartsWithUserInfo);
            console.log('✅ Paniers chargés:', cartsWithUserInfo.length);
        }

        // Process users
        if (usersData.status === 'fulfilled') {
            const usersArray = Array.isArray(usersData.value) ? usersData.value : [];
            setUsers(usersArray);
            console.log('✅ Utilisateurs chargés:', usersArray.length);
        }

        // Process analytics
        if (analyticsData.status === 'fulfilled') {
            setAnalytics(analyticsData.value);
            console.log('✅ Analytics chargés:', analyticsData.value ? 'oui' : 'non');
        }

        } catch (error) {
        console.error('❌ Erreur lors du chargement:', error);
        if (error.message.includes('Authentication')) {
            alert('Session expirée. Veuillez vous reconnecter.');
        }
        } finally {
        setLoading(false);
        setAnalyticsLoading(false);
        }
    }, []);

    // Fetch products
    const fetchProducts = async () => {
        try {
        const response = await apiService.getAllProducts();
        setProducts(Array.isArray(response) ? response : []);
        } catch (error) {
        console.error('Erreur lors du chargement des produits:', error);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    // Filter carts
    const filterCarts = useCallback(() => {
        let filtered = [...carts];

        // Search filter
        if (searchTerm) {
        filtered = filtered.filter(cart =>
            cart.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cart.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            cart.id?.toString().includes(searchTerm)
        );
        }

        // User filter
        if (selectedUserId) {
        filtered = filtered.filter(cart => cart.userId?.toString() === selectedUserId);
        }

        // Status filter
        if (selectedStatus) {
        filtered = filtered.filter(cart => cart.status === selectedStatus);
        }

        // Date range filter
        if (dateRange !== 'all') {
        const now = new Date();
        const cutoffDate = new Date();
        
        switch (dateRange) {
            case 'today':
            cutoffDate.setHours(0, 0, 0, 0);
            break;
            case 'week':
            cutoffDate.setDate(now.getDate() - 7);
            break;
            case 'month':
            cutoffDate.setMonth(now.getMonth() - 1);
            break;
        }
        
        filtered = filtered.filter(cart => {
            const cartDate = new Date(cart.updatedAt || cart.createdAt);
            return cartDate >= cutoffDate;
        });
        }

        setFilteredCarts(filtered);
    }, [carts, searchTerm, selectedUserId, selectedStatus, dateRange]);

    useEffect(() => {
        filterCarts();
    }, [filterCarts]);

    // Validation functions
    const validateAddItemForm = () => {
        const errors = {};
        
        if (!addItemForm.productId) {
        errors.productId = 'Veuillez sélectionner un produit';
        }
        
        if (!addItemForm.quantity || addItemForm.quantity < 1) {
        errors.quantity = 'La quantité doit être au moins 1';
        }
        
        setValidationErrors(prev => ({ ...prev, addItem: errors }));
        return Object.keys(errors).length === 0;
    };

    const validateCreateCartForm = () => {
        const errors = {};
        
        if (!createCartForm.userId) {
        errors.userId = 'Veuillez sélectionner un utilisateur';
        }
        
        setValidationErrors(prev => ({ ...prev, createCart: errors }));
        return Object.keys(errors).length === 0;
    };

    // Handler functions
    const handleOpenCreateCartModal = () => {
        setCreateCartForm({ userId: '' });
        setValidationErrors(prev => ({ ...prev, createCart: {} }));
        setShowCreateCartModal(true);
    };

    const handleCreateCart = async () => {
        if (!validateCreateCartForm()) return;
        
        try {
        const response = await apiService.createCart(parseInt(createCartForm.userId));
        if (response) {
            alert('Panier créé avec succès !');
            setShowCreateCartModal(false);
            fetchAllData();
        }
        } catch (error) {
        console.error('Erreur lors de la création du panier:', error);
        alert('Échec de la création du panier: ' + error.message);
        }
    };

    const handleViewDetails = async (cart) => {
        try {
        const response = await apiService.getCart(cart.userId);
        setSelectedCart(response);
        setShowDetailsModal(true);
        } catch (error) {
        console.error('Erreur lors du chargement des détails:', error);
        alert('Échec du chargement des détails: ' + error.message);
        }
    };

    const handleOpenAddItemModal = async (cart) => {
        setSelectedCart(cart);
        setAddItemForm({ productId: '', quantity: 1 });
        setValidationErrors(prev => ({ ...prev, addItem: {} }));
        setShowAddItemModal(true);
        await fetchProducts();
    };

    const handleAddToCart = async () => {
        if (!validateAddItemForm()) return;
        
        try {
        const response = await apiService.addToCart(selectedCart.userId, addItemForm);
        if (response) {
            alert('Article ajouté au panier avec succès !');
            setShowAddItemModal(false);
            fetchAllData();
        }
        } catch (error) {
        console.error('Erreur lors de l\'ajout au panier:', error);
        alert('Échec de l\'ajout au panier: ' + error.message);
        }
    };

    const handleOpenEditItemModal = (cart, item) => {
        setSelectedCart(cart);
        setSelectedCartItem(item);
        setEditItemForm({ quantity: item.quantity });
        setValidationErrors(prev => ({ ...prev, editItem: {} }));
        setShowEditItemModal(true);
    };

    const handleUpdateCartItem = async () => {
        if (!editItemForm.quantity || editItemForm.quantity < 1) {
        alert('La quantité doit être au moins 1');
        return;
        }
        
        try {
        const response = await apiService.updateCartItem(
            selectedCart.userId,
            selectedCartItem.id,
            editItemForm
        );
        
        if (response) {
            alert('Quantité mise à jour avec succès !');
            setShowEditItemModal(false);
            fetchAllData();
        }
        } catch (error) {
        console.error('Erreur lors de la mise à jour:', error);
        alert('Échec de la mise à jour: ' + error.message);
        }
    };

    const handleRemoveFromCart = async (cart, itemId) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet article du panier ?')) {
        try {
            const response = await apiService.removeFromCart(cart.userId, itemId);
            if (response) {
            alert('Article supprimé avec succès !');
            fetchAllData();
            }
        } catch (error) {
            console.error('Erreur lors de la suppression:', error);
            alert('Échec de la suppression: ' + error.message);
        }
        }
    };

    const handleClearCart = async (cart) => {
        if (window.confirm('Êtes-vous sûr de vouloir vider ce panier ? Cette action est irréversible.')) {
        try {
            const response = await apiService.clearCart(cart.userId);
            if (response) {
            alert('Panier vidé avec succès !');
            fetchAllData();
            }
        } catch (error) {
            console.error('Erreur lors du vidage du panier:', error);
            alert('Échec du vidage du panier: ' + error.message);
        }
        }
    };

    // Export to Excel
    const handleExportExcel = () => {
        try {
        // Prepare data for export
        const exportData = filteredCarts.map(cart => ({
            'ID Panier': cart.id,
            'Utilisateur': cart.userName,
            'Email': cart.userEmail,
            'Statut': cart.status || 'ACTIVE',
            'Articles totaux': cart.totalItems || 0,
            'Montant total': cart.totalAmount || 0,
            'Créé le': formatDate(cart.createdAt),
            'Mis à jour le': formatDate(cart.updatedAt)
        }));

        // Create worksheet
        const ws = XLSX.utils.json_to_sheet(exportData);
        
        // Create workbook
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Paniers");
        
        // Add analytics sheet if available
        if (analytics && analytics.summary) {
            const analyticsData = [
            ['Statistique', 'Valeur'],
            ['Total Paniers', analytics.summary.totalCarts],
            ['Paniers Actifs', analytics.summary.activeCarts],
            ['Valeur Totale', analytics.summary.totalValue],
            ['Articles Totaux', analytics.summary.totalItems],
            ['Valeur Moyenne Panier', analytics.summary.avgCartValue],
            ['Articles Moyens Panier', analytics.summary.avgItemsPerCart],
            ['Utilisateurs avec Panier', analytics.summary.usersWithCarts],
            ['Paniers par Utilisateur', analytics.summary.cartsPerUser]
            ];
            const analyticsWs = XLSX.utils.aoa_to_sheet(analyticsData);
            XLSX.utils.book_append_sheet(wb, analyticsWs, "Analytics");
        }

        // Generate file
        const fileName = `paniers_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);
        
        alert(`Fichier Excel "${fileName}" généré avec succès !`);
        } catch (error) {
        console.error('Erreur lors de l\'export Excel:', error);
        alert('Erreur lors de l\'export Excel: ' + error.message);
        }
    };

    // Calculate statistics
    const calculateStats = () => {
        const totalCarts = filteredCarts.length;
        const totalItems = filteredCarts.reduce((sum, cart) => sum + (cart.totalItems || 0), 0);
        const totalValue = filteredCarts.reduce((sum, cart) => sum + (cart.totalAmount || 0), 0);
        const avgCartValue = totalCarts > 0 ? totalValue / totalCarts : 0;
        const activeCarts = filteredCarts.filter(cart => cart.status === 'ACTIVE').length;
        
        return { totalCarts, totalItems, totalValue, avgCartValue, activeCarts };
    };

    // Available users for new cart
    const availableUsers = users.filter(user => 
        !carts.some(cart => cart.userId?.toString() === user.id?.toString())
    );

    if (loading) {
        return (
        <div className="loading-screen">
            <div className="water-spinner"></div>
            <p>Chargement des données...</p>
        </div>
        );
    }

    const stats = calculateStats();

    return (
        <div className="manager-cart">
        {/* Header */}
        <div className="dashboard-header">
            <div className="header-left">
            <h1>Gestion des Paniers 🛒</h1>
            <p>Surveillez et gérez tous les paniers d'achat</p>
            </div>
            <div className="header-actions">
            <button
                onClick={handleOpenCreateCartModal}
                className="action-btn export-btn"
            >
                <Plus size={16} />
                Nouveau Panier
            </button>
            <button
                onClick={handleExportExcel}
                className="action-btn refresh-btn"
            >
                <FileSpreadsheet size={16} />
                Exporter Excel
            </button>
            <button
                onClick={fetchAllData}
                className="action-btn refresh-btn"
            >
                <RefreshCw size={16} />
                Actualiser
            </button>
            </div>
        </div>

        {/* Analytics Stats */}
        <div className="stats-grid">
            <StatCard
            title="Paniers Totaux"
            value={stats.totalCarts}
            change={analytics?.trends?.dailyGrowth}
            icon={ShoppingCart}
            color="#00A8E8"
            loading={loading}
            tooltip="Nombre total de paniers"
            />
            
            <StatCard
            title="Paniers Actifs"
            value={stats.activeCarts}
            icon={Activity}
            color="#10B981"
            loading={loading}
            tooltip="Paniers en cours d'utilisation"
            />
            
            <StatCard
            title="Valeur Totale"
            value={formatCurrency(stats.totalValue)}
            change={analytics?.trends?.valueGrowth}
            icon={DollarSign}
            color="#007EA7"
            loading={loading}
            tooltip="Valeur totale des paniers"
            />
            
            <StatCard
            title="Articles Totaux"
            value={stats.totalItems}
            change={analytics?.trends?.avgItemsGrowth}
            icon={Package}
            color="#F59E0B"
            loading={loading}
            tooltip="Nombre total d'articles"
            />
            
            <StatCard
            title="Valeur Moyenne"
            value={formatCurrency(stats.avgCartValue)}
            icon={TrendingUp}
            color="#003459"
            loading={loading}
            tooltip="Valeur moyenne par panier"
            />
            
            <StatCard
            title="Utilisateurs"
            value={analytics?.summary?.usersWithCarts || 0}
            icon={Users}
            color="#9c27b0"
            loading={analyticsLoading}
            tooltip="Utilisateurs avec panier"
            />
        </div>

        {/* Charts Section */}
        <div className="charts-section">
            <div className="chart-row">
            <div className="chart-container">
                <div className="chart-header">
                <h3>
                    <LineChart size={20} />
                    Activité Quotidienne (7 derniers jours)
                </h3>
                </div>
                <div className="chart-content">
                {analyticsLoading ? (
                    <div className="loading-chart">Chargement du graphique...</div>
                ) : (
                    <DailyActivityChart data={analytics?.dailyActivity || []} />
                )}
                </div>
            </div>
            
            <div className="chart-container">
                <div className="chart-header">
                <h3>
                    <PieChart size={20} />
                    Distribution par Statut
                </h3>
                </div>
                <div className="chart-content">
                {analyticsLoading ? (
                    <div className="loading-chart">Chargement du graphique...</div>
                ) : (
                    <StatusDistributionChart data={analytics?.cartStatusDistribution || []} />
                )}
                </div>
            </div>
            </div>
            
            <div className="chart-row">
            <div className="chart-container full-width">
                <div className="chart-header">
                <h3>
                    <BarChart3 size={20} />
                    Top 10 Utilisateurs par Valeur
                </h3>
                </div>
                <div className="chart-content">
                {analyticsLoading ? (
                    <div className="loading-chart">Chargement des données...</div>
                ) : (
                    <TopUsersChart data={analytics?.topUsers || []} />
                )}
                </div>
            </div>
            </div>
        </div>

        {/* Filters */}
        <div className="filters-section">
            <div className="search-container">
            <Search size={20} />
            <input
                type="text"
                placeholder="Rechercher par utilisateur, email, ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            </div>
            
            <div className="filter-group">
            <select 
                value={selectedUserId} 
                onChange={(e) => setSelectedUserId(e.target.value)}
            >
                <option value="">Tous les utilisateurs</option>
                {users.map(user => (
                <option key={user.id} value={user.id}>
                    {user.firstName} {user.lastName}
                </option>
                ))}
            </select>
            
            <select 
                value={selectedStatus} 
                onChange={(e) => setSelectedStatus(e.target.value)}
            >
                <option value="">Tous les statuts</option>
                <option value="ACTIVE">Actif</option>
                <option value="PENDING">En attente</option>
                <option value="COMPLETED">Complété</option>
                <option value="ABANDONED">Abandonné</option>
            </select>
            
            <select 
                value={dateRange} 
                onChange={(e) => setDateRange(e.target.value)}
            >
                <option value="all">Toutes les dates</option>
                <option value="today">Aujourd'hui</option>
                <option value="week">7 derniers jours</option>
                <option value="month">30 derniers jours</option>
            </select>
            
            <button 
                onClick={() => {
                setSearchTerm('');
                setSelectedUserId('');
                setSelectedStatus('');
                setDateRange('all');
                }}
                className="btn btn-outline"
            >
                <Filter size={18} /> Réinitialiser
            </button>
            </div>
        </div>

        {/* Carts Table */}
        <div className="data-card">
            <div className="card-header">
            <h3>Liste des Paniers ({filteredCarts.length})</h3>
            <div className="table-summary">
                <span className="summary-item">
                <DollarSign size={14} />
                Total: {formatCurrency(stats.totalValue)}
                </span>
                <span className="summary-item">
                <Package size={14} />
                Articles: {stats.totalItems}
                </span>
            </div>
            </div>
            
            <div className="table-container">
            {filteredCarts.length === 0 ? (
                <div className="empty-state">
                <ShoppingCart size={48} />
                <h3>Aucun panier trouvé</h3>
                <p>Les paniers correspondant à vos critères apparaîtront ici</p>
                </div>
            ) : (
                <table className="data-table">
                <thead>
                    <tr>
                    <th>ID Panier</th>
                    <th>Utilisateur</th>
                    <th>Statut</th>
                    <th>Articles</th>
                    <th>Montant Total</th>
                    <th>Créé le</th>
                    <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredCarts.map((cart) => (
                    <tr key={cart.id}>
                        <td>
                        <strong className="id-badge">#{cart.id}</strong>
                        </td>
                        <td>
                        <div className="user-info">
                            <div className="user-avatar-small">
                            {cart.userName?.[0] || 'U'}
                            </div>
                            <div>
                            <div className="user-name">{cart.userName}</div>
                            <div className="user-email">{cart.userEmail}</div>
                            </div>
                        </div>
                        </td>
                        <td>
                        <span className={`status-badge ${cart.status?.toLowerCase() || 'active'}`}>
                            {cart.status || 'ACTIVE'}
                        </span>
                        </td>
                        <td>
                        <span className="items-count">
                            {cart.totalItems || 0} articles
                        </span>
                        </td>
                        <td>
                        <strong className="amount">{formatCurrency(cart.totalAmount)}</strong>
                        </td>
                        <td className="date">{formatShortDate(cart.createdAt)}</td>
                        <td>
                        <div className="action-buttons">
                            <button
                            onClick={() => handleViewDetails(cart)}
                            className="action-btn view-btn"
                            title="Voir détails"
                            >
                            <Eye size={16} />
                            </button>
                            <button
                            onClick={() => handleOpenAddItemModal(cart)}
                            className="action-btn edit-btn"
                            title="Ajouter article"
                            >
                            <Plus size={16} />
                            </button>
                            <button
                            onClick={() => handleClearCart(cart)}
                            className="action-btn danger-btn"
                            title="Vider panier"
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

        {/* CREATE CART MODAL */}
        {showCreateCartModal && (
            <div className="modal-overlay" onClick={() => setShowCreateCartModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <h2>Créer un Nouveau Panier</h2>
                <button onClick={() => setShowCreateCartModal(false)} className="close-btn">
                    <X size={20} />
                </button>
                </div>
                <div className="modal-body">
                <div className="form-group">
                    <label>Sélectionner l'Utilisateur *</label>
                    <select 
                    value={createCartForm.userId} 
                    onChange={(e) => setCreateCartForm({...createCartForm, userId: e.target.value})}
                    className={validationErrors.createCart.userId ? 'error' : ''}
                    required
                    >
                    <option value="">-- Sélectionner un utilisateur --</option>
                    {availableUsers.map(user => (
                        <option key={user.id} value={user.id}>
                        {user.firstName} {user.lastName} ({user.email})
                        </option>
                    ))}
                    </select>
                    {validationErrors.createCart.userId && (
                    <div className="error-message">{validationErrors.createCart.userId}</div>
                    )}
                </div>
                </div>
                <div className="modal-footer">
                <button 
                    onClick={() => setShowCreateCartModal(false)}
                    className="btn btn-outline"
                >
                    Annuler
                </button>
                <button 
                    onClick={handleCreateCart}
                    className="btn btn-success"
                    disabled={availableUsers.length === 0}
                >
                    <Check size={18} /> Créer Panier
                </button>
                </div>
            </div>
            </div>
        )}

        {/* CART DETAILS MODAL */}
        {showDetailsModal && selectedCart && (
            <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
            <div className="modal large" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <h2>Détails du Panier - #{selectedCart.id}</h2>
                <button onClick={() => setShowDetailsModal(false)} className="close-btn">
                    <X size={20} />
                </button>
                </div>
                <div className="modal-body">
                <div className="cart-summary">
                    <div className="summary-header">
                    <h3>{selectedCart.userName}</h3>
                    <div className="total-amount">{formatCurrency(selectedCart.totalAmount)}</div>
                    </div>
                    <div className="summary-details">
                    <div className="detail">
                        <span className="label">Email:</span>
                        <span className="value">{selectedCart.userEmail}</span>
                    </div>
                    <div className="detail">
                        <span className="label">Statut:</span>
                        <span className="value">
                        <span className={`status-badge ${selectedCart.status?.toLowerCase() || 'active'}`}>
                            {selectedCart.status || 'ACTIVE'}
                        </span>
                        </span>
                    </div>
                    <div className="detail">
                        <span className="label">Articles totaux:</span>
                        <span className="value">{selectedCart.totalItems || 0}</span>
                    </div>
                    </div>
                </div>

                <div className="cart-items">
                    <h3>
                    <Package size={20} />
                    Articles dans le Panier
                    </h3>
                    
                    {!selectedCart.cartItems || selectedCart.cartItems.length === 0 ? (
                    <div className="empty-state">
                        <ShoppingCart size={48} />
                        <p>Le panier est vide</p>
                    </div>
                    ) : (
                    <div className="items-list">
                        {selectedCart.cartItems.map((item) => (
                        <div key={item.id} className="item-card">
                            <div className="item-info">
                            {item.productImageUrl ? (
                                <img 
                                src={item.productImageUrl} 
                                alt={item.productName}
                                className="item-image"
                                onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextElementSibling.style.display = 'flex';
                                }}
                                />
                            ) : null}
                            <div className="item-placeholder">
                                <Package size={24} />
                            </div>
                            <div className="item-details">
                                <div className="item-name">{item.productName}</div>
                                <div className="item-sku">{item.productSku || 'N/A'}</div>
                            </div>
                            </div>
                            <div className="item-quantity">
                            <span className="quantity">{item.quantity}</span>
                            <span className="unit">unité(s)</span>
                            </div>
                            <div className="item-price">
                            <div className="unit-price">{formatCurrency(item.unitPrice)}</div>
                            <div className="total-price">{formatCurrency(item.totalPrice)}</div>
                            </div>
                            <div className="item-actions">
                            <button 
                                onClick={() => handleOpenEditItemModal(selectedCart, item)}
                                className="btn-icon"
                                title="Modifier quantité"
                            >
                                <Edit size={16} />
                            </button>
                            <button 
                                onClick={() => handleRemoveFromCart(selectedCart, item.id)}
                                className="btn-icon danger"
                                title="Supprimer"
                            >
                                <Trash2 size={16} />
                            </button>
                            </div>
                        </div>
                        ))}
                    </div>
                    )}
                </div>
                </div>
                <div className="modal-footer">
                <button 
                    onClick={() => setShowDetailsModal(false)}
                    className="btn btn-outline"
                >
                    Fermer
                </button>
                <button 
                    onClick={() => {
                    setShowDetailsModal(false);
                    handleOpenAddItemModal(selectedCart);
                    }}
                    className="btn btn-primary"
                >
                    <Plus size={18} /> Ajouter Article
                </button>
                <button 
                    onClick={() => handleClearCart(selectedCart)}
                    className="btn btn-danger"
                >
                    <Trash2 size={18} /> Vider Panier
                </button>
                </div>
            </div>
            </div>
        )}

        {/* ADD ITEM MODAL */}
        {showAddItemModal && selectedCart && (
            <div className="modal-overlay" onClick={() => setShowAddItemModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <h2>Ajouter un Article</h2>
                <button onClick={() => setShowAddItemModal(false)} className="close-btn">
                    <X size={20} />
                </button>
                </div>
                <div className="modal-body">
                <div className="alert info">
                    <AlertCircle size={20} />
                    <div>
                    <strong>Panier de:</strong> {selectedCart.userName}
                    </div>
                </div>

                <div className="form-group">
                    <label>Sélectionner Produit *</label>
                    <select 
                    value={addItemForm.productId} 
                    onChange={(e) => setAddItemForm({...addItemForm, productId: e.target.value})}
                    className={validationErrors.addItem.productId ? 'error' : ''}
                    required
                    >
                    <option value="">-- Sélectionner un produit --</option>
                    {products.map(product => (
                        <option key={product.id} value={product.id}>
                        {product.name} - {formatCurrency(product.price)}
                        </option>
                    ))}
                    </select>
                    {validationErrors.addItem.productId && (
                    <div className="error-message">{validationErrors.addItem.productId}</div>
                    )}
                </div>

                <div className="form-group">
                    <label>Quantité *</label>
                    <input
                    type="number"
                    min="1"
                    max="999"
                    value={addItemForm.quantity}
                    onChange={(e) => setAddItemForm({...addItemForm, quantity: parseInt(e.target.value) || 1})}
                    className={validationErrors.addItem.quantity ? 'error' : ''}
                    required
                    />
                    {validationErrors.addItem.quantity && (
                    <div className="error-message">{validationErrors.addItem.quantity}</div>
                    )}
                </div>
                </div>
                <div className="modal-footer">
                <button 
                    onClick={() => setShowAddItemModal(false)}
                    className="btn btn-outline"
                >
                    Annuler
                </button>
                <button 
                    onClick={handleAddToCart}
                    className="btn btn-success"
                >
                    <Check size={18} /> Ajouter
                </button>
                </div>
            </div>
            </div>
        )}

        {/* EDIT ITEM MODAL */}
        {showEditItemModal && selectedCartItem && (
            <div className="modal-overlay" onClick={() => setShowEditItemModal(false)}>
            <div className="modal small" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                <h2>Modifier la Quantité</h2>
                <button onClick={() => setShowEditItemModal(false)} className="close-btn">
                    <X size={20} />
                </button>
                </div>
                <div className="modal-body">
                <div className="form-group">
                    <label>Quantité</label>
                    <input
                    type="number"
                    min="1"
                    max="999"
                    value={editItemForm.quantity}
                    onChange={(e) => setEditItemForm({...editItemForm, quantity: parseInt(e.target.value) || 1})}
                    required
                    />
                </div>
                </div>
                <div className="modal-footer">
                <button 
                    onClick={() => setShowEditItemModal(false)}
                    className="btn btn-outline"
                >
                    Annuler
                </button>
                <button 
                    onClick={handleUpdateCartItem}
                    className="btn btn-success"
                >
                    <Check size={18} /> Mettre à jour
                </button>
                </div>
            </div>
            </div>
        )}

        {/* Styles */}
        <style jsx>{`
            .manager-cart {
            padding: 2rem;
            background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%);
            min-height: 100vh;
            color: #00171F;
            }

            /* Header */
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
            position: relative;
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
            margin-bottom: 2.5rem;
            }

            .chart-row {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
            gap: 2rem;
            margin-bottom: 2rem;
            }

            .chart-container {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(12px);
            border-radius: 16px;
            padding: 1.5rem;
            box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
            }

            .chart-container.full-width {
            grid-column: 1 / -1;
            }

            .chart-header {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            margin-bottom: 1.5rem;
            }

            .chart-header h3 {
            color: #003459;
            font-size: 1.125rem;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            }

            .chart-content {
            height: 300px;
            }

            .loading-chart {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: #007EA7;
            }

            .chart-empty {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            color: #94a3b8;
            }

            /* Top Users List */
            .top-users-list {
            display: flex;
            flex-direction: column;
            gap: 0.75rem;
            max-height: 300px;
            overflow-y: auto;
            }

            .top-user-item {
            display: flex;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: rgba(232, 244, 248, 0.5);
            border-radius: 12px;
            transition: all 0.3s ease;
            }

            .top-user-item:hover {
            background: rgba(232, 244, 248, 0.8);
            }

            .user-rank {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background: linear-gradient(135deg, #00A8E8, #007EA7);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            font-size: 0.9rem;
            }

            .user-info {
            flex: 1;
            }

            .user-name {
            font-weight: 600;
            color: #003459;
            margin-bottom: 0.25rem;
            }

            .user-stats {
            display: flex;
            gap: 1rem;
            font-size: 0.85rem;
            color: #007EA7;
            }

            .stat {
            display: flex;
            align-items: center;
            gap: 0.25rem;
            }

            .user-avg {
            text-align: right;
            }

            .avg-label {
            font-size: 0.8rem;
            color: #94a3b8;
            margin-bottom: 0.25rem;
            }

            .avg-value {
            font-weight: 700;
            color: #003459;
            }

            /* Filters */
            .filters-section {
            margin-bottom: 2rem;
            }

            .search-container {
            position: relative;
            width: 100%;
            max-width: 500px;
            margin-bottom: 1rem;
            }

            .search-container svg {
            position: absolute;
            left: 1rem;
            top: 50%;
            transform: translateY(-50%);
            color: #007EA7;
            }

            .search-container input {
            width: 100%;
            padding: 0.875rem 1rem 0.875rem 3rem;
            border: 2px solid rgba(0, 168, 232, 0.2);
            border-radius: 12px;
            background: rgba(232, 244, 248, 0.5);
            font-size: 0.95rem;
            color: #003459;
            transition: all 0.3s ease;
            }

            .search-container input:focus {
            outline: none;
            border-color: #00A8E8;
            background: #fff;
            box-shadow: 0 4px 16px rgba(0, 168, 232, 0.15);
            }

            .filter-group {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            }

            .filter-group select {
            padding: 0.75rem 1rem;
            border: 2px solid rgba(0, 168, 232, 0.2);
            border-radius: 12px;
            background: rgba(232, 244, 248, 0.5);
            color: #003459;
            font-size: 0.95rem;
            cursor: pointer;
            transition: all 0.3s ease;
            }

            .filter-group select:focus {
            outline: none;
            border-color: #00A8E8;
            background: #fff;
            }

            /* Data Card */
            .data-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(12px);
            border-radius: 16px;
            padding: 1.5rem;
            box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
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

            .table-summary {
            display: flex;
            gap: 1.5rem;
            }

            .summary-item {
            display: flex;
            align-items: center;
            gap: 0.5rem;
            font-size: 0.9rem;
            color: #007EA7;
            font-weight: 500;
            }

            /* Table */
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
            font-size: 0.85rem;
            font-weight: 600;
            }

            .user-info {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            }

            .user-avatar-small {
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: linear-gradient(135deg, #00A8E8, #007EA7);
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 600;
            font-size: 0.85rem;
            flex-shrink: 0;
            }

            .user-name {
            font-weight: 600;
            color: #003459;
            }

            .user-email {
            font-size: 0.8rem;
            color: #007EA7;
            }

            .status-badge {
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            }

            .status-badge.active {
            background: rgba(16, 185, 129, 0.1);
            color: #10B981;
            }

            .status-badge.pending {
            background: rgba(245, 158, 11, 0.1);
            color: #F59E0B;
            }

            .status-badge.completed {
            background: rgba(16, 185, 129, 0.1);
            color: #10B981;
            }

            .status-badge.abandoned {
            background: rgba(239, 68, 68, 0.1);
            color: #EF4444;
            }

            .items-count {
            font-weight: 500;
            color: #007EA7;
            }

            .amount {
            color: #003459;
            font-weight: 700;
            }

            .date {
            color: #007EA7;
            font-size: 0.85rem;
            }

            .action-buttons {
            display: flex;
            gap: 0.5rem;
            }

            .view-btn, .edit-btn, .danger-btn {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: none;
            cursor: pointer;
            transition: all 0.3s ease;
            }

            .view-btn {
            background: rgba(0, 168, 232, 0.1);
            color: #00A8E8;
            }

            .edit-btn {
            background: rgba(16, 185, 129, 0.1);
            color: #10B981;
            }

            .danger-btn {
            background: rgba(239, 68, 68, 0.1);
            color: #EF4444;
            }

            .view-btn:hover, .edit-btn:hover, .danger-btn:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            }

            /* Empty State */
            .empty-state {
            text-align: center;
            padding: 3rem;
            color: #007EA7;
            }

            .empty-state svg {
            margin-bottom: 1rem;
            opacity: 0.5;
            }

            .empty-state h3 {
            margin-bottom: 0.5rem;
            color: #003459;
            }

            /* Loading */
            .loading-screen {
            height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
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

            /* Modal */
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

            .modal.small {
            max-width: 500px;
            }

            .modal.large {
            max-width: 1000px;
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

            .modal-footer {
            padding: 1.5rem;
            border-top: 2px solid rgba(0, 168, 232, 0.15);
            display: flex;
            justify-content: flex-end;
            gap: 1rem;
            }

            /* Cart Details Modal */
            .cart-summary {
            margin-bottom: 2rem;
            }

            .summary-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 1.5rem;
            }

            .summary-header h3 {
            font-size: 1.25rem;
            color: #003459;
            }

            .total-amount {
            font-size: 1.5rem;
            font-weight: 800;
            color: #00A8E8;
            }

            .summary-details {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            }

            .detail {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
            }

            .label {
            font-size: 0.85rem;
            color: #007EA7;
            }

            .value {
            font-weight: 500;
            color: #003459;
            }

            /* Cart Items */
            .cart-items h3 {
            margin-bottom: 1rem;
            color: #003459;
            display: flex;
            align-items: center;
            gap: 0.5rem;
            }

            .items-list {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            }

            .item-card {
            display: grid;
            grid-template-columns: 2fr 1fr 1fr auto;
            align-items: center;
            gap: 1rem;
            padding: 1rem;
            background: rgba(232, 244, 248, 0.5);
            border-radius: 12px;
            transition: all 0.3s ease;
            }

            .item-card:hover {
            background: rgba(232, 244, 248, 0.8);
            }

            .item-info {
            display: flex;
            align-items: center;
            gap: 1rem;
            }

            .item-image, .item-placeholder {
            width: 50px;
            height: 50px;
            border-radius: 8px;
            object-fit: cover;
            }

            .item-placeholder {
            background: rgba(0, 168, 232, 0.1);
            display: flex;
            align-items: center;
            justify-content: center;
            color: #00A8E8;
            }

            .item-details {
            flex: 1;
            }

            .item-name {
            font-weight: 600;
            color: #003459;
            margin-bottom: 0.25rem;
            }

            .item-sku {
            font-size: 0.8rem;
            color: #007EA7;
            }

            .item-quantity {
            text-align: center;
            }

            .quantity {
            font-size: 1.25rem;
            font-weight: 700;
            color: #003459;
            display: block;
            }

            .unit {
            font-size: 0.8rem;
            color: #007EA7;
            }

            .item-price {
            text-align: right;
            }

            .unit-price {
            font-size: 0.9rem;
            color: #007EA7;
            margin-bottom: 0.25rem;
            }

            .total-price {
            font-weight: 700;
            color: #003459;
            }

            .item-actions {
            display: flex;
            gap: 0.5rem;
            }

            .btn-icon {
            width: 36px;
            height: 36px;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(255, 255, 255, 0.9);
            border: 2px solid rgba(0, 168, 232, 0.2);
            color: #007EA7;
            cursor: pointer;
            transition: all 0.3s ease;
            }

            .btn-icon:hover {
            border-color: #00A8E8;
            color: #00A8E8;
            transform: translateY(-2px);
            }

            .btn-icon.danger {
            border-color: rgba(239, 68, 68, 0.2);
            color: #EF4444;
            }

            .btn-icon.danger:hover {
            border-color: #EF4444;
            }

            /* Forms */
            .form-group {
            margin-bottom: 1.5rem;
            }

            .form-group label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 600;
            color: #003459;
            }

            .form-group input,
            .form-group select {
            width: 100%;
            padding: 0.875rem;
            border: 2px solid rgba(0, 168, 232, 0.2);
            border-radius: 12px;
            background: rgba(232, 244, 248, 0.5);
            font-size: 0.95rem;
            color: #003459;
            transition: all 0.3s ease;
            }

            .form-group input:focus,
            .form-group select:focus {
            outline: none;
            border-color: #00A8E8;
            background: #fff;
            box-shadow: 0 4px 16px rgba(0, 168, 232, 0.15);
            }

            .form-group input.error,
            .form-group select.error {
            border-color: #EF4444;
            }

            .error-message {
            color: #EF4444;
            font-size: 0.85rem;
            margin-top: 0.5rem;
            }

            /* Alert */
            .alert {
            display: flex;
            align-items: center;
            gap: 0.75rem;
            padding: 1rem;
            border-radius: 12px;
            margin-bottom: 1.5rem;
            }

            .alert.info {
            background: rgba(0, 168, 232, 0.1);
            color: #007EA7;
            }

            /* Buttons */
            .btn {
            padding: 0.75rem 1.5rem;
            border-radius: 12px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            border: none;
            }

            .btn-outline {
            background: transparent;
            border: 2px solid rgba(0, 168, 232, 0.2);
            color: #007EA7;
            }

            .btn-outline:hover {
            border-color: #00A8E8;
            color: #00A8E8;
            }

            .btn-primary {
            background: linear-gradient(135deg, #00A8E8 0%, #007EA7 100%);
            color: white;
            }

            .btn-primary:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(0, 168, 232, 0.25);
            }

            .btn-success {
            background: linear-gradient(135deg, #10B981 0%, #059669 100%);
            color: white;
            }

            .btn-success:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(16, 185, 129, 0.25);
            }

            .btn-danger {
            background: linear-gradient(135deg, #EF4444 0%, #DC2626 100%);
            color: white;
            }

            .btn-danger:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(239, 68, 68, 0.25);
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

            @keyframes rotate {
            from {
                transform: rotate(0deg);
            }
            to {
                transform: rotate(360deg);
            }
            }

            /* Responsive */
            @media (max-width: 1200px) {
            .chart-row {
                grid-template-columns: 1fr;
            }
            }

            @media (max-width: 768px) {
            .manager-cart {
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

            .filter-group {
                flex-direction: column;
            }

            .card-header {
                flex-direction: column;
                align-items: flex-start;
                gap: 1rem;
            }

            .table-summary {
                width: 100%;
                justify-content: space-between;
            }

            .item-card {
                grid-template-columns: 1fr;
                text-align: center;
            }

            .item-info {
                justify-content: center;
                text-align: center;
            }

            .modal {
                max-width: 100%;
                margin: 1rem;
            }
            }

            @media (max-width: 480px) {
            .summary-details {
                grid-template-columns: 1fr;
            }

            .modal-footer {
                flex-direction: column;
            }

            .modal-footer .btn {
                width: 100%;
            }
            }
        `}</style>
        </div>
    );
    };

    // ============= MAIN EXPORT WITH MANAGER LAYOUT =============
    const ManagerCartPage = () => {
    return (
        <ManagerLayout>
        <ManagerCart />
        </ManagerLayout>
    );
    };

    export default ManagerCartPage;