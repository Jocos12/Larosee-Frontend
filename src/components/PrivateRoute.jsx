// src/components/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Lock, 
  AlertTriangle, 
  ArrowLeft, 
  Home,
  LogOut,
  Shield
} from 'lucide-react';

/**
 * PrivateRoute Component
 * 
 * Protects routes requiring authentication and specific roles
 * 
 * @param {React.ReactNode} children - Component to render if authorized
 * @param {string} requiredRole - Role required to access route (ADMIN, MANAGER, CUSTOMER)
 */
const PrivateRoute = ({ children, requiredRole = null }) => {
  const { user, loading, hasRole, logout } = useAuth();

  // ============= LOADING STATE =============
  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        gap: '24px',
        padding: '20px'
      }}>
        {/* Animated Logo/Spinner */}
        <div style={{
          width: '80px',
          height: '80px',
          border: '6px solid rgba(255, 255, 255, 0.2)',
          borderTop: '6px solid #ffffff',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)'
        }} />
        
        <div style={{
          textAlign: 'center',
          color: '#ffffff'
        }}>
          <h2 style={{
            margin: 0,
            fontSize: '24px',
            fontWeight: '700',
            marginBottom: '8px'
          }}>
            Loading...
          </h2>
          <p style={{
            margin: 0,
            fontSize: '16px',
            opacity: 0.9
          }}>
            Please wait while we verify your access
          </p>
        </div>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      </div>
    );
  }

  // ============= NOT AUTHENTICATED =============
  if (!user) {
    console.log('❌ User not authenticated, redirecting to login');
    return <Navigate to="/login" replace />;
  }

  // ============= ROLE CHECK =============
  if (requiredRole && !hasRole(requiredRole)) {
    console.log(`❌ Access denied: User does not have required role: ${requiredRole}`);
    console.log(`👤 User roles:`, user.roles);

    const handleLogout = () => {
      logout();
      window.location.href = '/login';
    };

    const handleGoBack = () => {
      window.history.back();
    };

    const handleGoHome = () => {
      // Redirect based on user role
      if (hasRole('ADMIN') || hasRole('MANAGER')) {
        window.location.href = '/dashboard';
      } else if (hasRole('CUSTOMER')) {
        window.location.href = '/customer/dashboard';
      } else {
        window.location.href = '/login';
      }
    };

    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        gap: '32px',
        padding: '20px'
      }}>
        {/* Error Container */}
        <div style={{
          maxWidth: '560px',
          width: '100%',
          background: '#ffffff',
          borderRadius: '24px',
          padding: '48px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          textAlign: 'center',
          animation: 'fadeIn 0.6s ease'
        }}>
          {/* Icon */}
          <div style={{
            width: '100px',
            height: '100px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a6f 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 32px',
            boxShadow: '0 12px 32px rgba(238, 90, 111, 0.4)'
          }}>
            <Lock size={48} color="#ffffff" strokeWidth={2.5} />
          </div>

          {/* Title */}
          <h1 style={{
            margin: '0 0 16px',
            fontSize: '32px',
            fontWeight: '800',
            color: '#2d3748',
            letterSpacing: '-0.5px'
          }}>
            Access Denied
          </h1>

          {/* Message */}
          <p style={{
            margin: '0 0 24px',
            fontSize: '18px',
            color: '#718096',
            lineHeight: '1.6'
          }}>
            You don't have permission to access this page.
          </p>

          {/* Details Box */}
          <div style={{
            background: '#fff5f5',
            border: '2px solid #feb2b2',
            borderRadius: '12px',
            padding: '20px',
            marginBottom: '32px',
            textAlign: 'left'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px',
              marginBottom: '12px'
            }}>
              <AlertTriangle size={24} color="#f56565" style={{ flexShrink: 0 }} />
              <div>
                <strong style={{ display: 'block', color: '#c53030', marginBottom: '8px', fontSize: '16px' }}>
                  Required Role: {requiredRole}
                </strong>
                <p style={{ margin: 0, fontSize: '14px', color: '#742a2a', lineHeight: '1.5' }}>
                  Your current role(s): {user.roles?.map(r => r.name || r).join(', ') || 'None'}
                </p>
              </div>
            </div>
            <div style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid #feb2b2'
            }}>
              <p style={{ margin: 0, fontSize: '14px', color: '#742a2a' }}>
                <Shield size={16} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
                Contact your administrator if you believe you should have access.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '12px',
            marginBottom: '20px'
          }}>
            <button
              onClick={handleGoBack}
              style={{
                padding: '14px 24px',
                background: '#ffffff',
                color: '#4a5568',
                border: '2px solid #e2e8f0',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px'
              }}
              onMouseOver={(e) => {
                e.target.style.background = '#f7fafc';
                e.target.style.borderColor = '#cbd5e0';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseOut={(e) => {
                e.target.style.background = '#ffffff';
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <ArrowLeft size={18} />
              Go Back
            </button>

            <button
              onClick={handleGoHome}
              style={{
                padding: '14px 24px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(102, 126, 234, 0.5)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.4)';
              }}
            >
              <Home size={18} />
              Dashboard
            </button>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            style={{
              padding: '12px 24px',
              background: 'transparent',
              color: '#e53e3e',
              border: '2px solid #e53e3e',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              justifyContent: 'center'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#e53e3e';
              e.target.style.color = '#ffffff';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'transparent';
              e.target.style.color = '#e53e3e';
            }}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        {/* Help Text */}
        <p style={{
          maxWidth: '560px',
          textAlign: 'center',
          fontSize: '14px',
          color: '#718096',
          margin: 0
        }}>
          If you think this is a mistake, please contact support at{' '}
          <a href="mailto:support@larosee.com" style={{ color: '#667eea', textDecoration: 'none', fontWeight: '600' }}>
            support@larosee.com
          </a>
        </p>
      </div>
    );
  }

  // ============= AUTHORIZED =============
  console.log('✅ User authenticated and authorized, rendering protected content');
  console.log(`👤 User: ${user.email || user.username}`);
  console.log(`🔑 Roles: ${user.roles?.map(r => r.name || r).join(', ')}`);

  return children;
};

export default PrivateRoute;