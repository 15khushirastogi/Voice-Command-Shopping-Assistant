import React, { useState, useEffect, useMemo } from 'react';
import { itemCatalog } from '../data/itemCatalog';

const SmartSuggestions = ({ shoppingList, onAddSuggestion }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionType, setSuggestionType] = useState('smart'); // smart, popular, seasonal, complementary

  // Popular items (mock data based on general shopping patterns)
  const popularItems = [
    'Milk', 'Bread', 'Eggs', 'Bananas', 'Chicken Breast', 
    'Rice', 'Apples', 'Cheese', 'Yogurt', 'Pasta'
  ];

  // Seasonal suggestions (mock data)
  const seasonalItems = {
    winter: ['Soup', 'Hot Chocolate', 'Oranges', 'Tea', 'Oats'],
    spring: ['Strawberries', 'Asparagus', 'Spinach', 'Peas', 'Lettuce'],
    summer: ['Watermelon', 'Ice Cream', 'Berries', 'Corn', 'Tomatoes'],
    fall: ['Pumpkin', 'Apples', 'Squash', 'Sweet Potatoes', 'Cinnamon']
  };

  // Item pairings (items that go well together)
  const itemPairings = {
    'Pasta': ['Tomatoes', 'Cheese', 'Ground Beef', 'Garlic'],
    'Bread': ['Butter', 'Milk', 'Eggs', 'Cheese'],
    'Chicken Breast': ['Rice', 'Broccoli', 'Potatoes', 'Carrots'],
    'Milk': ['Cereal', 'Cookies', 'Bread', 'Coffee'],
    'Eggs': ['Bread', 'Butter', 'Cheese', 'Milk'],
    'Rice': ['Chicken Breast', 'Soy Sauce', 'Vegetables', 'Garlic'],
    'Apples': ['Peanut Butter', 'Cinnamon', 'Oats', 'Yogurt'],
    'Bananas': ['Peanut Butter', 'Oats', 'Milk', 'Yogurt']
  };

  const getCurrentSeason = () => {
    const month = new Date().getMonth();
    if (month >= 2 && month <= 4) return 'spring';
    if (month >= 5 && month <= 7) return 'summer';
    if (month >= 8 && month <= 10) return 'fall';
    return 'winter';
  };

  const generateSmartSuggestions = useMemo(() => {
    const listItemNames = shoppingList.map(item => item.name.toLowerCase());
    const suggestions = [];

    switch (suggestionType) {
      case 'popular':
        // Suggest popular items not in list
        popularItems.forEach(itemName => {
          if (!listItemNames.includes(itemName.toLowerCase())) {
            const catalogItem = itemCatalog.find(cat => 
              cat.name.toLowerCase() === itemName.toLowerCase()
            );
            if (catalogItem) {
              suggestions.push({
                ...catalogItem,
                reason: 'Popular item',
                type: 'popular'
              });
            }
          }
        });
        break;

      case 'seasonal':
        // Suggest seasonal items
        const currentSeason = getCurrentSeason();
        const seasonItems = seasonalItems[currentSeason] || [];
        seasonItems.forEach(itemName => {
          if (!listItemNames.includes(itemName.toLowerCase())) {
            const catalogItem = itemCatalog.find(cat => 
              cat.name.toLowerCase().includes(itemName.toLowerCase())
            );
            if (catalogItem) {
              suggestions.push({
                ...catalogItem,
                reason: `${currentSeason.charAt(0).toUpperCase() + currentSeason.slice(1)} favorite`,
                type: 'seasonal'
              });
            }
          }
        });
        break;

      case 'complementary':
        // Suggest items that pair well with current list items
        shoppingList.forEach(listItem => {
          const pairings = itemPairings[listItem.name] || [];
          pairings.forEach(pairingName => {
            if (!listItemNames.includes(pairingName.toLowerCase())) {
              const catalogItem = itemCatalog.find(cat => 
                cat.name.toLowerCase().includes(pairingName.toLowerCase())
              );
              if (catalogItem) {
                suggestions.push({
                  ...catalogItem,
                  reason: `Goes well with ${listItem.name}`,
                  type: 'complementary'
                });
              }
            }
          });
        });
        break;

      case 'smart':
      default:
        // Mix of all suggestion types
        const smartSuggestions = [];
        
        // Add some popular items
        popularItems.slice(0, 3).forEach(itemName => {
          if (!listItemNames.includes(itemName.toLowerCase())) {
            const catalogItem = itemCatalog.find(cat => 
              cat.name.toLowerCase() === itemName.toLowerCase()
            );
            if (catalogItem) {
              smartSuggestions.push({
                ...catalogItem,
                reason: 'Frequently bought',
                type: 'smart'
              });
            }
          }
        });
        
        // Add complementary items
        if (shoppingList.length > 0) {
          const randomListItem = shoppingList[Math.floor(Math.random() * shoppingList.length)];
          const pairings = itemPairings[randomListItem.name] || [];
          pairings.slice(0, 2).forEach(pairingName => {
            if (!listItemNames.includes(pairingName.toLowerCase())) {
              const catalogItem = itemCatalog.find(cat => 
                cat.name.toLowerCase().includes(pairingName.toLowerCase())
              );
              if (catalogItem) {
                smartSuggestions.push({
                  ...catalogItem,
                  reason: `Pairs with ${randomListItem.name}`,
                  type: 'smart'
                });
              }
            }
          });
        }
        
        suggestions.push(...smartSuggestions);
        break;
    }

    // Remove duplicates and limit to 6 suggestions
    const uniqueSuggestions = suggestions.filter((item, index, self) => 
      index === self.findIndex(s => s.id === item.id)
    );
    
    return uniqueSuggestions.slice(0, 6);
  }, [shoppingList, suggestionType]);

  useEffect(() => {
    setSuggestions(generateSmartSuggestions);
  }, [generateSmartSuggestions]);

  const handleAddSuggestion = (item) => {
    onAddSuggestion(item.name, 1);
  };

  if (suggestions.length === 0) {
    return (
      <div className="smart-suggestions">
        <h3>
          <i className="fas fa-lightbulb"></i>
          Smart Suggestions
        </h3>
        <div className="no-suggestions">
          <i className="fas fa-magic" style={{ fontSize: '2rem', opacity: 0.5 }}></i>
          <p>No suggestions available</p>
          <p>Add some items to get personalized recommendations</p>
        </div>
      </div>
    );
  }

  return (
    <div className="smart-suggestions">
      <div className="suggestions-header">
        <h3>
          <i className="fas fa-lightbulb"></i>
          Smart Suggestions
        </h3>
        
        <div className="suggestion-types">
          <button 
            className={`type-btn ${suggestionType === 'smart' ? 'active' : ''}`}
            onClick={() => setSuggestionType('smart')}
          >
            <i className="fas fa-brain"></i>
            Smart
          </button>
          <button 
            className={`type-btn ${suggestionType === 'popular' ? 'active' : ''}`}
            onClick={() => setSuggestionType('popular')}
          >
            <i className="fas fa-fire"></i>
            Popular
          </button>
          <button 
            className={`type-btn ${suggestionType === 'seasonal' ? 'active' : ''}`}
            onClick={() => setSuggestionType('seasonal')}
          >
            <i className="fas fa-leaf"></i>
            Seasonal
          </button>
          <button 
            className={`type-btn ${suggestionType === 'complementary' ? 'active' : ''}`}
            onClick={() => setSuggestionType('complementary')}
          >
            <i className="fas fa-puzzle-piece"></i>
            Pairs
          </button>
        </div>
      </div>
      
      <div className="suggestions-grid">
        {suggestions.map(item => (
          <div key={item.id} className="suggestion-item">
            <div className="suggestion-icon">
              {item.icon}
            </div>
            
            <div className="suggestion-details">
              <div className="suggestion-name">{item.name}</div>
              <div className="suggestion-price">${item.price.toFixed(2)}</div>
              <div className="suggestion-reason">{item.reason}</div>
            </div>
            
            <button 
              className="add-suggestion-btn"
              onClick={() => handleAddSuggestion(item)}
            >
              <i className="fas fa-plus"></i>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartSuggestions;