import React, { useState, useEffect } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import CustomersOrders from './CustomersOrders';
import { 
  ShoppingBag, Package, MapPin, CreditCard, User, 
  Calendar, Eye, Download, Edit, ArrowUp, ArrowDown, 
  DollarSign, Clock, CheckCircle, X, Search
} from 'lucide-react';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

// ============= UTILITY FUNCTIONS =============
const getUser = () => {
  const stored = localStorage.getItem('user');
  if (!stored) return null;
  try {
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

const getToken = () => {
  return localStorage.getItem('token');
};

// ============= API SERVICES =============
const customerAPI = {
  getProfile: async () => {
    const user = getUser();
    const response = await fetch(`${API_BASE_URL}/api/users/${user.id}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  },

  updateProfile: async (userId, data) => {
    const response = await fetch(`${API_BASE_URL}/api/users/${userId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getToken()}`
      },
      body: JSON.stringify(data)
    });
    return response.json();
  },

  getMyOrders: async (page = 0, size = 10) => {
    const user = getUser();
    const response = await fetch(`${API_BASE_URL}/api/orders/user/${user.id}?page=${page}&size=${size}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  },

  getOrderDetails: async (orderId) => {
    const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  },

  getMyAnalytics: async () => {
    const user = getUser();
    const response = await fetch(`${API_BASE_URL}/api/analytics/customer/${user.id}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  },

  getMyPayments: async (page = 0, size = 10) => {
    const user = getUser();
    const response = await fetch(`${API_BASE_URL}/api/payments/user/${user.id}?page=${page}&size=${size}`, {
      headers: { 'Authorization': `Bearer ${getToken()}` }
    });
    return response.json();
  }
};

// ============= CUSTOMER DASHBOARD COMPONENT =============
export default function CustomerDashboard() {
  const [activePage, setActivePage] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);

  const user = getUser();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [profileRes, ordersRes] = await Promise.allSettled([
        customerAPI.getProfile(),
        customerAPI.getMyOrders(0, 5)
      ]);

      if (profileRes.status === 'fulfilled') {
        setProfile(profileRes.value);
      }

      if (ordersRes.status === 'fulfilled') {
        const ordersData = ordersRes.value.data || ordersRes.value.content || [];
        setOrders(ordersData);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewOrder = async (order) => {
    try {
      const details = await customerAPI.getOrderDetails(order.id);
      setSelectedOrder(details);
      setShowOrderModal(true);
    } catch (error) {
      console.error('Failed to fetch order details:', error);
    }
  };

  // ============= DASHBOARD PAGE =============
  const DashboardPage = () => {
    const stats = [
      { 
        title: 'Total Orders', 
        value: orders.length || 0, 
        change: '+12%', 
        icon: ShoppingBag, 
        color: '#00A8E8' 
      },
      { 
        title: 'Total Spent', 
        value: `${(orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)).toLocaleString()} FCFA`, 
        change: '+8%', 
        icon: DollarSign, 
        color: '#007EA7' 
      },
      { 
        title: 'Pending Orders', 
        value: orders.filter(o => o.status === 'PENDING').length || 0, 
        change: '-5%', 
        icon: Clock, 
        color: '#003459' 
      },
      { 
        title: 'Completed', 
        value: orders.filter(o => o.status === 'DELIVERED').length || 0, 
        change: '+15%', 
        icon: CheckCircle, 
        color: '#10B981' 
      }
    ];

    return (
      <>
        <div className="hero-banner">
          <div className="banner-overlay" />
          <div className="banner-waves">
            <div className="wave wave-1"></div>
            <div className="wave wave-2"></div>
            <div className="wave wave-3"></div>
          </div>
          <div className="banner-inner">
            <div className="welcome-content">
              <h1 className="welcome-title">Welcome Back, {user?.firstName}! 👋</h1>
              <p className="welcome-subtitle">Here's your account overview</p>
            </div>
            <button className="date-button">
              <Calendar size={18} />
              <span>{new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </button>
          </div>
        </div>

        <div className="stats-container">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div key={i} className="stat-box" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="stat-icon-wrapper" style={{ backgroundColor: `${stat.color}15` }}>
                  <Icon size={28} style={{ color: stat.color }} />
                </div>
                <div className="stat-details">
                  <p className="stat-label">{stat.title}</p>
                  <h3 className="stat-value">{stat.value}</h3>
                  <div className="stat-trend">
                    {stat.change.startsWith('+') ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                    <span>{stat.change}</span>
                  </div>
                </div>
                <div className="ripple-effect" style={{ background: `${stat.color}10` }}></div>
              </div>
            );
          })}
        </div>

        <div className="content-section">
          <div className="data-card">
            <div className="card-top">
              <h3 className="card-title">Recent Orders</h3>
              <button className="action-link" onClick={() => setActivePage('orders')}>
                View All
              </button>
            </div>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="no-data">
                        <ShoppingBag size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
                        <h3>No orders yet</h3>
                        <p>Start shopping to see your orders here!</p>
                      </td>
                    </tr>
                  ) : (
                    orders.slice(0, 5).map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong className="order-number">{order.orderNumber || `#${order.id}`}</strong>
                        </td>
                        <td className="date">
                          {new Date(order.createdAt || order.date).toLocaleDateString()}
                        </td>
                        <td>
                          <strong className="amount">{(order.totalAmount || 0).toLocaleString()} FCFA</strong>
                        </td>
                        <td>
                          <span className={`status-pill status-${(order.status || '').toLowerCase()}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button 
                              className="btn-icon"
                              onClick={() => handleViewOrder(order)}
                              title="View Details"
                            >
                              <Eye size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </>
    );
  };

  // ============= ORDERS PAGE =============
  const OrdersPage = () => {
    return <CustomersOrders />;
  };

  // ============= PROFILE PAGE =============
  const ProfilePage = () => {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });

    const handleUpdate = async () => {
      try {
        await customerAPI.updateProfile(user.id, formData);
        const updatedUser = { ...user, ...formData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setIsEditing(false);
        alert('Profile updated successfully!');
      } catch (error) {
        console.error('Failed to update profile:', error);
        alert('Failed to update profile');
      }
    };

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>My Profile</h2>
            <p>Manage your personal information</p>
          </div>
          <div className="header-actions">
            {!isEditing ? (
              <button className="action-link" onClick={() => setIsEditing(true)}>
                <Edit size={18} />
                Edit Profile
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button className="btn-outline" onClick={() => setIsEditing(false)}>
                  <X size={18} />
                  Cancel
                </button>
                <button className="action-link" onClick={handleUpdate}>
                  <CheckCircle size={18} />
                  Save Changes
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-grid">
          <div className="data-card">
            <h3><User size={20} /> Personal Information</h3>
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="data-card">
            <h3><CreditCard size={20} /> Contact Information</h3>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                disabled={!isEditing}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                disabled={!isEditing}
              />
            </div>
          </div>
        </div>
      </>
    );
  };

  // ============= PAYMENTS PAGE =============
  const PaymentsPage = () => {
    const [paymentsData, setPaymentsData] = useState([]);
    const [paymentsLoading, setPaymentsLoading] = useState(true);

    useEffect(() => {
      fetchPayments();
    }, []);

    const fetchPayments = async () => {
      try {
        setPaymentsLoading(true);
        const response = await customerAPI.getMyPayments(0, 50);
        const data = response.data || response.content || [];
        setPaymentsData(data);
      } catch (error) {
        console.error('Failed to fetch payments:', error);
      } finally {
        setPaymentsLoading(false);
      }
    };

    if (paymentsLoading) {
      return (
        <div className="loading-screen">
          <div className="water-spinner"></div>
          <p>Loading payments...</p>
        </div>
      );
    }

    return (
      <>
        <div className="page-heading">
          <div>
            <h2>Payment History</h2>
            <p>View all your payment transactions</p>
          </div>
        </div>

        <div className="content-section">
          <div className="data-card">
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Transaction ID</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Method</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paymentsData.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="no-data">
                        <CreditCard size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
                        <h3>No payments yet</h3>
                        <p>Your payment history will appear here</p>
                      </td>
                    </tr>
                  ) : (
                    paymentsData.map((payment) => (
                      <tr key={payment.id}>
                        <td><strong>{payment.transactionId || `TXN-${payment.id}`}</strong></td>
                        <td className="date">
                          {new Date(payment.createdAt || payment.date).toLocaleDateString()}
                        </td>
                        <td>
                          <strong className="amount">{(payment.amount || 0).toLocaleString()} FCFA</strong>
                        </td>
                        <td>{payment.paymentMethod || 'N/A'}</td>
                        <td>
                          <span className={`payment-badge payment-${(payment.status || '').toLowerCase()}`}>
                            {payment.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </>
    );
  };

  // ============= ORDER DETAILS MODAL =============
  const OrderDetailsModal = () => {
    if (!showOrderModal || !selectedOrder) return null;

    return (
      <div className="modal-overlay" onClick={() => setShowOrderModal(false)}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="modal-header">
            <h2>Order Details</h2>
            <button className="close-btn" onClick={() => setShowOrderModal(false)}>
              <X size={24} />
            </button>
          </div>

          <div className="modal-body">
            <div className="details-grid">
              <div className="details-section">
                <h3><Package size={20} /> Order Information</h3>
                <p><strong>Order Number:</strong> {selectedOrder.orderNumber}</p>
                <p><strong>Status:</strong> 
                  <span className={`status-pill status-${(selectedOrder.status || '').toLowerCase()}`}>
                    {selectedOrder.status}
                  </span>
                </p>
                <p><strong>Date:</strong> {new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="details-section">
                <h3><CreditCard size={20} /> Payment Information</h3>
                <p><strong>Total Amount:</strong> {(selectedOrder.totalAmount || 0).toLocaleString()} FCFA</p>
                <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod || 'N/A'}</p>
                <p><strong>Payment Status:</strong> 
                  <span className={`payment-badge payment-${(selectedOrder.paymentStatus || '').toLowerCase()}`}>
                    {selectedOrder.paymentStatus}
                  </span>
                </p>
              </div>
            </div>

            {selectedOrder.deliveryAddress && (
              <div className="details-section">
                <h3><MapPin size={20} /> Delivery Address</h3>
                <p>{selectedOrder.deliveryAddress.street}</p>
                <p>{selectedOrder.deliveryAddress.district}, {selectedOrder.deliveryAddress.city}</p>
                <p>{selectedOrder.deliveryAddress.country}</p>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button className="btn-outline" onClick={() => setShowOrderModal(false)}>
              Close
            </button>
            <button className="action-link">
              <Download size={18} />
              Download Invoice
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============= RENDER PAGES =============
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <DashboardPage />;
      case 'orders':
        return <OrdersPage />;
      case 'profile':
        return <ProfilePage />;
      case 'payments':
        return <PaymentsPage />;
      default:
        return <DashboardPage />;
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="water-spinner"></div>
        <p style={{ fontSize: '1.25rem', color: '#007EA7' }}>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <CustomerLayout activePage={activePage}>
        {renderPage()}
      </CustomerLayout>

      <OrderDetailsModal />

      <style>{`
        /* ============= KEYFRAME ANIMATIONS ============= */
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

        @keyframes wave {
          0% {
            transform: translateX(0) translateY(0);
          }
          50% {
            transform: translateX(-25%) translateY(-10px);
          }
          100% {
            transform: translateX(-50%) translateY(0);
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

        @keyframes rippleOut {
          0% {
            transform: scale(0.5);
            opacity: 1;
          }
          100% {
            transform: scale(2);
            opacity: 0;
          }
        }

        /* ============= LOADING SCREENS ============= */
        .loading-screen {
          height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 2rem;
          background: linear-gradient(135deg, #E8F4F8 0%, #D4EAF2 50%, #C0E0EC 100%);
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

        /* ============= HERO BANNER ============= */
        .hero-banner {
          background: linear-gradient(135deg, #00A8E8 0%, #007EA7 50%, #003459 100%);
          border-radius: 24px;
          padding: 3rem;
          color: #fff;
          margin-bottom: 2.5rem;
          position: relative;
          overflow: hidden;
          box-shadow: 0 12px 48px rgba(0, 168, 232, 0.35);
          animation: fadeIn 0.6s ease;
        }

        .banner-overlay {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at top right, rgba(255, 255, 255, 0.15), transparent 60%);
          pointer-events: none;
        }

        .banner-waves {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 150px;
          overflow: hidden;
        }

        .wave {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 200%;
          height: 100%;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120"><path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="%23ffffff" fill-opacity="0.1"></path></svg>') repeat-x;
          animation: wave 25s linear infinite;
        }

        .wave-1 {
          animation-duration: 25s;
          opacity: 0.5;
        }

        .wave-2 {
          animation-duration: 20s;
          opacity: 0.3;
          animation-delay: -5s;
        }

        .wave-3 {
          animation-duration: 30s;
          opacity: 0.2;
          animation-delay: -10s;
        }

        .banner-inner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 2rem;
          position: relative;
          z-index: 1;
        }

        .welcome-content {
          animation: fadeIn 0.6s ease;
        }

        .welcome-title {
          font-size: 2.5rem;
          margin-bottom: 0.75rem;
          font-weight: 800;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.15);
        }

        .welcome-subtitle {
          font-size: 1.125rem;
          opacity: 0.95;
          animation: fadeIn 0.6s ease 0.2s both;
        }

        .date-button {
          display: flex;
          align-items: center;
          gap: 0.875rem;
          background: rgba(255, 255, 255, 0.95);
          color: #003459;
          border: none;
          padding: 1rem 2rem;
          border-radius: 14px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
          box-shadow: 0 6px 24px rgba(0, 0, 0, 0.15);
          font-size: 1rem;
        }

        .date-button:hover {
          transform: translateY(-4px);
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
        }

        /* ============= STATS CONTAINER ============= */
        .stats-container {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 2rem;
          margin-bottom: 2.5rem;
        }

        .stat-box {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
          animation: fadeIn 0.6s ease both;
          display: flex;
          gap: 1.5rem;
          align-items: flex-start;
        }

        .stat-box:hover {
          transform: translateY(-8px);
          box-shadow: 0 16px 48px rgba(0, 168, 232, 0.25);
        }

        .ripple-effect {
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200%;
          height: 200%;
          border-radius: 50%;
          animation: rippleOut 3s ease-in-out infinite;
          pointer-events: none;
        }

        .stat-icon-wrapper {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          flex-shrink: 0;
        }

        .stat-box:hover .stat-icon-wrapper {
          transform: scale(1.1) rotate(5deg);
        }

        .stat-details {
          flex: 1;
        }

        .stat-label {
          font-size: 0.95rem;
          color: #007EA7;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .stat-value {
          font-size: 2.25rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #00A8E8, #003459);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.95rem;
          color: #10B981;
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          padding: 0.5rem 1rem;
          border-radius: 24px;
          font-weight: 600;
          display: inline-flex;
        }

        /* ============= CONTENT SECTION ============= */
        .content-section {
          display: grid;
          gap: 2rem;
        }

        .data-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          padding: 2.5rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          animation: fadeIn 0.6s ease 0.4s both;
        }

        .card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
        }

        .card-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #003459;
        }

        .action-link {
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: #fff;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .action-link:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
        }

        .table-container {
          overflow-x: auto;
          border-radius: 14px;
        }

        .data-table {
          width: 100%;
          border-collapse: collapse;
        }

        .data-table th {
          text-align: left;
          padding: 1.25rem;
          font-weight: 700;
          color: #007EA7;
          font-size: 0.9rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.15);
          white-space: nowrap;
          background: rgba(232, 244, 248, 0.5);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .data-table td {
          padding: 1.25rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.08);
          color: #003459;
        }

        .data-table tbody tr {
          transition: all 0.3s ease;
        }

        .data-table tbody tr:hover {
          background: rgba(0, 168, 232, 0.06);
          transform: scale(1.01);
        }

        .no-data {
          text-align: center;
          padding: 4rem;
          color: #007EA7;
        }

        .no-data h3 {
          margin-top: 1rem;
          font-size: 1.25rem;
        }

        .no-data p {
          margin-top: 0.5rem;
          opacity: 0.7;
        }

        /* ============= STATUS PILLS ============= */
        .status-pill {
          padding: 0.5rem 1.125rem;
          border-radius: 24px;
          font-size: 0.85rem;
          font-weight: 700;
          display: inline-block;
          text-transform: capitalize;
        }

        .status-pending {
          background: linear-gradient(135deg, #FEF3C7, #FDE68A);
          color: #D97706;
        }

        .status-completed, .status-delivered {
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          color: #059669;
        }

        .status-processing, .status-confirmed {
          background: linear-gradient(135deg, #DBEAFE, #BFDBFE);
          color: #2563EB;
        }

        .status-cancelled {
          background: linear-gradient(135deg, #FEE2E2, #FECACA);
          color: #DC2626;
        }

        .payment-badge {
          padding: 0.5rem 1.125rem;
          border-radius: 24px;
          font-size: 0.85rem;
          font-weight: 700;
          display: inline-block;
          text-transform: capitalize;
        }

        .payment-pending {
          background: linear-gradient(135deg, #FEF3C7, #FDE68A);
          color: #D97706;
        }

        .payment-paid, .payment-completed {
          background: linear-gradient(135deg, #D1FAE5, #A7F3D0);
          color: #059669;
        }

        .payment-failed {
          background: linear-gradient(135deg, #FEE2E2, #FECACA);
          color: #DC2626;
        }

        .btn-icon {
          background: none;
          border: none;
          padding: 0.5rem;
          cursor: pointer;
          color: #007EA7;
          transition: all 0.3s ease;
          border-radius: 8px;
        }

        .btn-icon:hover {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        /* ============= PAGE HEADING ============= */
        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2.5rem;
          animation: fadeIn 0.6s ease;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .page-heading h2 {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 0.75rem;
          background: linear-gradient(135deg, #00A8E8, #003459);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .page-heading p {
          color: #007EA7;
          font-size: 1.125rem;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .btn-outline {
          padding: 0.75rem 1.5rem;
          background: transparent;
          color: #007EA7;
          border: 2px solid #007EA7;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.95rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .btn-outline:hover {
          background: #007EA7;
          color: #fff;
          transform: translateY(-2px);
        }

        /* ============= PROFILE GRID ============= */
        .profile-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 2rem;
        }

        .profile-grid .data-card h3 {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 2rem;
          font-size: 1.25rem;
          color: #003459;
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.75rem;
          color: #003459;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .form-group input {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 12px;
          font-size: 0.95rem;
          background: rgba(255, 255, 255, 0.95);
          color: #003459;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .form-group input:disabled {
          background: rgba(232, 244, 248, 0.5);
          cursor: not-allowed;
        }

        .form-group input:focus {
          outline: none;
          border-color: #00A8E8;
          box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
          background: #fff;
        }

        /* ============= MODAL ============= */
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 23, 31, 0.8);
          backdrop-filter: blur(8px);
          z-index: 2000;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          animation: fadeIn 0.3s ease;
        }

        .modal {
          background: #fff;
          border-radius: 24px;
          max-width: 900px;
          width: 100%;
          max-height: 90vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 24px 72px rgba(0, 0, 0, 0.3);
          animation: fadeIn 0.4s ease;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 2rem 2.5rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.15);
          background: linear-gradient(135deg, rgba(232, 244, 248, 0.8), transparent);
        }

        .modal-header h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: #003459;
        }

        .close-btn {
          background: none;
          border: none;
          cursor: pointer;
          color: #007EA7;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.3s ease;
        }

        .close-btn:hover {
          background: rgba(0, 168, 232, 0.1);
          color: #00A8E8;
        }

        .modal-body {
          flex: 1;
          overflow-y: auto;
          padding: 2.5rem;
        }

        .modal-body::-webkit-scrollbar {
          width: 8px;
        }

        .modal-body::-webkit-scrollbar-thumb {
          background: rgba(0, 168, 232, 0.3);
          border-radius: 4px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .details-section {
          padding: 1.5rem;
          background: rgba(232, 244, 248, 0.3);
          border-radius: 16px;
          border: 1px solid rgba(0, 168, 232, 0.15);
        }

        .details-section h3 {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          font-size: 1.125rem;
          color: #003459;
        }

        .details-section p {
          margin-bottom: 1rem;
          color: #003459;
          line-height: 1.6;
        }

        .details-section p strong {
          color: #007EA7;
          margin-right: 0.5rem;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 1rem;
          padding: 2rem 2.5rem;
          border-top: 1px solid rgba(0, 168, 232, 0.15);
          background: linear-gradient(135deg, transparent, rgba(232, 244, 248, 0.5));
        }

        /* ============= RESPONSIVE DESIGN ============= */
        @media (max-width: 768px) {
          .welcome-title {
            font-size: 2rem;
          }

          .stats-container {
            grid-template-columns: 1fr;
          }

          .date-button {
            width: 100%;
            justify-content: center;
          }

          .data-card {
            padding: 1.5rem;
          }

          .profile-grid {
            grid-template-columns: 1fr;
          }

          .page-heading {
            flex-direction: column;
          }

          .header-actions {
            width: 100%;
          }

          .header-actions button {
            flex: 1;
          }

          .modal {
            margin: 1rem;
            max-height: 85vh;
          }

          .modal-header,
          .modal-body,
          .modal-footer {
            padding: 1.5rem;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .banner-inner {
            flex-direction: column;
            text-align: center;
          }
        }

        @media (max-width: 480px) {
          .welcome-title {
            font-size: 1.75rem;
          }

          .stat-value {
            font-size: 1.875rem;
          }

          .stat-box {
            flex-direction: column;
          }

          .data-table th, .data-table td {
            padding: 1rem 0.75rem;
            font-size: 0.875rem;
          }

          .page-heading h2 {
            font-size: 2rem;
          }
        }
      `}</style>
    </>
  );
}
