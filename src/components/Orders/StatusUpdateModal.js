import React, { useState } from 'react';
import { 
  Close,
  Save,
  Update,
  WaterDrop
} from '@mui/icons-material';
import { orderService } from '../../services/api';
import './StatusUpdateModal.css';

const StatusUpdateModal = ({ order, onClose, onSuccess }) => {
  const [status, setStatus] = useState(order.status);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const statusOptions = [
    { value: 'pending', label: 'En attente', color: 'warning' },
    { value: 'confirmed', label: 'Confirmée', color: 'info' },
    { value: 'processing', label: 'En traitement', color: 'primary' },
    { value: 'shipped', label: 'Expédiée', color: 'secondary' },
    { value: 'delivered', label: 'Livrée', color: 'success' },
    { value: 'cancelled', label: 'Annulée', color: 'error' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (status === order.status && !notes) {
      onClose();
      return;
    }

    setLoading(true);
    
    try {
      const updateDTO = {
        status: status,
        notes: notes || undefined
      };

      await orderService.updateOrderStatus(order.id, updateDTO);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error updating order status:', error);
      setError(error.response?.data?.message || 'Erreur lors de la mise à jour du statut');
    } finally {
      setLoading(false);
    }
  };

  const getNextStatuses = (currentStatus) => {
    const statusFlow = {
      'pending': ['confirmed', 'cancelled'],
      'confirmed': ['processing', 'cancelled'],
      'processing': ['shipped', 'cancelled'],
      'shipped': ['delivered'],
      'delivered': [],
      'cancelled': []
    };
    return statusFlow[currentStatus] || [];
  };

  const nextStatuses = getNextStatuses(order.status);
  const availableStatuses = statusOptions.filter(option => 
    nextStatuses.includes(option.value) || option.value === order.status
  );

  return (
    <div className="modal-overlay">
      <div className="status-update-modal">
        <div className="modal-header">
          <div className="modal-title">
            <Update />
            <div>
              <h2>Mettre à jour le statut</h2>
              <p>Commande #{order.orderNumber}</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="status-form">
          <div className="current-status">
            <div className="status-label">Statut actuel:</div>
            <div className={`current-status-badge status-${statusOptions.find(s => s.value === order.status)?.color}`}>
              {statusOptions.find(s => s.value === order.status)?.label}
            </div>
          </div>

          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          <div className="form-group">
            <label>Nouveau statut *</label>
            <div className="status-options">
              {availableStatuses.map((option) => (
                <label 
                  key={option.value}
                  className={`status-option ${status === option.value ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="status"
                    value={option.value}
                    checked={status === option.value}
                    onChange={(e) => setStatus(e.target.value)}
                  />
                  <span className={`status-dot status-${option.color}`}></span>
                  <span className="status-text">{option.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Notes (optionnel)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ajouter des notes pour cette mise à jour..."
              rows={4}
            />
            <small className="hint">
              Ces notes seront ajoutées à l'historique de la commande
            </small>
          </div>

          <div className="status-changes">
            <h4>Changements:</h4>
            <ul>
              {status === 'confirmed' && (
                <li>La commande sera marquée comme confirmée</li>
              )}
              {status === 'processing' && (
                <li>La commande sera en cours de traitement</li>
              )}
              {status === 'shipped' && (
                <li>La commande sera marquée comme expédiée</li>
              )}
              {status === 'delivered' && (
                <li>La commande sera marquée comme livrée</li>
              )}
              {status === 'cancelled' && (
                <li>La commande sera annulée</li>
              )}
            </ul>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <WaterDrop className="spinner-icon" /> Mise à jour...
                </>
              ) : (
                <>
                  <Save /> Mettre à jour
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StatusUpdateModal;