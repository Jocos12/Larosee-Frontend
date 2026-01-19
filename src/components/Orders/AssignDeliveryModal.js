import React, { useState } from 'react';
import { 
  Close,
  Save,
  LocalShipping,
  Phone,
  Email,
  WaterDrop
} from '@mui/icons-material';
import { orderService } from '../../services/api';
import './AssignDeliveryModal.css';

const AssignDeliveryModal = ({ order, deliveryPersons, onClose, onSuccess }) => {
  const [selectedPersonId, setSelectedPersonId] = useState(order.deliveryPersonId || '');
  const [instructions, setInstructions] = useState(order.deliveryInstructions || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedPersonId) {
      setError('Veuillez sélectionner un livreur');
      return;
    }

    setLoading(true);
    
    try {
      const assignDTO = {
        deliveryPersonId: selectedPersonId
      };

      await orderService.assignDeliveryPerson(order.id, assignDTO);
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error assigning delivery person:', error);
      setError(error.response?.data?.message || 'Erreur lors de l\'assignation du livreur');
    } finally {
      setLoading(false);
    }
  };

  const getActiveDeliveryPersons = () => {
    return deliveryPersons.filter(person => person.isActive);
  };

  const activePersons = getActiveDeliveryPersons();

  return (
    <div className="modal-overlay">
      <div className="assign-delivery-modal">
        <div className="modal-header">
          <div className="modal-title">
            <LocalShipping />
            <div>
              <h2>Assigner un livreur</h2>
              <p>Commande #{order.orderNumber}</p>
            </div>
          </div>
          <button className="close-btn" onClick={onClose}>
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="assign-form">
          {error && (
            <div className="error-message">
              <p>{error}</p>
            </div>
          )}

          <div className="form-group">
            <label>Sélectionner un livreur *</label>
            {activePersons.length === 0 ? (
              <div className="no-delivery-persons">
                <p>Aucun livreur disponible. Veuillez d'abord créer un utilisateur avec le rôle "DELIVERY".</p>
              </div>
            ) : (
              <div className="delivery-persons-list">
                {activePersons.map((person) => (
                  <label 
                    key={person.id}
                    className={`delivery-person-option ${selectedPersonId === person.id ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="deliveryPerson"
                      value={person.id}
                      checked={selectedPersonId === person.id}
                      onChange={(e) => setSelectedPersonId(e.target.value)}
                    />
                    <div className="person-avatar">
                      {person.firstName?.charAt(0)}{person.lastName?.charAt(0)}
                    </div>
                    <div className="person-info">
                      <h4>{person.firstName} {person.lastName}</h4>
                      <div className="person-details">
                        <span><Email /> {person.email}</span>
                        {person.phone && <span><Phone /> {person.phone}</span>}
                      </div>
                      <div className="person-stats">
                        <span className="stat">
                          <LocalShipping /> 12 livraisons
                        </span>
                        <span className="stat rating">
                          ★ 4.5/5
                        </span>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Instructions supplémentaires (optionnel)</label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Ajouter des instructions spécifiques pour le livreur..."
              rows={3}
            />
          </div>

          <div className="order-summary">
            <h4>Résumé de la livraison:</h4>
            <div className="summary-info">
              <div className="info-row">
                <span>Client:</span>
                <span>{order.customerName}</span>
              </div>
              <div className="info-row">
                <span>Adresse:</span>
                <span>{order.deliveryAddress}, {order.deliveryCity}</span>
              </div>
              <div className="info-row">
                <span>Téléphone:</span>
                <span>{order.customerPhone}</span>
              </div>
              <div className="info-row">
                <span>Produits:</span>
                <span>{order.orderItems?.length || 0} article(s)</span>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button 
              type="submit" 
              className="btn btn-primary" 
              disabled={loading || activePersons.length === 0}
            >
              {loading ? (
                <>
                  <WaterDrop className="spinner-icon" /> Assignation...
                </>
              ) : (
                <>
                  <Save /> Assigner
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignDeliveryModal;