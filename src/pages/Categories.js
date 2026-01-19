// src/pages/Categories.js
import React, { useState, useEffect } from 'react';
import { 
  Add, 
  Edit, 
  Delete, 
  Folder,
  ExpandMore,
  ExpandLess,
  WaterDrop
} from '@mui/icons-material';
import { categoryService } from '../services/api';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import DeleteConfirmation from '../components/Common/DeleteConfirmation';
import CategoryModal from '../components/Categories/CategoryModal';
import './Categories.css';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [modalMode, setModalMode] = useState('create');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryService.getAllCategories();
      setCategories(response.data?.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleCategory = (categoryId) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const getSubcategories = (parentId) => {
    return categories.filter(cat => cat.parentCategory?.id === parentId);
  };

  const getParentCategories = () => {
    return categories.filter(cat => !cat.parentCategory);
  };

  const handleCreate = () => {
    setSelectedCategory(null);
    setModalMode('create');
    setShowModal(true);
  };

  const handleEdit = (category) => {
    setSelectedCategory(category);
    setModalMode('edit');
    setShowModal(true);
  };

  const handleDelete = (category) => {
    setSelectedCategory(category);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await categoryService.deleteCategory(selectedCategory.id);
      fetchCategories();
      setShowDeleteModal(false);
      setSelectedCategory(null);
    } catch (error) {
      console.error('Error deleting category:', error);
    }
  };

  const renderCategoryTree = (parentCategories, level = 0) => {
    return parentCategories.map(category => {
      const subcategories = getSubcategories(category.id);
      const isExpanded = expandedCategories.includes(category.id);
      const hasChildren = subcategories.length > 0;

      return (
        <React.Fragment key={category.id}>
          <tr className={`category-row level-${level}`}>
            <td>
              <div className="category-cell">
                <div 
                  className="expand-toggle"
                  onClick={() => hasChildren && toggleCategory(category.id)}
                  style={{ paddingLeft: `${level * 20}px` }}
                >
                  {hasChildren ? (
                    isExpanded ? <ExpandLess /> : <ExpandMore />
                  ) : (
                    <span style={{ width: '24px' }}></span>
                  )}
                </div>
                <div className="category-icon">
                  <Folder />
                </div>
                <div className="category-info">
                  <h4>{category.name}</h4>
                  <p className="category-slug">{category.slug}</p>
                </div>
              </div>
            </td>
            <td>{category.products?.length || 0} produits</td>
            <td>
              <span className={`status-badge ${category.isActive ? 'active' : 'inactive'}`}>
                {category.isActive ? 'Actif' : 'Inactif'}
              </span>
            </td>
            <td>{new Date(category.createdAt).toLocaleDateString()}</td>
            <td>
              <div className="action-buttons">
                <button 
                  className="btn-icon edit"
                  onClick={() => handleEdit(category)}
                  title="Modifier"
                >
                  <Edit />
                </button>
                <button 
                  className="btn-icon delete"
                  onClick={() => handleDelete(category)}
                  title="Supprimer"
                >
                  <Delete />
                </button>
              </div>
            </td>
          </tr>
          {isExpanded && hasChildren && (
            <tr>
              <td colSpan="5">
                <div className="subcategories-container">
                  {renderCategoryTree(subcategories, level + 1)}
                </div>
              </td>
            </tr>
          )}
        </React.Fragment>
      );
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="categories-page">
      <div className="page-header">
        <div className="header-left">
          <h1>Catégories</h1>
          <p>Organisez vos produits d'eau minérale</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={handleCreate}>
            <Add /> Ajouter Catégorie
          </button>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="empty-state">
          <WaterDrop className="empty-icon" />
          <h3>Aucune catégorie</h3>
          <p>Commencez par créer votre première catégorie</p>
          <button className="btn btn-primary" onClick={handleCreate}>
            <Add /> Créer Catégorie
          </button>
        </div>
      ) : (
        <div className="categories-table">
          <table>
            <thead>
              <tr>
                <th>Catégorie</th>
                <th>Produits</th>
                <th>Statut</th>
                <th>Créée le</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {renderCategoryTree(getParentCategories())}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <CategoryModal
          category={selectedCategory}
          mode={modalMode}
          categories={categories}
          onClose={() => setShowModal(false)}
          onSave={fetchCategories}
        />
      )}

      {showDeleteModal && (
        <DeleteConfirmation
          title="Supprimer Catégorie"
          message={`Êtes-vous sûr de vouloir supprimer "${selectedCategory?.name}" ? Cette catégorie contient ${selectedCategory?.products?.length || 0} produit(s).`}
          onConfirm={confirmDelete}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}
    </div>
  );
};

export default Categories;