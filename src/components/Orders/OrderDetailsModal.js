import React, { useState, useEffect } from 'react';
import { 
  Close,
  Print,
  Download,
  Email,
  Phone,
  LocationOn,
  AttachMoney,
  ShoppingCart,
  LocalShipping,
  CalendarToday,
  Person,
  WaterDrop,
  Receipt
} from '@mui/icons-material';
import { orderService } from '../../services/api';
import './OrderDetailsModal.css';

const OrderDetailsModal = ({ order, onClose, onUpdateStatus, onAssignDelivery, onCancelOrder }) => {
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, [order]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await orderService.getOrderById(order.id);
      setOrderDetails(response.data?.data || order);
    } catch (error) {
      console.error('Error fetching order details:', error);
      setOrderDetails(order);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Non défini';
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'refunded': return 'info';
      default: return 'default';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendEmail = () => {
    // Implémenter l'envoi d'email
    alert('Fonctionnalité d\'envoi d\'email à implémenter');
  };

  if (loading || !orderDetails) {
    return (
      <div className="modal-overlay">
        <div className="order-details-modal">
          <div className="modal-loading">
            <WaterDrop className="spinner-icon" />
            <p>Chargement des détails...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay">
      <div className="order-details-modal">
        <div className="modal-header">
          <div className="modal-title">
            <Receipt />
            <div>
              <h2>Détails de la Commande</h2>
              <p className="order-number">#{orderDetails.orderNumber}</p>
            </div>
          </div>
          <div className="modal-actions">
            <button className="btn-icon print" onClick={handlePrint} title="Imprimer">
              <Print />
            </button>
            <button className="btn-icon email" onClick={handleSendEmail} title="Envoyer par email">
              <Email />
            </button>
            <button className="close-btn" onClick={onClose}>
              <Close />
            </button>
          </div>
        </div>

        <div className="modal-content">
          {/* Order Header */}
          <div className="order-header-section">
            <div className="order-status-badge">
              <span className={`status-dot status-${getStatusColor(orderDetails.status)}`}></span>
              <span className="status-text">Statut: {orderDetails.status}</span>
            </div>
            <div className="order-date">
              <CalendarToday />
              <span>Commandé le: {formatDate(orderDetails.createdAt)}</span>
            </div>
          </div>

          {/* Customer Info */}
          <div className="section">
            <h3><Person /> Informations Client</h3>
            <div className="customer-info-grid">
              <div className="info-item">
                <strong>Nom:</strong>
                <span>{orderDetails.customerName}</span>
              </div>
              <div className="info-item">
                <strong>Email:</strong>
                <span>
                  <Email /> {orderDetails.customerEmail}
                </span>
              </div>
              <div className="info-item">
                <strong>Téléphone:</strong>
                <span>
                  <Phone /> {orderDetails.customerPhone}
                </span>
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div className="section">
            <h3><LocalShipping /> Adresse de Livraison</h3>
            <div className="shipping-info">
              <div className="address">
                <LocationOn />
                <div>
                  <p><strong>Adresse:</strong> {orderDetails.deliveryAddress}</p>
                  <p><strong>Ville:</strong> {orderDetails.deliveryCity}</p>
                  {orderDetails.deliveryQuartier && (
                    <p><strong>Quartier:</strong> {orderDetails.deliveryQuartier}</p>
                  )}
                  <p><strong>Pays:</strong> {orderDetails.deliveryCountry || 'Tchad'}</p>
                </div>
              </div>
              {orderDetails.deliveryInstructions && (
                <div className="instructions">
                  <strong>Instructions:</strong>
                  <p>{orderDetails.deliveryInstructions}</p>
                </div>
              )}
            </div>
          </div>

          {/* Order Items */}
          <div className="section">
            <h3><ShoppingCart /> Produits Commandés</h3>
            <div className="order-items">
              <table>
                <thead>
                  <tr>
                    <th>Produit</th>
                    <th>Prix Unitaire</th>
                    <th>Quantité</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {orderDetails.orderItems && orderDetails.orderItems.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <div className="product-info">
                          {item.productImageUrl ? (
                            <img src={item.productImageUrl} alt={item.productName} />
                          ) : (
                            <div className="product-icon">
                              <WaterDrop />
                            </div>
                          )}
                          <div>
                            <strong>{item.productName}</strong>
                            <p className="sku">SKU: {item.productSku}</p>
                            {item.productVolume && (
                              <p className="volume">Volume: {item.productVolume}L</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>{formatCurrency(item.unitPrice)}</td>
                      <td>{item.quantity}</td>
                      <td><strong>{formatCurrency(item.totalPrice)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order Summary */}
          <div className="section">
            <h3><AttachMoney /> Résumé de la Commande</h3>
            <div className="order-summary">
              <div className="summary-row">
                <span>Sous-total:</span>
                <span>{formatCurrency(orderDetails.subtotal)}</span>
              </div>
              <div className="summary-row">
                <span>Frais de livraison:</span>
                <span>{formatCurrency(orderDetails.shippingCost || 0)}</span>
              </div>
              {orderDetails.taxAmount > 0 && (
                <div className="summary-row">
                  <span>Taxes:</span>
                  <span>{formatCurrency(orderDetails.taxAmount)}</span>
                </div>
              )}
              {orderDetails.discountAmount > 0 && (
                <div className="summary-row discount">
                  <span>Réduction:</span>
                  <span>-{formatCurrency(orderDetails.discountAmount)}</span>
                </div>
              )}
              <div className="summary-row total">
                <span><strong>Total:</strong></span>
                <span><strong>{formatCurrency(orderDetails.totalAmount)}</strong></span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="section">
            <h3>Informations de Paiement</h3>
            <div className="payment-info-grid">
              <div className="info-item">
                <strong>Méthode:</strong>
                <span>{orderDetails.paymentMethod}</span>
              </div>
              <div className="info-item">
                <strong>Statut:</strong>
                <span className={`payment-status payment-${getPaymentStatusColor(orderDetails.paymentStatus)}`}>
                  {orderDetails.paymentStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Delivery Info */}
          {orderDetails.deliveryPersonName && (
            <div className="section">
              <h3>Informations Livraison</h3>
              <div className="delivery-info">
                <div className="info-item">
                  <strong>Livreur:</strong>
                  <span>{orderDetails.deliveryPersonName}</span>
                </div>
                {orderDetails.deliveredAt && (
                  <div className="info-item">
                    <strong>Livrée le:</strong>
                    <span>{formatDate(orderDetails.deliveredAt)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notes */}
          {orderDetails.notes && (
            <div className="section">
              <h3>Notes</h3>
              <div className="notes">
                <p>{orderDetails.notes}</p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Actions */}
        <div className="modal-footer">
          <div className="footer-actions">
            <button className="btn btn-outline" onClick={onClose}>
              Fermer
            </button>
            
            {orderDetails.status === 'pending' && (
              <>
                <button className="btn btn-primary" onClick={onUpdateStatus}>
                  Mettre à jour statut
                </button>
                <button className="btn btn-secondary" onClick={onAssignDelivery}>
                  Assigner livreur
                </button>
              </>
            )}
            
            {['pending', 'confirmed', 'processing'].includes(orderDetails.status) && (
              <button className="btn btn-warning" onClick={onCancelOrder}>
                Annuler commande
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailsModal;