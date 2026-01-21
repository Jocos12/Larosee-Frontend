// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Login from './pages/Login';
import SignUp from './pages/Signup';
import Dashboard from './pages/Dashboard';
import OrdersManagement from './pages/Orders';
import OrderItemsManagement from './pages/OrderItemsManagement';
import SalesAnalytics from './pages/SalesAnalytics';
import CustomerDashboard from './pages/Customers/CustomerDashboard';
import CustomersProducts from './pages/Customers/CustomersProducts';
import CustomersOrders from './pages/Customers/CustomersOrders';
import CustomerCart from './pages/Customers/CustomerCart';
import CustomerWishlist from './pages/Customers/CustomerWishlist';
import CustomerProfile from './pages/Customers/CustomerProfile';
import CustomerPayment from './pages/Customers/CustomerPayment';
import ManagerDashboard from './pages/Manager/ManagerDashboard';
import ManagerOrder from './pages/Manager/ManagerOrder';
import ManagerCartPage from './pages/Manager/ManagerCart';
import ManagerUsers, { ManagerActiveUsers } from './pages/Manager/ManagerUsers';
import ManagerDelivery from './pages/Manager/ManagerDelivery';
import ManagerInventory from './pages/Manager/ManagerInventory';
import ManagerSalesAnalytics from './pages/Manager/ManagerSalesAnalytics';
import ManagerProducts from './pages/Manager/ManagerProduct';
import PrivateRoute from './components/PrivateRoute';
import Home from './pages/Home';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* ============= PUBLIC ROUTES ============= */}
          
          {/* Page d'accueil publique */}
          <Route path="/" element={<Home />} />
          
          {/* Page d'accueil alternative */}
          <Route path="/home" element={<Home />} />
          
          {/* Login page */}
          <Route path="/login" element={<Login />} />
          
          {/* Register page */}
          <Route path="/register" element={<SignUp />} />
          
          {/* ============= ADMIN ROUTES ============= */}
          
          {/* Admin Dashboard - Requires ADMIN role */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute requiredRole="ADMIN">
                <Dashboard />
              </PrivateRoute>
            } 
          />
          
          {/* Alternative admin dashboard route */}
          <Route 
            path="/admin/dashboard" 
            element={
              <PrivateRoute requiredRole="ADMIN">
                <Dashboard />
              </PrivateRoute>
            } 
          />
          
          {/* Orders Management - Requires ADMIN role */}
          <Route 
            path="/orders" 
            element={
              <PrivateRoute requiredRole="ADMIN">
                <OrdersManagement />
              </PrivateRoute>
            } 
          />
          
          {/* Order Items Management - Requires ADMIN role */}
          <Route 
            path="/order-items" 
            element={
              <PrivateRoute requiredRole="ADMIN">
                <OrderItemsManagement />
              </PrivateRoute>
            } 
          />
          
          {/* Sales Analytics - Requires ADMIN role */}
          <Route 
            path="/sales-analytics" 
            element={
              <PrivateRoute requiredRole="ADMIN">
                <SalesAnalytics />
              </PrivateRoute>
            } 
          />
          
          {/* ============= MANAGER ROUTES ============= */}
          
          {/* Manager Dashboard - Main route with Manager-specific dashboard */}
          <Route 
            path="/manager/dashboard" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerDashboard />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Orders - Enhanced version with charts and analytics */}
          <Route 
            path="/manager/orders" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerOrder />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Carts - Cart management with analytics */}
          <Route 
            path="/manager/carts" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerCartPage />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Users */}
          <Route 
            path="/manager/users" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerUsers />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Active Users */}
          <Route 
            path="/manager/active-users" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerActiveUsers />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Deliveries - Delivery management with tracking */}
          <Route 
            path="/manager/deliveries" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerDelivery />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Inventory - Inventory movement management */}
          <Route 
            path="/manager/inventory" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerInventory />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Products - Products management */}
          <Route 
            path="/manager/products" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerProducts />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Sales Analytics - Sales analytics and reporting */}
          <Route 
            path="/manager/sales-analytics" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerSalesAnalytics />
              </PrivateRoute>
            } 
          />
          
          {/* Alternative manager orders route */}
          <Route 
            path="/manager/orders-manage" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <ManagerOrder />
              </PrivateRoute>
            } 
          />
          
          {/* Legacy manager orders route (using original OrdersManagement) */}
          <Route 
            path="/manager/orders-legacy" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <OrdersManagement />
              </PrivateRoute>
            } 
          />
          
          {/* Manager Order Items */}
          <Route 
            path="/manager/order-items" 
            element={
              <PrivateRoute requiredRole="MANAGER">
                <OrderItemsManagement />
              </PrivateRoute>
            } 
          />
          
          {/* Alternative manager route - redirect to main */}
          <Route 
            path="/manager" 
            element={<Navigate to="/manager/dashboard" replace />}
          />
          
          {/* ============= CUSTOMER ROUTES ============= */}
          
          {/* Customer Dashboard - Main route with correct path */}
          <Route 
            path="/customer/dashboard" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomerDashboard />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Products */}
          <Route 
            path="/customer/products" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomersProducts />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Orders */}
          <Route 
            path="/customer/orders" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomersOrders />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Cart */}
          <Route 
            path="/customer/cart" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomerCart />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Wishlist */}
          <Route 
            path="/customer/wishlist" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomerWishlist />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Profile */}
          <Route 
            path="/customer/profile" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomerProfile />
              </PrivateRoute>
            } 
          />
          
          {/* Customer Payments */}
          <Route 
            path="/customer/payments" 
            element={
              <PrivateRoute requiredRole="CUSTOMER">
                <CustomerPayment />
              </PrivateRoute>
            } 
          />
          
          {/* Alternative customer routes - all redirect to main dashboard */}
          <Route 
            path="/customer" 
            element={<Navigate to="/customer/dashboard" replace />}
          />
          
          <Route 
            path="/my-account" 
            element={<Navigate to="/customer/dashboard" replace />}
          />
          
          <Route 
            path="/customer-dashboard" 
            element={<Navigate to="/customer/dashboard" replace />}
          />
          
          {/* ============= FALLBACK ROUTES ============= */}
          
          {/* Catch all - Redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;