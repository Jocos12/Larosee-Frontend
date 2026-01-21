// src/components/Manager/ManagerSidebar.jsx
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  BarChart3,
  FileText,
  Truck,
  Settings,
  Droplet
} from 'lucide-react';

const ManagerSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: 'Tableau de Bord',
      path: '/manager/dashboard',
      color: '#3b82f6'
    },
    {
      icon: ShoppingCart,
      label: 'Commandes',
      path: '/manager/orders',
      color: '#10b981'
    },
    {
      icon: Package,
      label: 'Inventaire',
      path: '/manager/inventory',
      color: '#f59e0b'
    },
    {
      icon: Users,
      label: 'Équipe',
      path: '/manager/team',
      color: '#8b5cf6'
    },
    {
      icon: BarChart3,
      label: 'Analytiques',
      path: '/manager/analytics',
      color: '#06b6d4'
    },
    {
      icon: Truck,
      label: 'Livraisons',
      path: '/manager/deliveries',
      color: '#ec4899'
    },
    {
      icon: FileText,
      label: 'Rapports',
      path: '/manager/reports',
      color: '#14b8a6'
    },
    {
      icon: Settings,
      label: 'Paramètres',
      path: '/manager/settings',
      color: '#6b7280'
    }
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside style={{
      width: '280px',
      background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      borderRight: '1px solid #334155',
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'sticky',
      top: 0,
      left: 0
    }}>
      {/* Logo Section */}
      <div style={{
        padding: '24px',
        borderBottom: '1px solid #334155'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          cursor: 'pointer'
        }}
        onClick={() => navigate('/manager/dashboard')}>
          <div style={{
            width: '48px',
            height: '48px',
            background: 'linear-gradient(135deg, #00A8E8 0%, #007EA7 100%)',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(0, 168, 232, 0.3)'
          }}>
            <Droplet size={28} color="#ffffff" />
          </div>
          <div>
            <h2 style={{
              margin: 0,
              fontSize: '20px',
              fontWeight: '700',
              color: '#ffffff',
              letterSpacing: '-0.5px'
            }}>
              La Rosée
            </h2>
            <p style={{
              margin: 0,
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              Manager Panel
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav style={{
        flex: 1,
        padding: '16px',
        overflowY: 'auto'
      }}>
        <div style={{
          fontSize: '11px',
          fontWeight: '600',
          color: '#64748b',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          marginBottom: '12px',
          paddingLeft: '12px'
        }}>
          Menu Principal
        </div>

        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: active 
                  ? 'rgba(59, 130, 246, 0.15)' 
                  : 'transparent',
                border: active
                  ? '1px solid rgba(59, 130, 246, 0.3)'
                  : '1px solid transparent',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                marginBottom: '6px',
                transition: 'all 0.2s ease',
                color: active ? '#ffffff' : '#cbd5e1',
                fontSize: '14px',
                fontWeight: active ? '600' : '500',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseOver={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseOut={(e) => {
                if (!active) {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = '#cbd5e1';
                }
              }}
            >
              {active && (
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: '3px',
                  background: item.color,
                  borderRadius: '0 3px 3px 0'
                }} />
              )}
              
              <div style={{
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Icon 
                  size={20} 
                  color={active ? item.color : 'currentColor'}
                  strokeWidth={active ? 2.5 : 2}
                />
              </div>
              
              <span style={{ flex: 1, textAlign: 'left' }}>
                {item.label}
              </span>

              {active && (
                <div style={{
                  width: '6px',
                  height: '6px',
                  background: item.color,
                  borderRadius: '50%',
                  boxShadow: `0 0 8px ${item.color}`
                }} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Section - User Info */}
      <div style={{
        padding: '16px',
        borderTop: '1px solid #334155'
      }}>
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          borderRadius: '12px',
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <div style={{
              width: '8px',
              height: '8px',
              background: '#10b981',
              borderRadius: '50%',
              boxShadow: '0 0 8px #10b981'
            }} />
            <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '500'
            }}>
              Statut: En ligne
            </span>
          </div>
          <div style={{
            fontSize: '11px',
            color: '#64748b'
          }}>
            Version 2.0.0
          </div>
        </div>
      </div>
    </aside>
  );
};

export default ManagerSidebar;