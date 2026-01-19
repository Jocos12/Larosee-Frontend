import React from 'react';
import { WaterDrop } from '@mui/icons-material';
import './LoadingSpinner.css';

const LoadingSpinner = ({ size = 'medium', text = 'Chargement...' }) => {
  const sizes = {
    small: { icon: '1.5rem', text: '0.85rem' },
    medium: { icon: '3rem', text: '0.9rem' },
    large: { icon: '5rem', text: '1rem' }
  };

  const currentSize = sizes[size] || sizes.medium;

  return (
    <div className="loading-spinner-container">
      <div className="loading-spinner">
        <WaterDrop 
          className="spinner-icon" 
          style={{ fontSize: currentSize.icon }}
        />
        {text && (
          <p className="loading-text" style={{ fontSize: currentSize.text }}>
            {text}
          </p>
        )}
      </div>
    </div>
  );
};

export default LoadingSpinner;