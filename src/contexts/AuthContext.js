// src/contexts/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      console.log('🔄 Initializing auth...');
      
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      console.log('Token exists:', !!token);
      console.log('User data exists:', !!storedUser);

      if (token && storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          console.log('✅ Restored user from storage:', userData);
          setUser(userData);
        } catch (error) {
          console.error('❌ Failed to parse stored user:', error);
          // Clear corrupted data
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          localStorage.removeItem('user');
          setUser(null);
        }
      } else {
        console.log('ℹ️ No stored auth data found');
        setUser(null);
      }
      
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email, password) => {
    console.log('🔐 Login called');
    
    // Get user data from localStorage (already stored by Login.jsx)
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (storedUser && token) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('✅ Login successful with roles:', userData.roles);
        setUser(userData);
        return userData;
      } catch (error) {
        console.error('❌ Login failed:', error);
        throw error;
      }
    } else {
      console.error('❌ No user data or token found in storage');
      throw new Error('Authentication failed');
    }
  };

  const logout = () => {
    console.log('🚪 Logout called');
    
    // Clear all auth data
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    
    setUser(null);
    
    console.log('✅ Logged out successfully');
  };

  const hasRole = (requiredRole) => {
    if (!user || !user.roles) {
      console.log('❌ No user or roles found');
      return false;
    }

    // Normalize roles to handle both string arrays and object arrays
    const userRoles = user.roles.map(role => {
      if (typeof role === 'string') {
        return role.toUpperCase();
      }
      if (role.name) {
        return typeof role.name === 'string' 
          ? role.name.toUpperCase() 
          : role.name;
      }
      return null;
    }).filter(Boolean);

    const normalizedRequiredRole = requiredRole.toUpperCase();
    
    const hasRequiredRole = userRoles.includes(normalizedRequiredRole);
    
    console.log(`🔍 Checking role: ${normalizedRequiredRole}`);
    console.log(`👤 User roles:`, userRoles);
    console.log(`✓ Has role:`, hasRequiredRole);
    
    return hasRequiredRole;
  };

const value = {
  user,
  token: localStorage.getItem('token'), // Ajoute le token ici
  loading,
  login,
  logout,
  hasRole,
  isAdmin: () => hasRole('ADMIN'),  // Ajoute des helpers
  isManager: () => hasRole('MANAGER'),
  isAuthenticated: !!user
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;