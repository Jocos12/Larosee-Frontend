import React from 'react';
import { Warning } from '@mui/icons-material';
import './DeleteConfirmation.css';

const DeleteConfirmation = ({ title, message, onConfirm, onCancel }) => {
  return (
    <div className="modal-overlay">
      <div className="delete-modal">
        <div className="delete-header">
          <Warning className="warning-icon" />
          <h3>{title || 'Confirmer la suppression'}</h3>
        </div>
        
        <div className="delete-content">
          <p>{message}</p>
        </div>
        
        <div className="delete-actions">
          <button className="btn btn-outline" onClick={onCancel}>
            Annuler
          </button>
          <button className="btn btn-danger" onClick={onConfirm}>
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmation;