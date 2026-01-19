import React, { useState, useEffect } from 'react';
import { 
  Analytics as AnalyticsIcon, 
  TrendingUp,
  AttachMoney,
  ShoppingCart,
  LocalShipping
} from '@mui/icons-material';

const Analytics = () => {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalDeliveries: 0,
    averageOrderValue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // Simuler des données d'analytics
      setStats({
        totalRevenue: 15750000,
        totalOrders: 342,
        totalDeliveries: 298,
        averageOrderValue: 46053
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-content">
          <AnalyticsIcon className="page-icon" />
          <div>
            <h1>Analytiques</h1>
            <p>Statistiques et rapports</p>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <div className="stat-card">
          <div className="stat-icon revenue">
            <AttachMoney />
          </div>
          <div className="stat-info">
            <h3>Revenu Total</h3>
            <p className="stat-value">{stats.totalRevenue.toLocaleString()} FCFA</p>
            <span className="stat-change positive">
              <TrendingUp /> +12.5% ce mois
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orders">
            <ShoppingCart />
          </div>
          <div className="stat-info">
            <h3>Commandes Totales</h3>
            <p className="stat-value">{stats.totalOrders}</p>
            <span className="stat-change positive">
              <TrendingUp /> +8.3% ce mois
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon deliveries">
            <LocalShipping />
          </div>
          <div className="stat-info">
            <h3>Livraisons Complétées</h3>
            <p className="stat-value">{stats.totalDeliveries}</p>
            <span className="stat-change positive">
              <TrendingUp /> +15.2% ce mois
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon average">
            <AttachMoney />
          </div>
          <div className="stat-info">
            <h3>Valeur Moyenne Commande</h3>
            <p className="stat-value">{stats.averageOrderValue.toLocaleString()} FCFA</p>
            <span className="stat-change positive">
              <TrendingUp /> +5.7% ce mois
            </span>
          </div>
        </div>
      </div>

      <div className="content-card">
        <h2>Graphiques et Rapports</h2>
        <p style={{ color: '#6b7280', marginTop: '10px' }}>
          Les graphiques détaillés seront ajoutés prochainement.
        </p>
      </div>
    </div>
  );
};

export default Analytics;