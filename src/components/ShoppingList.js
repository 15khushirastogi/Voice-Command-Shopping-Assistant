import React, { useState } from 'react';
import { itemCatalog } from '../data/itemCatalog';

const ShoppingList = ({ items, onRemove, onUpdateQuantity, onToggleComplete }) => {
  const [filter, setFilter] = useState('all'); // all, active, completed
  const [categoryFilter, setCategoryFilter] = useState('all');

  const getItemPrice = (itemName) => {
    const catalogItem = itemCatalog.find(cat => 
      cat.name.toLowerCase() === itemName.toLowerCase()
    );
    return catalogItem ? catalogItem.price : 0;
  };

  const getItemIcon = (itemName) => {
    const catalogItem = itemCatalog.find(cat => 
      cat.name.toLowerCase() === itemName.toLowerCase()
    );
    return catalogItem ? catalogItem.icon : '📦';
  };

  const filteredItems = items.filter(item => {
    const statusMatch = filter === 'all' || 
      (filter === 'active' && !item.completed) ||
      (filter === 'completed' && item.completed);
    
    const categoryMatch = categoryFilter === 'all' || item.category === categoryFilter;
    
    return statusMatch && categoryMatch;
  });

  const categories = [...new Set(items.map(item => item.category))];

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const completedItems = items.filter(item => item.completed).reduce((sum, item) => sum + item.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="shopping-list">
        <h2>
          <i className="fas fa-shopping-cart"></i>
          Shopping List
        </h2>
        <div className="empty-list">
          <i className="fas fa-cart-plus" style={{ fontSize: '3rem', color: '#cbd5e0', marginBottom: '1rem' }}></i>
          <p>Your shopping list is empty</p>
          <p>Use voice commands or browse items to add products</p>
        </div>
      </div>
    );
  }

  return (
    <div className="shopping-list">
      <div className="list-header">
        <h2>
          <i className="fas fa-shopping-cart"></i>
          Shopping List ({totalItems} items)
        </h2>
        
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ 
              width: `${totalItems > 0 ? (completedItems / totalItems) * 100 : 0}%`,
              background: 'linear-gradient(90deg, #48bb78, #38a169)'
            }}
          ></div>
        </div>
        
        <p className="progress-text">
          {completedItems} of {totalItems} items completed
        </p>
      </div>

      <div className="list-filters">
        <div className="status-filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({items.length})
          </button>
          <button 
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active ({items.filter(item => !item.completed).length})
          </button>
          <button 
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Done ({items.filter(item => item.completed).length})
          </button>
        </div>
        
        {categories.length > 1 && (
          <div className="category-filters">
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="category-select"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="list-items">
        {filteredItems.map(item => {
          const itemPrice = getItemPrice(item.name);
          const itemIcon = getItemIcon(item.name);
          const totalItemPrice = itemPrice * item.quantity;
          
          return (
            <div key={item.id} className={`list-item ${item.completed ? 'completed' : ''}`}>
              <div className="item-info">
                <input
                  type="checkbox"
                  className="item-checkbox"
                  checked={item.completed}
                  onChange={() => onToggleComplete(item.id)}
                />
                
                <div className="item-icon">
                  {itemIcon}
                </div>
                
                <div className="item-details">
                  <div className="item-name">{item.name}</div>
                  <div className="item-category">{item.category}</div>
                  {itemPrice > 0 && (
                    <div className="item-price">
                      ${itemPrice.toFixed(2)} each
                      {item.quantity > 1 && (
                        <span className="total-item-price">
                          {' '}• Total: ${totalItemPrice.toFixed(2)}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="item-controls">
                <div className="quantity-controls">
                  <button 
                    className="quantity-btn"
                    onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    <i className="fas fa-minus"></i>
                  </button>
                  
                  <span className="quantity-display">{item.quantity}</span>
                  
                  <button 
                    className="quantity-btn"
                    onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                  >
                    <i className="fas fa-plus"></i>
                  </button>
                </div>
                
                <button 
                  className="remove-btn"
                  onClick={() => onRemove(item.id)}
                  title="Remove item"
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredItems.length === 0 && items.length > 0 && (
        <div className="no-filtered-items">
          <p>No items match the current filter</p>
        </div>
      )}
    </div>
  );
};

export default ShoppingList;