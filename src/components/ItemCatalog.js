import React, { useState, useMemo } from 'react';
import { itemCatalog, categories } from '../data/itemCatalog';

const ItemCatalog = ({ onAddToList, shoppingList }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name'); // name, price, category

  const isItemInList = (itemName) => {
    return shoppingList.some(listItem => 
      listItem.name.toLowerCase() === itemName.toLowerCase()
    );
  };

  const filteredAndSortedItems = useMemo(() => {
    let filtered = itemCatalog;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item => 
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query)
      );
    }

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price;
        case 'category':
          return a.category.localeCompare(b.category) || a.name.localeCompare(b.name);
        case 'name':
        default:
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }, [selectedCategory, searchQuery, sortBy]);

  const handleAddToList = (item) => {
    onAddToList(item.name, 1);
  };

  return (
    <div className="item-catalog">
      <div className="catalog-header">
        <h2>
          <i className="fas fa-store"></i>
          Browse Items ({filteredAndSortedItems.length} items)
        </h2>
        
        <div className="catalog-controls">
          <div className="search-box">
            <i className="fas fa-search"></i>
            <input
              type="text"
              placeholder="Search items..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
          
          <div className="sort-controls">
            <label>Sort by:</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="category">Category</option>
            </select>
          </div>
        </div>
      </div>

      <div className="category-tabs">
        <button 
          className={`category-tab ${selectedCategory === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          <i className="fas fa-th-large"></i>
          All Items
        </button>
        
        {categories.map(category => {
          const itemCount = itemCatalog.filter(item => item.category === category.id).length;
          return (
            <button 
              key={category.id}
              className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.id)}
            >
              <span className="category-icon">{category.icon}</span>
              {category.name}
              <span className="item-count">({itemCount})</span>
            </button>
          );
        })}
      </div>

      <div className="catalog-grid">
        {filteredAndSortedItems.map(item => {
          const inList = isItemInList(item.name);
          
          return (
            <div 
              key={item.id} 
              className={`catalog-item ${inList ? 'in-list' : ''}`}
            >
              <div className="catalog-item-icon">
                {item.icon}
              </div>
              
              <div className="catalog-item-name">
                {item.name}
              </div>
              
              <div className="catalog-item-price">
                ${item.price.toFixed(2)}
              </div>
              
              <div className="catalog-item-category">
                {item.category.replace('-', ' ')}
              </div>
              
              <button 
                className="add-to-list-btn"
                onClick={() => handleAddToList(item)}
                disabled={inList}
              >
                {inList ? (
                  <>
                    <i className="fas fa-check"></i>
                    In List
                  </>
                ) : (
                  <>
                    <i className="fas fa-plus"></i>
                    Add to List
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
      
      {filteredAndSortedItems.length === 0 && (
        <div className="no-items">
          <i className="fas fa-search" style={{ fontSize: '3rem', color: '#cbd5e0', marginBottom: '1rem' }}></i>
          <p>No items found</p>
          <p>Try adjusting your search or category filter</p>
        </div>
      )}
    </div>
  );
};

export default ItemCatalog;