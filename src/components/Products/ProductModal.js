import React, { useState, useEffect } from 'react';
import { 
  Close,
  Save,
  Upload,
  WaterDrop
} from '@mui/icons-material';
import { productService } from '../../services/api';
import './ProductModal.css';

const ProductModal = ({ product, mode, categories, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    price: '',
    volume: '',
    stock: '',
    categoryId: '',
    packagingType: '',
    bottlesPerPack: '',
    brand: '',
    isAvailable: true,
    isFeatured: false,
    imageUrl: '',
    // Mineral composition
    calcium: '',
    magnesium: '',
    sodium: '',
    potassium: '',
    ph: '',
    tds: '',
    // Certification
    certificationNumber: '',
    certificationDate: '',
    laboratoryName: ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (product && mode !== 'create') {
      setFormData({
        sku: product.sku || '',
        name: product.name || '',
        description: product.description || '',
        price: product.price || '',
        volume: product.volume || '',
        stock: product.stock || '',
        categoryId: product.category?.id || '',
        packagingType: product.packagingType || '',
        bottlesPerPack: product.bottlesPerPack || '',
        brand: product.brand || '',
        isAvailable: product.isAvailable || true,
        isFeatured: product.isFeatured || false,
        imageUrl: product.imageUrl || '',
        calcium: product.calcium || '',
        magnesium: product.magnesium || '',
        sodium: product.sodium || '',
        potassium: product.potassium || '',
        ph: product.ph || '',
        tds: product.tds || '',
        certificationNumber: product.certificationNumber || '',
        certificationDate: product.certificationDate || '',
        laboratoryName: product.laboratoryName || ''
      });
    }
  }, [product, mode]);

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.sku.trim()) newErrors.sku = 'SKU requis';
    if (!formData.name.trim()) newErrors.name = 'Nom requis';
    if (!formData.price || parseFloat(formData.price) <= 0) newErrors.price = 'Prix invalide';
    if (!formData.stock || parseInt(formData.stock) < 0) newErrors.stock = 'Stock invalide';
    if (!formData.volume || parseFloat(formData.volume) <= 0) newErrors.volume = 'Volume invalide';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        volume: parseFloat(formData.volume),
        stock: parseInt(formData.stock),
        bottlesPerPack: formData.bottlesPerPack ? parseInt(formData.bottlesPerPack) : null,
        calcium: formData.calcium ? parseFloat(formData.calcium) : null,
        magnesium: formData.magnesium ? parseFloat(formData.magnesium) : null,
        sodium: formData.sodium ? parseFloat(formData.sodium) : null,
        potassium: formData.potassium ? parseFloat(formData.potassium) : null,
        ph: formData.ph ? parseFloat(formData.ph) : null,
        tds: formData.tds ? parseFloat(formData.tds) : null,
        categoryId: formData.categoryId || null
      };

      if (mode === 'create') {
        await productService.createProduct(productData);
      } else if (mode === 'edit') {
        await productService.updateProduct(product.id, productData);
      }
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Erreur lors de la sauvegarde du produit');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // In a real app, you would upload to a server
      // For now, create a local URL
      const imageUrl = URL.createObjectURL(file);
      setFormData(prev => ({ ...prev, imageUrl }));
    }
  };

  const getTitle = () => {
    switch (mode) {
      case 'create': return 'Ajouter un Produit';
      case 'edit': return 'Modifier le Produit';
      case 'view': return 'Détails du Produit';
      default: return 'Produit';
    }
  };

  return (
    <div className="modal-overlay">
      <div className="product-modal">
        <div className="modal-header">
          <div className="modal-title">
            <WaterDrop />
            <h2>{getTitle()}</h2>
          </div>
          <button className="close-btn" onClick={onClose}>
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          <div className="form-scroll">
            {/* Basic Information */}
            <div className="form-section">
              <h3>Informations de Base</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>SKU *</label>
                  <input
                    type="text"
                    name="sku"
                    value={formData.sku}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    className={errors.sku ? 'error' : ''}
                  />
                  {errors.sku && <span className="error-text">{errors.sku}</span>}
                </div>
                
                <div className="form-group">
                  <label>Nom *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    className={errors.name ? 'error' : ''}
                  />
                  {errors.name && <span className="error-text">{errors.name}</span>}
                </div>
                
                <div className="form-group">
                  <label>Catégorie</label>
                  <select
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  >
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Marque</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  disabled={mode === 'view'}
                  rows={3}
                />
              </div>
            </div>

            {/* Pricing & Stock */}
            <div className="form-section">
              <h3>Prix et Stock</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Prix (FCFA) *</label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    step="0.01"
                    min="0"
                    className={errors.price ? 'error' : ''}
                  />
                  {errors.price && <span className="error-text">{errors.price}</span>}
                </div>
                
                <div className="form-group">
                  <label>Volume (L) *</label>
                  <input
                    type="number"
                    name="volume"
                    value={formData.volume}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    step="0.1"
                    min="0"
                    className={errors.volume ? 'error' : ''}
                  />
                  {errors.volume && <span className="error-text">{errors.volume}</span>}
                </div>
                
                <div className="form-group">
                  <label>Stock *</label>
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    min="0"
                    className={errors.stock ? 'error' : ''}
                  />
                  {errors.stock && <span className="error-text">{errors.stock}</span>}
                </div>
              </div>
            </div>

            {/* Packaging */}
            <div className="form-section">
              <h3>Emballage</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Type d'emballage</label>
                  <select
                    name="packagingType"
                    value={formData.packagingType}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  >
                    <option value="">Sélectionner</option>
                    <option value="bottle">Bouteille</option>
                    <option value="pack">Pack</option>
                    <option value="box">Carton</option>
                    <option value="barrel">Bidon</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Bouteilles par pack</label>
                  <input
                    type="number"
                    name="bottlesPerPack"
                    value={formData.bottlesPerPack}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    min="1"
                  />
                </div>
              </div>
            </div>

            {/* Image Upload */}
            <div className="form-section">
              <h3>Image du Produit</h3>
              <div className="image-upload">
                <div className="image-preview">
                  {formData.imageUrl ? (
                    <img src={formData.imageUrl} alt="Preview" />
                  ) : (
                    <div className="image-placeholder">
                      <WaterDrop />
                      <p>Aucune image</p>
                    </div>
                  )}
                </div>
                {mode !== 'view' && (
                  <label className="upload-btn">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                    <Upload /> Choisir une image
                  </label>
                )}
              </div>
            </div>

            {/* Mineral Composition */}
            <div className="form-section">
              <h3>Composition Minérale (mg/L)</h3>
              <div className="form-grid">
                {['calcium', 'magnesium', 'sodium', 'potassium'].map(mineral => (
                  <div key={mineral} className="form-group">
                    <label>{mineral.charAt(0).toUpperCase() + mineral.slice(1)}</label>
                    <input
                      type="number"
                      name={mineral}
                      value={formData[mineral]}
                      onChange={handleChange}
                      disabled={mode === 'view'}
                      step="0.01"
                      min="0"
                    />
                  </div>
                ))}
                <div className="form-group">
                  <label>pH</label>
                  <input
                    type="number"
                    name="ph"
                    value={formData.ph}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    step="0.1"
                    min="0"
                    max="14"
                  />
                </div>
                <div className="form-group">
                  <label>TDS (mg/L)</label>
                  <input
                    type="number"
                    name="tds"
                    value={formData.tds}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>
            </div>

            {/* Certification */}
            <div className="form-section">
              <h3>Certification</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Numéro de certification</label>
                  <input
                    type="text"
                    name="certificationNumber"
                    value={formData.certificationNumber}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                </div>
                
                <div className="form-group">
                  <label>Date de certification</label>
                  <input
                    type="date"
                    name="certificationDate"
                    value={formData.certificationDate}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                </div>
                
                <div className="form-group">
                  <label>Laboratoire</label>
                  <input
                    type="text"
                    name="laboratoryName"
                    value={formData.laboratoryName}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className="form-section">
              <h3>Paramètres</h3>
              <div className="checkbox-group">
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="isAvailable"
                    checked={formData.isAvailable}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                  <span>Produit disponible</span>
                </label>
                
                <label className="checkbox">
                  <input
                    type="checkbox"
                    name="isFeatured"
                    checked={formData.isFeatured}
                    onChange={handleChange}
                    disabled={mode === 'view'}
                  />
                  <span>Mettre en vedette</span>
                </label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          {mode !== 'view' && (
            <div className="form-actions">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Enregistrement...' : (
                  <>
                    <Save /> {mode === 'create' ? 'Créer' : 'Mettre à jour'}
                  </>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default ProductModal;