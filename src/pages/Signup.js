import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const SignUp = () => {
  const [currentView, setCurrentView] = useState('signup');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    city: '',
    country: 'Tchad',
    zipCode: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

  // Validation des données du formulaire
  const validateForm = () => {
    if (!formData.firstName.trim()) {
      setError('First name is required');
      return false;
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError('Please enter a valid email address');
      return false;
    }
    if (!formData.password) {
      setError('Password is required');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (formData.phone && !/^[\d\s\-\+\(\)]+$/.test(formData.phone)) {
      setError('Please enter a valid phone number');
      return false;
    }
    return true;
  };

  // API Call pour l'inscription
  const registerUser = async (userData) => {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Registration failed');
    }
    
    return response.json();
  };

  // Handler pour les changements de champs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  // Handler pour la soumission du formulaire
  const handleSignUp = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Préparer les données pour l'API
      const registrationData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim() || null,
        address: formData.address.trim() || null,
        city: formData.city.trim() || null,
        country: formData.country || 'Tchad',
        zipCode: formData.zipCode.trim() || null
      };

      await registerUser(registrationData);
      
      setCurrentView('success');
      setSuccessMessage('Account created successfully!');

      // Redirection vers la page de connexion après 2 secondes
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-background">
        <div className="water-blob blob-1"></div>
        <div className="water-blob blob-2"></div>
        <div className="water-blob blob-3"></div>
      </div>

      <div className="login-container-wrapper">
        {/* LEFT SIDE - Water Image */}
        <div className="left-side-water">
          <div className="water-video-container">
            <video autoPlay muted loop playsInline className="water-video">
              <source src="/videos/videooo.mp4" type="video/mp4" />
            </video>
            <div className="water-overlay"></div>
          </div>
          <div className="water-text">
            <h2>La Rosée<br/>Minérale</h2>
            <p>Pure natural mineral water<br/>for your wellness<br/>and vitality</p>
          </div>
        </div>

        {/* RIGHT SIDE - Sign Up Form */}
        <div className="right-side-form">
          {/* SIGN UP VIEW */}
          {currentView === 'signup' && (
            <div className="login-content">
              <div className="login-header-modern">
                <img src="/images/logo.png" alt="La Rosée Logo" className="logo-image-modern" />
                <h1>Create Account</h1>
                <p>Join us and enjoy pure natural mineral water!</p>
              </div>

              <div style={{
                maxHeight: '350px',
                overflowY: 'auto',
                paddingRight: '10px',
                scrollbarWidth: 'thin',
                scrollbarColor: '#00A8E8 #E8F4F8'
              }}>
                <style>
                  {`
                    .right-side-form > div > div::-webkit-scrollbar {
                      width: 8px;
                    }
                    .right-side-form > div > div::-webkit-scrollbar-track {
                      background: #E8F4F8;
                      border-radius: 10px;
                    }
                    .right-side-form > div > div::-webkit-scrollbar-thumb {
                      background: #00A8E8;
                      border-radius: 10px;
                    }
                    .right-side-form > div > div::-webkit-scrollbar-thumb:hover {
                      background: #007EA7;
                    }
                  `}
                </style>
                <form className="login-form-modern" onSubmit={handleSignUp}>
                  {/* Nom et Prénom */}
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="form-group-modern" style={{ flex: 1 }}>
                      <label htmlFor="firstName">First Name *</label>
                      <input
                        id="firstName"
                        name="firstName"
                        type="text"
                        value={formData.firstName}
                        onChange={handleInputChange}
                        placeholder="First Name"
                        disabled={loading}
                        required
                        autoComplete="given-name"
                        className="form-control-modern"
                      />
                    </div>

                    <div className="form-group-modern" style={{ flex: 1 }}>
                      <label htmlFor="lastName">Last Name *</label>
                      <input
                        id="lastName"
                        name="lastName"
                        type="text"
                        value={formData.lastName}
                        onChange={handleInputChange}
                        placeholder="Last Name"
                        disabled={loading}
                        required
                        autoComplete="family-name"
                        className="form-control-modern"
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="form-group-modern">
                    <label htmlFor="email">Email *</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Email"
                      disabled={loading}
                      required
                      autoComplete="email"
                      className="form-control-modern"
                    />
                  </div>

                  {/* Phone */}
                  <div className="form-group-modern">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="Phone Number"
                      disabled={loading}
                      autoComplete="tel"
                      className="form-control-modern"
                    />
                  </div>

                  {/* Password */}
                  <div className="form-group-modern">
                    <label htmlFor="password">Password *</label>
                    <div className="password-wrapper-modern">
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        value={formData.password}
                        onChange={handleInputChange}
                        placeholder="Password (min. 6 characters)"
                        disabled={loading}
                        required
                        autoComplete="new-password"
                        className="form-control-modern"
                      />
                      <button
                        type="button"
                        className="password-toggle-modern"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                        tabIndex="-1"
                      >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  {/* Confirm Password */}
                  <div className="form-group-modern">
                    <label htmlFor="confirmPassword">Confirm Password *</label>
                    <div className="password-wrapper-modern">
                      <input
                        id="confirmPassword"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={formData.confirmPassword}
                        onChange={handleInputChange}
                        placeholder="Confirm Password"
                        disabled={loading}
                        required
                        autoComplete="new-password"
                        className="form-control-modern"
                      />
                      <button
                        type="button"
                        className="password-toggle-modern"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        disabled={loading}
                        tabIndex="-1"
                      >
                        {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                      </button>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="form-group-modern">
                    <label htmlFor="address">Address</label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Address"
                      disabled={loading}
                      autoComplete="street-address"
                      className="form-control-modern"
                    />
                  </div>

                  {/* City and Country */}
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <div className="form-group-modern" style={{ flex: 1 }}>
                      <label htmlFor="city">City</label>
                      <input
                        id="city"
                        name="city"
                        type="text"
                        value={formData.city}
                        onChange={handleInputChange}
                        placeholder="City"
                        disabled={loading}
                        autoComplete="address-level2"
                        className="form-control-modern"
                      />
                    </div>

                    <div className="form-group-modern" style={{ flex: 1 }}>
                      <label htmlFor="country">Country</label>
                      <input
                        id="country"
                        name="country"
                        type="text"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="Country"
                        disabled={loading}
                        autoComplete="country-name"
                        className="form-control-modern"
                      />
                    </div>
                  </div>

                  {/* Zip Code */}
                  <div className="form-group-modern">
                    <label htmlFor="zipCode">Zip Code</label>
                    <input
                      id="zipCode"
                      name="zipCode"
                      type="text"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      placeholder="Zip Code"
                      disabled={loading}
                      autoComplete="postal-code"
                      className="form-control-modern"
                    />
                  </div>

                  {error && (
                    <div className="error-message-modern">
                      <p>{error}</p>
                    </div>
                  )}

                  {successMessage && (
                    <div className="success-message-modern">
                      <p>{successMessage}</p>
                    </div>
                  )}

                  <button type="submit" className="btn-primary-modern" disabled={loading}>
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </button>

                  <div className="button-group-modern">
                    <button 
                      type="button" 
                      className="btn-secondary-modern"
                      onClick={() => navigate('/login')}
                      disabled={loading}
                    >
                      Already have an account? Sign In
                    </button>
                    <button 
                      type="button" 
                      className="btn-admin-modern"
                      onClick={() => navigate('/')}
                      disabled={loading}
                    >
                      Home Page
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* SUCCESS VIEW */}
          {currentView === 'success' && (
            <div className="login-content">
              <div className="success-view-modern">
                <div className="icon-circle-modern success bounce">✓</div>
                <h2>Account Created!</h2>
                <p>Your account has been created successfully.<br/>Redirecting to login...</p>
                <div className="loading-spinner-modern"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignUp;