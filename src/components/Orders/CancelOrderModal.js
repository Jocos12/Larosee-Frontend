import React, { useState } from 'react';
import { 
  Close,
  Cancel,
  Warning,
  WaterDrop
} from '@mui/icons-material';
import { orderService } from '../../services/api';
import './CancelOrderModal.css';

const CancelOrderModal = ({ order, onClose, onSuccess }) => {
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cancelReasons = [
    'Client a annulé',
    'Produit non disponible',
    'Adresse invalide',
    'Problème de paiement',
    'Doublon de commande',
    'Délai de livraison trop long',
    'Autre'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!reason.trim()) {
      setError('Veuillez sélectionner une raison d\'annulation');
      return;
    }

    setLoading(true);
    
    try {
      const cancelDTO = {
        cancellationReason: reason
      };

      await orderService.cancelOrder(order.id, cancelDTO);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error cancelling order:', error);
      setError(error.response?.data?.message || 'Erreur lors de l\'annulation de la commande');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="cancel-order-modal">
        <div className="modal-header">
          <div className="modal-title">
            <Warning />
            <div>
              <h2>Annuler la commande</h2>
              <p>Commande #{order.orderNumber}</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="cancel-form">
          <div className="warning-message">
            <Warning className="warning-icon" />
            <p>
              Vous êtes sur le point d'annuler cette commande. Cette action ne peut pas être annulée.
              Le client sera notifié de l'annulation.
            </p>
          </div>

          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          <div className="order-summary">
            <h4>Résumé de la commande:</h4>
            <div className="summary-info">
              <div className="info-row">
                <span>Client:</span>
                <span>{order.customerName}</span>
              </div>
              <div className="info-row">
                <span>Montant:</span>
                <span>{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="info-row">
                <span>Statut actuel:</span>
                <span className={`status-badge status-${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
            </div>
          </div>

          <div className="form-group">
            <label>Raison de l'annulation *</label>
            <div className="reason-options">
              {cancelReasons.map((reasonOption, index) => (
                <label 
                  key={index}
                  className={`reason-option ${reason === reasonOption ? 'selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reasonOption}
                    checked={reason === reasonOption}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <span className="reason-text">{reasonOption}</span>
                </label>
              ))}
            </div>
          </div>

          {reason === 'Autre' && (
            <div className="form-group">
              <label>Précisez la raison *</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Décrivez la raison de l'annulation..."
                rows={3}
                required
              />
            </div>
          )}

          <div className="consequences">
            <h4>Conséquences de l'annulation:</h4>
            <ul>
              <li>La commande sera marquée comme annulée</li>
              <li>Le stock des produits sera restauré</li>
              <li>Le client recevra une notification d'annulation</li>
              <li>Si payée, la commande sera remboursée</li>
            </ul>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Retour
            </button>
            <button type="submit" className="btn btn-error" disabled={loading}>
              {loading ? (
                <>
                  <WaterDrop className="spinner-icon" /> Annulation...
                </>
              ) : (
                <>
                  <Cancel /> Confirmer l'annulation
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Helper functions
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'XAF',
    minimumFractionDigits: 0
  }).format(amount || 0);
};

const getStatusColor = (status) => {
  switch (status) {
    case 'pending': return 'warning';
    case 'confirmed': return 'info';
    case 'processing': return 'primary';
    case 'shipped': return 'secondary';
    case 'delivered': return 'success';
    case 'cancelled': return 'error';
    default: return 'default';
  }
};

export default CancelOrderModal;