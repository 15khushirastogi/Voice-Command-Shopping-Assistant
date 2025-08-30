import React from 'react';
import { itemCatalog } from '../data/itemCatalog';

const PriceCalculator = ({ items, totalPrice }) => {
  const getItemPrice = (itemName) => {
    const catalogItem = itemCatalog.find(cat => 
      cat.name.toLowerCase() === itemName.toLowerCase()
    );
    return catalogItem ? catalogItem.price : 0;
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const completedItems = items.filter(item => item.completed);
  const completedTotal = completedItems.reduce((sum, item) => {
    const price = getItemPrice(item.name);
    return sum + (price * item.quantity);
  }, 0);
  
  const remainingTotal = totalPrice - completedTotal;
  const averageItemPrice = totalItems > 0 ? totalPrice / totalItems : 0;
  
  // Calculate savings (mock discount for demonstration)
  const estimatedSavings = totalPrice * 0.05; // 5% estimated savings
  
  // Tax calculation (mock 8.5% tax)
  const taxRate = 0.085;
  const taxAmount = totalPrice * taxRate;
  const finalTotal = totalPrice + taxAmount;

  if (items.length === 0) {
    return (
      <div className="price-calculator">
        <h3>
          <i className="fas fa-calculator"></i>
          Price Summary
        </h3>
        <div className="empty-calculator">
          <i className="fas fa-receipt" style={{ fontSize: '2rem', opacity: 0.5 }}></i>
          <p>Add items to see pricing</p>
        </div>
      </div>
    );
  }

  return (
    <div className="price-calculator">
      <h3>
        <i className="fas fa-calculator"></i>
        Price Summary
      </h3>
      
      <div className="price-breakdown">
        <div className="price-row main-total">
          <span className="price-label">Subtotal</span>
          <span className="price-value">${totalPrice.toFixed(2)}</span>
        </div>
        
        <div className="price-row">
          <span className="price-label">Items ({totalItems})</span>
          <span className="price-value">${totalPrice.toFixed(2)}</span>
        </div>
        
        {completedItems.length > 0 && (
          <div className="price-row completed">
            <span className="price-label">
              <i className="fas fa-check-circle"></i>
              Completed ({completedItems.length})
            </span>
            <span className="price-value">${completedTotal.toFixed(2)}</span>
          </div>
        )}
        
        {remainingTotal > 0 && completedItems.length > 0 && (
          <div className="price-row remaining">
            <span className="price-label">
              <i className="fas fa-clock"></i>
              Remaining
            </span>
            <span className="price-value">${remainingTotal.toFixed(2)}</span>
          </div>
        )}
        
        <div className="price-divider"></div>
        
        <div className="price-row">
          <span className="price-label">Estimated Tax (8.5%)</span>
          <span className="price-value">${taxAmount.toFixed(2)}</span>
        </div>
        
        <div className="price-row savings">
          <span className="price-label">
            <i className="fas fa-tag"></i>
            Estimated Savings
          </span>
          <span className="price-value">-${estimatedSavings.toFixed(2)}</span>
        </div>
        
        <div className="price-divider"></div>
        
        <div className="price-row final-total">
          <span className="price-label">Total</span>
          <span className="price-value">${(finalTotal - estimatedSavings).toFixed(2)}</span>
        </div>
      </div>
      
      <div className="price-stats">
        <div className="stat-item">
          <div className="stat-value">${averageItemPrice.toFixed(2)}</div>
          <div className="stat-label">Avg per item</div>
        </div>
        
        <div className="stat-item">
          <div className="stat-value">{totalItems}</div>
          <div className="stat-label">Total items</div>
        </div>
        
        <div className="stat-item">
          <div className="stat-value">
            {totalItems > 0 ? Math.round((completedItems.length / items.length) * 100) : 0}%
          </div>
          <div className="stat-label">Complete</div>
        </div>
      </div>
      
      <div className="price-actions">
        <button className="checkout-btn">
          <i className="fas fa-credit-card"></i>
          Proceed to Checkout
        </button>
        
        <button className="save-list-btn">
          <i className="fas fa-save"></i>
          Save List
        </button>
      </div>
    </div>
  );
};

export default PriceCalculator;