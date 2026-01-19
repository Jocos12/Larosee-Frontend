// src/pages/customer/CustomerProfile.js
import React, { useState, useEffect } from 'react';
import CustomerLayout from './layouts/CustomerLayout';
import {
  User, Mail, Phone, MapPin, Save, Edit, Lock,
  Shield, Calendar, Globe, Camera, CheckCircle, AlertCircle
} from 'lucide-react';

const API_BASE_URL = 'http://localhost:8080/api';

const getAuthToken = () => {
  const token = localStorage.getItem('token') ||
    localStorage.getItem('authToken') ||
    sessionStorage.getItem('token') ||
    sessionStorage.getItem('authToken');
  return token;
};

const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  if (!user) return null;
  try {
    return JSON.parse(user);
  } catch {
    return null;
  }
};

const updateLocalUser = (updatedUser) => {
  const currentUser = getCurrentUser();
  const mergedUser = { ...currentUser, ...updatedUser };
  localStorage.setItem('user', JSON.stringify(mergedUser));
  return mergedUser;
};

const CustomerProfile = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [editMode, setEditMode] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  // Form data state
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: 'Tchad',
    zipCode: ''
  });

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = '/login';
      return;
    }
    setCurrentUser(user);
    
    // Charger les données du profil depuis l'API pour avoir les données complètes
    fetchUserProfile(user.id);
  }, []);





const fetchUserProfile = async (userId) => {
  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch user profile: ${response.status}`);
    }

    const result = await response.json();
    
    // Vérifier si la réponse a le format attendu
    let userData;
    if (result.success && result.data) {
      userData = result.data;
    } else if (result.id) {
      // Réponse directe sans wrapper
      userData = result;
    } else {
      throw new Error('Invalid response format');
    }
    
    // Mettre à jour le local storage avec les données fraîches
    updateLocalUser(userData);
    
    // Mettre à jour le state avec les données complètes
    setCurrentUser(userData);
    setFormData({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      email: userData.email || '',
      phone: userData.phone || '',
      address: userData.address || '',
      city: userData.city || '',
      country: userData.country || 'Tchad',
      zipCode: userData.zipCode || ''
    });
  } catch (error) {
    console.error('Error fetching user profile:', error);
    setMessage({
      type: 'error',
      text: 'Failed to load profile data. Using cached data.'
    });
    
    // Utiliser les données du localStorage comme fallback
    const cachedUser = getCurrentUser();
    if (cachedUser) {
      setFormData({
        firstName: cachedUser.firstName || '',
        lastName: cachedUser.lastName || '',
        email: cachedUser.email || '',
        phone: cachedUser.phone || '',
        address: cachedUser.address || '',
        city: cachedUser.city || '',
        country: cachedUser.country || 'Tchad',
        zipCode: cachedUser.zipCode || ''
      });
    }
  } finally {
    setLoading(false);
  }
};

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateProfileForm = () => {
    if (!formData.firstName.trim()) {
      setMessage({ type: 'error', text: 'First name is required' });
      return false;
    }
    if (!formData.lastName.trim()) {
      setMessage({ type: 'error', text: 'Last name is required' });
      return false;
    }
    if (!formData.email.trim()) {
      setMessage({ type: 'error', text: 'Email is required' });
      return false;
    }
    if (!/\S+@\S+\.\S+/.test(formData.email)) {
      setMessage({ type: 'error', text: 'Please enter a valid email address' });
      return false;
    }
    return true;
  };

  const validatePasswordForm = () => {
    if (!passwordForm.currentPassword.trim()) {
      setMessage({ type: 'error', text: 'Current password is required' });
      return false;
    }
    if (!passwordForm.newPassword.trim()) {
      setMessage({ type: 'error', text: 'New password is required' });
      return false;
    }
    if (passwordForm.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters' });
      return false;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: 'error', text: 'New passwords do not match' });
      return false;
    }
    return true;
  };




  const handleProfileSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateProfileForm()) {
    return;
  }

  setSaving(true);
  setMessage({ type: '', text: '' });

  try {
    const token = getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/users/${currentUser.id}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        zipCode: formData.zipCode
      })
    });

    if (response.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
      return;
    }

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Update failed');
    }

    const result = await response.json();
    
    // Handle response format (with or without wrapper)
    let updatedUser;
    if (result.success && result.data) {
      updatedUser = result.data;
    } else if (result.id) {
      updatedUser = result;
    } else {
      throw new Error('Invalid response format');
    }
    
    // Update local storage
    updateLocalUser(updatedUser);
    setCurrentUser(prev => ({ ...prev, ...updatedUser }));
    
    setEditMode(false);
    setMessage({
      type: 'success',
      text: 'Profile updated successfully!'
    });
    
    // Clear message after 5 seconds
    setTimeout(() => {
      setMessage({ type: '', text: '' });
    }, 5000);
    
  } catch (error) {
    console.error('Error updating profile:', error);
    setMessage({
      type: 'error',
      text: error.message || 'Failed to update profile. Please try again.'
    });
  } finally {
    setSaving(false);
  }
};

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    
    if (!validatePasswordForm()) {
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const token = getAuthToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await fetch(`${API_BASE_URL}/users/${currentUser.id}/change-password`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      if (response.status === 401) {
        localStorage.clear();
        window.location.href = '/login';
        return;
      }

      if (!response.ok) {
        if (response.status === 400) {
          setMessage({
            type: 'error',
            text: 'Current password is incorrect'
          });
        } else {
          const errorData = await response.text();
          throw new Error(`Password change failed: ${errorData}`);
        }
        return;
      }

      // Réinitialiser le formulaire
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setShowPasswordForm(false);
      
      setMessage({
        type: 'success',
        text: 'Password changed successfully!'
      });
      
      // Effacer le message après 5 secondes
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 5000);
      
    } catch (error) {
      console.error('Error changing password:', error);
      setMessage({
        type: 'error',
        text: error.message || 'Failed to change password. Please try again.'
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    // Réinitialiser les données du formulaire avec les données actuelles de l'utilisateur
    if (currentUser) {
      setFormData({
        firstName: currentUser.firstName || '',
        lastName: currentUser.lastName || '',
        email: currentUser.email || '',
        phone: currentUser.phone || '',
        address: currentUser.address || '',
        city: currentUser.city || '',
        country: currentUser.country || 'Tchad',
        zipCode: currentUser.zipCode || ''
      });
    }
    setEditMode(false);
    setMessage({ type: '', text: '' });
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <CustomerLayout activePage="profile">
        <div className="loading-container">
          <div className="water-spinner"></div>
          <p>Loading your profile...</p>
        </div>
      </CustomerLayout>
    );
  }

  return (
    <CustomerLayout activePage="profile">
      <div className="customer-profile">
        {/* Header */}
        <div className="profile-header">
          <div className="header-content">
            <h1 className="page-title">My Profile</h1>
            <p className="page-subtitle">Manage your personal information and account settings</p>
          </div>
          {!editMode && !showPasswordForm && (
            <button
              className="btn btn-edit"
              onClick={() => setEditMode(true)}
            >
              <Edit size={18} /> Edit Profile
            </button>
          )}
        </div>

        {/* Message Alert */}
        {message.text && (
          <div className={`message-alert ${message.type}`}>
            {message.type === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            <span>{message.text}</span>
          </div>
        )}

        <div className="profile-content">
          {/* Left Column - Profile Card */}
          <div className="profile-card">
            <div className="avatar-section">
              <div className="user-avatar-large">
                {currentUser?.firstName?.[0] || 'U'}{currentUser?.lastName?.[0] || ''}
              </div>
              <div className="avatar-info">
                <h2>{currentUser?.firstName} {currentUser?.lastName}</h2>
                <p className="user-email">{currentUser?.email}</p>
                <div className="user-status">
                  <div className="status-indicator active"></div>
                  <span>Active Account</span>
                </div>
              </div>
            </div>

            <div className="account-info">
              <div className="info-item">
                <Calendar size={18} />
                <div>
                  <span className="info-label">Member Since</span>
                  <span className="info-value">{formatDate(currentUser?.createdAt)}</span>
                </div>
              </div>
              <div className="info-item">
                <User size={18} />
                <div>
                  <span className="info-label">Account Type</span>
                  <span className="info-value">Customer</span>
                </div>
              </div>
              <div className="info-item">
                <Globe size={18} />
                <div>
                  <span className="info-label">Country</span>
                  <span className="info-value">{currentUser?.country || 'Tchad'}</span>
                </div>
              </div>
            </div>

            {!showPasswordForm && (
              <button
                className="btn btn-outline btn-block"
                onClick={() => setShowPasswordForm(true)}
              >
                <Lock size={18} /> Change Password
              </button>
            )}
          </div>

          {/* Right Column - Forms */}
          <div className="profile-forms">
            {showPasswordForm ? (
              <form className="password-form" onSubmit={handlePasswordSubmit}>
                <div className="form-header">
                  <h3>Change Password</h3>
                  <button
                    type="button"
                    className="btn-text"
                    onClick={() => setShowPasswordForm(false)}
                  >
                    Cancel
                  </button>
                </div>

                <div className="form-group">
                  <label>
                    <Lock size={16} /> Current Password *
                  </label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    required
                    disabled={saving}
                    placeholder="Enter your current password"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Shield size={16} /> New Password *
                  </label>
                  <input
                    type="password"
                    name="newPassword"
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    required
                    disabled={saving}
                    placeholder="Enter new password (min 6 characters)"
                  />
                </div>

                <div className="form-group">
                  <label>
                    <Shield size={16} /> Confirm New Password *
                  </label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    required
                    disabled={saving}
                    placeholder="Confirm your new password"
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowPasswordForm(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    {saving ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            ) : (
              <form className="profile-form" onSubmit={handleProfileSubmit}>
                <div className="form-header">
                  <h3>{editMode ? 'Edit Profile' : 'Personal Information'}</h3>
                  {editMode ? (
                    <div className="form-actions">
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={handleCancelEdit}
                        disabled={saving}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <div className="spinner-small"></div>
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save size={18} /> Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-edit"
                      onClick={() => setEditMode(true)}
                    >
                      <Edit size={18} /> Edit
                    </button>
                  )}
                </div>

                <div className="form-grid">
                  <div className="form-group">
                    <label>
                      <User size={16} /> First Name *
                    </label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <User size={16} /> Last Name *
                    </label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Mail size={16} /> Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Phone size={16} /> Phone Number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      placeholder="+235 XX XX XX XX"
                    />
                  </div>

                  <div className="form-group full-width">
                    <label>
                      <MapPin size={16} /> Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      placeholder="Enter your full address"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <MapPin size={16} /> City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      placeholder="e.g., N'Djamena"
                    />
                  </div>

                  <div className="form-group">
                    <label>
                      <Globe size={16} /> Country
                    </label>
                    <select
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                    >
                      <option value="Tchad">Tchad</option>
                      <option value="Cameroon">Cameroon</option>
                      <option value="Nigeria">Nigeria</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Zip/Postal Code</label>
                    <input
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      disabled={!editMode || saving}
                      placeholder="e.g., 12345"
                    />
                  </div>
                </div>

                {!editMode && (
                  <div className="account-security">
                    <h4>Account Security</h4>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setShowPasswordForm(true)}
                    >
                      <Lock size={18} /> Change Password
                    </button>
                  </div>
                )}
              </form>
            )}
          </div>
        </div>

        {/* Additional Info Card */}
        <div className="additional-info">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-card">
              <div className="info-icon">
                <Calendar size={24} />
              </div>
              <div>
                <div className="info-title">Last Login</div>
                <div className="info-value">
                  {currentUser?.lastLoginAt ? formatDate(currentUser.lastLoginAt) : 'Never'}
                </div>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <User size={24} />
              </div>
              <div>
                <div className="info-title">Account Status</div>
                <div className="info-value status-active">Active</div>
              </div>
            </div>
            <div className="info-card">
              <div className="info-icon">
                <Mail size={24} />
              </div>
              <div>
                <div className="info-title">Email Verified</div>
                <div className="info-value status-verified">Verified</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .customer-profile {
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Header Styles */
        .profile-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.1);
        }

        .header-content {
          flex: 1;
        }

        .page-title {
          font-size: 2.25rem;
          font-weight: 800;
          background: linear-gradient(135deg, #00A8E8 0%, #003459 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          margin-bottom: 0.5rem;
        }

        .page-subtitle {
          color: #64748b;
          font-size: 1.125rem;
        }

        /* Message Alert */
        .message-alert {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem 1.5rem;
          border-radius: 12px;
          margin-bottom: 2rem;
          font-weight: 500;
        }

        .message-alert.success {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .message-alert.error {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        /* Content Layout */
        .profile-content {
          display: grid;
          grid-template-columns: 350px 1fr;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        @media (max-width: 1024px) {
          .profile-content {
            grid-template-columns: 1fr;
          }
        }

        /* Profile Card */
        .profile-card {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          height: fit-content;
          position: sticky;
          top: 2rem;
        }

        .avatar-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          margin-bottom: 2rem;
          padding-bottom: 2rem;
          border-bottom: 1px solid rgba(0, 168, 232, 0.1);
        }

        .user-avatar-large {
          width: 120px;
          height: 120px;
          border-radius: 50%;
          background: linear-gradient(135deg, #00A8E8 0%, #003459 100%);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          border: 5px solid white;
          box-shadow: 0 8px 24px rgba(0, 168, 232, 0.25);
        }

        .avatar-info h2 {
          font-size: 1.5rem;
          color: #003459;
          margin-bottom: 0.5rem;
        }

        .user-email {
          color: #64748b;
          margin-bottom: 1rem;
        }

        .user-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-indicator.active {
          background: #10b981;
          box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.2);
        }

        /* Account Info */
        .account-info {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          margin-bottom: 2rem;
        }

        .info-item {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .info-item svg {
          color: #00A8E8;
          flex-shrink: 0;
        }

        .info-label {
          display: block;
          font-size: 0.85rem;
          color: #64748b;
          margin-bottom: 0.25rem;
        }

        .info-value {
          display: block;
          font-weight: 600;
          color: #003459;
        }

        /* Profile Forms */
        .profile-forms {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
        }

        .form-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          padding-bottom: 1.5rem;
          border-bottom: 2px solid rgba(0, 168, 232, 0.1);
        }

        .form-header h3 {
          font-size: 1.5rem;
          color: #003459;
          font-weight: 700;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1.5rem;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }

        .form-group label {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.75rem;
          color: #003459;
          font-weight: 600;
          font-size: 0.95rem;
        }

        .form-group label svg {
          color: #00A8E8;
        }

        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 1rem 1.25rem;
          border: 2px solid rgba(0, 168, 232, 0.2);
          border-radius: 12px;
          font-size: 1rem;
          background: white;
          color: #003459;
          transition: all 0.3s ease;
        }

        .form-group input:disabled,
        .form-group select:disabled {
          background: #f8fafc;
          color: #94a3b8;
          cursor: not-allowed;
        }

        .form-group input:focus,
        .form-group select:focus {
          outline: none;
          border-color: #00A8E8;
          box-shadow: 0 0 0 4px rgba(0, 168, 232, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        /* Buttons */
        .btn {
          padding: 0.875rem 1.75rem;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 1rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
        }

        .btn-primary {
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
        }

        .btn-outline {
          background: transparent;
          color: #007EA7;
          border: 2px solid #007EA7;
        }

        .btn-outline:hover:not(:disabled) {
          background: #007EA7;
          color: white;
          transform: translateY(-2px);
        }

        .btn-edit {
          background: linear-gradient(135deg, #00A8E8, #007EA7);
          color: white;
          border: none;
        }

        .btn-edit:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 24px rgba(0, 168, 232, 0.35);
        }

        .btn-text {
          background: none;
          border: none;
          color: #64748b;
          cursor: pointer;
          font-size: 1rem;
          transition: color 0.3s ease;
        }

        .btn-text:hover {
          color: #00A8E8;
        }

        .btn-block {
          width: 100%;
        }

        /* Account Security */
        .account-security {
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 2px solid rgba(0, 168, 232, 0.1);
        }

        .account-security h4 {
          font-size: 1.25rem;
          color: #003459;
          margin-bottom: 1rem;
        }

        /* Additional Info */
        .additional-info {
          background: white;
          border-radius: 20px;
          padding: 2rem;
          box-shadow: 0 6px 32px rgba(0, 168, 232, 0.12);
          margin-top: 2rem;
        }

        .additional-info h3 {
          font-size: 1.5rem;
          color: #003459;
          margin-bottom: 1.5rem;
          font-weight: 700;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
        }

        .info-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          background: #f8fafc;
          border-radius: 12px;
          border: 1px solid rgba(0, 168, 232, 0.1);
        }

        .info-icon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          background: linear-gradient(135deg, rgba(0, 168, 232, 0.1), rgba(0, 168, 232, 0.05));
          display: flex;
          align-items: center;
          justify-content: center;
          color: #00A8E8;
        }

        .info-title {
          font-size: 0.85rem;
          color: #64748b;
          margin-bottom: 0.25rem;
        }

        .info-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: #003459;
        }

        .status-active {
          color: #10b981;
        }

        .status-verified {
          color: #10b981;
        }

        /* Password Form */
        .password-form {
          max-width: 500px;
          margin: 0 auto;
        }

        /* Loading */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          gap: 1.5rem;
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

        .spinner-small {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top-color: white;
          border-radius: 50%;
          animation: rotate 1s linear infinite;
        }

        @keyframes rotate {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        /* Dark Theme Support */
        .app-container.dark .profile-card,
        .app-container.dark .profile-forms,
        .app-container.dark .additional-info {
          background: #003459;
          color: #F0F7FA;
        }

        .app-container.dark .page-subtitle,
        .app-container.dark .user-email,
        .app-container.dark .info-label,
        .app-container.dark .info-title {
          color: #cbd5e1;
        }

        .app-container.dark .form-group input,
        .app-container.dark .form-group select {
          background: #00171F;
          color: #F0F7FA;
          border-color: rgba(0, 168, 232, 0.3);
        }

        .app-container.dark .form-group input:disabled,
        .app-container.dark .form-group select:disabled {
          background: #0f172a;
          color: #94a3b8;
        }

        .app-container.dark .info-card {
          background: #00171F;
          border-color: rgba(0, 168, 232, 0.2);
        }
      `}</style>
    </CustomerLayout>
  );
};

export default CustomerProfile;