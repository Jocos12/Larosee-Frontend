// src/components/Categories/CategoryModal.js
import React, { useState, useEffect } from 'react';
import { Close, Save, Category as CategoryIcon } from '@mui/icons-material';
import { categoryService } from '../../services/api';
import './CategoryModal.css';

const CategoryModal = ({ category, mode, categories, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    imageUrl: '',
    displayOrder: 0,
    isActive: true,
    parentCategoryId: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (category && mode === 'edit') {
      setFormData({
        name: category.name || '',
        slug: category.slug || '',
        description: category.description || '',
        imageUrl: category.imageUrl || '',
        displayOrder: category.displayOrder || 0,
        isActive: category.isActive !== undefined ? category.isActive : true,
        parentCategoryId: category.parentCategory?.id || null
      });
    }
  }, [category, mode]);

  const generateSlug = (name) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[àáâäã]/g, 'a')
      .replace(/[èéêë]/g, 'e')
      .replace(/[ìíîï]/g, 'i')
      .replace(/[òóôöõ]/g, 'o')
      .replace(/[ùúûü]/g, 'u')
      .replace(/[ç]/g, 'c')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description || null,
        imageUrl: formData.imageUrl || null,
        displayOrder: parseInt(formData.displayOrder) || 0,
        isActive: formData.isActive,
        parentCategoryId: formData.parentCategoryId || null
      };

      if (mode === 'edit') {
        await categoryService.updateCategory(category.id, payload);
      } else {
        await categoryService.createCategory(payload);
      }

      onSave();
      onClose();
    } catch (err) {
      console.error('Error saving category:', err);
      setError(err.response?.data?.error || 'Une erreur est survenue');
    } finally {
      setLoading(false);
    }
  };

  const parentCategories = categories.filter(cat => !cat.parentCategory);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="header-left">
            <CategoryIcon />
            <h2>{mode === 'edit' ? 'Modifier Catégorie' : 'Ajouter Catégorie'}</h2>
          </div>
          <button className="btn-close" onClick={onClose}>
            <Close />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="name">Nom de la catégorie *</label>
            <input
              id="name"
              type="text"
              value={formData.name}
              onChange={handleNameChange}
              required
              placeholder="Ex: Eaux Gazeuses"
            />
          </div>

          <div className="form-group">
            <label htmlFor="slug">Slug *</label>
            <input
              id="slug"
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              required
              placeholder="eaux-gazeuses"
            />
            <small>URL-friendly version du nom (généré automatiquement)</small>
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              placeholder="Description de la catégorie..."
            />
          </div>

          <div className="form-group">
            <label htmlFor="imageUrl">URL de l'image</label>
            <input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="parentCategory">Catégorie parente</label>
              <select
                id="parentCategory"
                value={formData.parentCategoryId || ''}
                onChange={(e) => setFormData({ 
                  ...formData, 
                  parentCategoryId: e.target.value ? parseInt(e.target.value) : null 
                })}
              >
                <option value="">Aucune (catégorie principale)</option>
                {parentCategories
                  .filter(cat => cat.id !== category?.id)
                  .map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))
                }
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="displayOrder">Ordre d'affichage</label>
              <input
                id="displayOrder"
                type="number"
                value={formData.displayOrder}
                onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              />
              <span>Catégorie active</span>
            </label>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save />
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CategoryModal;