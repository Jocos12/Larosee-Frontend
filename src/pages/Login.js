import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './Login.css';

const Login = () => {
  const [currentView, setCurrentView] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api/auth';

  // API Calls
  const verifyCredentials = async (email, password) => {
    const response = await fetch(`${API_URL}/verify-credentials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Invalid credentials');
    }
    
    return response.json();
  };

  const requestOTP = async (email) => {
    const response = await fetch(`${API_URL}/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send OTP');
    }
    
    return response.json();
  };

  const verifyOTP = async (email, otpCode) => {
    const response = await fetch(`${API_URL}/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, otp: otpCode })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Invalid OTP');
    }
    
    return response.json();
  };

  const forgotPassword = async (email) => {
    const response = await fetch(`${API_URL}/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    
    if (!response.ok) {
      throw new Error('Failed to send reset email');
    }
    
    return response.json();
  };

  // Handlers
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await verifyCredentials(email, password);
      await requestOTP(email);
      setCurrentView('otp');
    } catch (err) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPSubmit = async (e) => {
    e.preventDefault();
    const otpCode = otp.join('');

    if (otpCode.length !== 6) {
      setError('Please enter the complete OTP code');
      return;
    }
    
    setError('');
    setLoading(true);
    
    try {
      const response = await verifyOTP(email, otpCode);

      if (!response.token || !response.id || !response.email) {
        throw new Error('Invalid response from server');
      }

      let userRoles = [];
      if (response.roles && Array.isArray(response.roles)) {
        userRoles = response.roles;
      } else if (response.role) {
        userRoles = [response.role];
      }

      const userData = {
        id: response.id,
        email: response.email,
        firstName: response.firstName || '',
        lastName: response.lastName || '',
        roles: userRoles,
        isActive: response.isActive !== undefined ? response.isActive : true
      };

      localStorage.setItem('token', response.token);
      localStorage.setItem('refreshToken', response.refreshToken || '');
      localStorage.setItem('user', JSON.stringify(userData));

      await login(email, password);

      setCurrentView('success');

      setTimeout(() => {
        // Redirection basée sur le rôle
        if (userRoles.includes('ADMIN')) {
          navigate('/dashboard');
        } else if (userRoles.includes('MANAGER')) {
          navigate('/manager/dashboard');
        } else if (userRoles.includes('CUSTOMER') || userRoles.includes('USER')) {
          navigate('/customer/dashboard');
        } else {
          navigate('/customer/dashboard'); // Fallback
        }
      }, 1500);
      
    } catch (err) {
      setError(err.message || 'Invalid OTP code');
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await forgotPassword(email);
      setCurrentView('reset');
    } catch (err) {
      setError('Error sending email');
    } finally {
      setLoading(false);
    }
  };

  const handleOTPChange = (index, value) => {
    if (value.length > 1) value = value[0];
    if (!/^\d*$/.test(value)) return;

    const newOTP = [...otp];
    newOTP[index] = value;
    setOtp(newOTP);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOTPKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  const handleOTPPaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').trim();
    
    if (/^\d{6}$/.test(pastedData)) {
      const newOTP = pastedData.split('');
      setOtp(newOTP);
      document.getElementById('otp-5')?.focus();
    }
  };

  const handleResendOTP = async () => {
    setError('');
    setLoading(true);
    try {
      await requestOTP(email);
      setOtp(['', '', '', '', '', '']);
      document.getElementById('otp-0')?.focus();
      setSuccessMessage('A new OTP code has been sent');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Error sending code');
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

        {/* RIGHT SIDE - Login Form */}
        <div className="right-side-form">
          {/* LOGIN VIEW */}
          {currentView === 'login' && (
            <div className="login-content">
              <div className="login-header-modern">
                <img src="/images/logo.png" alt="La Rosée Logo" className="logo-image-modern" />
                <h1>Login here</h1>
                <p>Welcome back you've been missed!</p>
              </div>

              <form className="login-form-modern" onSubmit={handleLogin}>
                <div className="form-group-modern">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    disabled={loading}
                    required
                    autoComplete="email"
                    className="form-control-modern"
                  />
                </div>

                <div className="form-group-modern">
                  <label htmlFor="password">Password</label>
                  <div className="password-wrapper-modern">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      disabled={loading}
                      required
                      autoComplete="current-password"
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

                {error && (
                  <div className="error-message-modern">
                    <p>{error}</p>
                  </div>
                )}

                <div className="forgot-password-modern">
                  <a href="#" onClick={(e) => { e.preventDefault(); setCurrentView('forgot'); }}>
                    Forgot your password?
                  </a>
                </div>

                <button type="submit" className="btn-primary-modern" disabled={loading}>
                  {loading ? 'Signing In...' : 'Sign In'}
                </button>

                <div className="button-group-modern">
                  <button 
                    type="button" 
                    className="btn-secondary-modern"
                    onClick={() => navigate('/register')}
                  >
                    Create new account
                  </button>
                  <button 
                    type="button" 
                    className="btn-admin-modern"
                    onClick={() => navigate('/')}
                  >
                    Home Page
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* OTP VIEW */}
          {currentView === 'otp' && (
            <div className="login-content">
              <button 
                className="back-button-modern" 
                onClick={() => {
                  setCurrentView('login');
                  setOtp(['', '', '', '', '', '']);
                  setError('');
                }}
                disabled={loading}
              >
                ← Back
              </button>

              <div className="login-header-modern">
                <div className="icon-circle-modern">🔒</div>
                <h2>OTP Verification</h2>
                <p>Enter the 6-digit code sent to<br/><strong>{email}</strong></p>
              </div>

              <form className="otp-form-modern" onSubmit={handleOTPSubmit}>
                <div className="otp-inputs-modern" onPaste={handleOTPPaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      id={`otp-${index}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOTPChange(index, e.target.value)}
                      onKeyDown={(e) => handleOTPKeyDown(index, e)}
                      disabled={loading}
                      className="otp-input-modern"
                      autoComplete="off"
                      autoFocus={index === 0}
                    />
                  ))}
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

                <button 
                  type="submit" 
                  className="btn-primary-modern" 
                  disabled={loading || otp.some(d => !d)}
                >
                  {loading ? 'Verifying...' : 'Verify'}
                </button>

                <div className="resend-otp-modern">
                  <p>Didn't receive the code?</p>
                  <button 
                    type="button" 
                    onClick={handleResendOTP} 
                    disabled={loading}
                    className="resend-button-modern"
                  >
                    Resend code
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* FORGOT PASSWORD VIEW */}
          {currentView === 'forgot' && (
            <div className="login-content">
              <button 
                className="back-button-modern" 
                onClick={() => {
                  setCurrentView('login');
                  setError('');
                }}
                disabled={loading}
              >
                ← Back
              </button>

              <div className="login-header-modern">
                <div className="icon-circle-modern">🔑</div>
                <h2>Forgot password?</h2>
                <p>Enter your email and we'll send you a link to reset your password</p>
              </div>

              <form className="login-form-modern" onSubmit={handleForgotPassword}>
                <div className="form-group-modern">
                  <label htmlFor="forgot-email">Email</label>
                  <input
                    id="forgot-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    disabled={loading}
                    required
                    autoComplete="email"
                    className="form-control-modern"
                  />
                </div>

                {error && (
                  <div className="error-message-modern">
                    <p>{error}</p>
                  </div>
                )}

                <button type="submit" className="btn-primary-modern" disabled={loading}>
                  {loading ? 'Sending...' : 'Send link'}
                </button>
              </form>
            </div>
          )}

          {/* RESET CONFIRMATION VIEW */}
          {currentView === 'reset' && (
            <div className="login-content">
              <div className="success-view-modern">
                <div className="icon-circle-modern success">✓</div>
                <h2>Email sent!</h2>
                <p>Check your mailbox at<br/><strong>{email}</strong><br/>to reset your password</p>
                <button 
                  className="btn-primary-modern" 
                  onClick={() => setCurrentView('login')}
                >
                  Back to login
                </button>
              </div>
            </div>
          )}

          {/* SUCCESS VIEW */}
          {currentView === 'success' && (
            <div className="login-content">
              <div className="success-view-modern">
                <div className="icon-circle-modern success bounce">✓</div>
                <h2>Login successful!</h2>
                <p>Redirecting to dashboard...</p>
                <div className="loading-spinner-modern"></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Login;