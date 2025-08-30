import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import nlp from 'compromise';
import './App.css';

// Item catalog data
const itemCatalog = {
  fruits: [
    { name: 'Apple', price: 2.50, icon: '🍎' },
    { name: 'Banana', price: 1.20, icon: '🍌' },
    { name: 'Orange', price: 3.00, icon: '🍊' },
    { name: 'Grapes', price: 4.50, icon: '🍇' },
    { name: 'Strawberry', price: 5.00, icon: '🍓' },
    { name: 'Mango', price: 3.50, icon: '🥭' },
    { name: 'Pineapple', price: 4.00, icon: '🍍' },
    { name: 'Watermelon', price: 6.00, icon: '🍉' }
  ],
  vegetables: [
    { name: 'Carrot', price: 1.80, icon: '🥕' },
    { name: 'Broccoli', price: 2.20, icon: '🥦' },
    { name: 'Tomato', price: 2.00, icon: '🍅' },
    { name: 'Potato', price: 1.50, icon: '🥔' },
    { name: 'Onion', price: 1.30, icon: '🧅' },
    { name: 'Bell Pepper', price: 2.80, icon: '🫑' },
    { name: 'Spinach', price: 2.50, icon: '🥬' },
    { name: 'Cucumber', price: 1.70, icon: '🥒' }
  ],
  dairy: [
    { name: 'Milk', price: 3.50, icon: '🥛' },
    { name: 'Cheese', price: 5.00, icon: '🧀' },
    { name: 'Butter', price: 4.20, icon: '🧈' },
    { name: 'Yogurt', price: 2.80, icon: '🥛' },
    { name: 'Cream', price: 3.80, icon: '🥛' }
  ],
  meat: [
    { name: 'Chicken', price: 8.50, icon: '🍗' },
    { name: 'Beef', price: 12.00, icon: '🥩' },
    { name: 'Fish', price: 10.00, icon: '🐟' },
    { name: 'Pork', price: 9.50, icon: '🥓' },
    { name: 'Egg', price: 0.50, icon: '🥚' }
  ],
  bakery: [
    { name: 'Bread', price: 2.50, icon: '🍞' },
    { name: 'Croissant', price: 1.80, icon: '🥐' },
    { name: 'Bagel', price: 1.50, icon: '🥯' },
    { name: 'Muffin', price: 2.20, icon: '🧁' }
  ]
};

function App() {
  const [shoppingList, setShoppingList] = useState([]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lastCommand, setLastCommand] = useState('');
  const [geminiApi, setGeminiApi] = useState(null);
  const recognitionRef = useRef(null);

  // Initialize Gemini AI
  useEffect(() => {
    const apiKey = process.env.REACT_APP_GEMINI_API_KEY;
    if (apiKey) {
      const genAI = new GoogleGenerativeAI(apiKey);
      setGeminiApi(genAI.getGenerativeModel({ model: "gemini-pro" }));
    }
  }, []);

  // Initialize speech recognition
  useEffect(() => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        processVoiceCommand(result);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  const findItemInCatalog = (itemName) => {
    const searchTerm = itemName.toLowerCase();
    for (const category of Object.values(itemCatalog)) {
      const item = category.find(item => 
        item.name.toLowerCase().includes(searchTerm) || 
        searchTerm.includes(item.name.toLowerCase())
      );
      if (item) {
        return { ...item, category: Object.keys(itemCatalog).find(key => itemCatalog[key].includes(item)) };
      }
    }
    return null;
  };

  const translateWithGemini = async (text) => {
    if (!geminiApi) return text;
    
    try {
      const prompt = `Translate this to English and identify grocery items. If it's already English, just return the item names. Text: "${text}". Return only the English item names, separated by commas if multiple items.`;
      const result = await geminiApi.generateContent(prompt);
      const response = await result.response;
      return response.text().trim();
    } catch (error) {
      console.error('Gemini translation error:', error);
      return text;
    }
  };

  const processVoiceCommand = async (command) => {
    const lowerCommand = command.toLowerCase();
    setLastCommand(command);
    console.log('Processing command:', lowerCommand);
    
    // Check for add commands
    if (lowerCommand.includes('add') || lowerCommand.includes('buy') || 
        lowerCommand.includes('daal') || lowerCommand.includes('daalo') || lowerCommand.includes('lao')) {
      await handleAddCommand(lowerCommand);
    }
    // Remove item commands
    else if (lowerCommand.includes('remove') || lowerCommand.includes('delete') || 
            lowerCommand.includes('hatao') || lowerCommand.includes('nikalo')) {
      await handleRemoveCommand(lowerCommand);
    }
    // Clear list command
    else if ((lowerCommand.includes('clear') && lowerCommand.includes('list')) ||
            lowerCommand.includes('saaf kar') || lowerCommand.includes('khali kar')) {
      setShoppingList([]);
    }
  };

  const handleAddCommand = async (command) => {
    // Extract quantity if present
    const quantityMatch = command.match(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|ek|do|teen|char|panch)\b/);
    let quantity = 1;
    
    if (quantityMatch) {
      const qtyText = quantityMatch[1];
      const numberMap = {
        'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
        'ek': 1, 'do': 2, 'teen': 3, 'char': 4, 'panch': 5
      };
      quantity = numberMap[qtyText] || parseInt(qtyText) || 1;
    }

    // Handle multiple items and translation
    let itemsText = command;
    itemsText = itemsText.replace(/\b(add|buy|daal do|daalo|lao|kar do)\b/g, '');
    itemsText = itemsText.replace(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten|ek|do|teen|char|panch)\b/g, '');
    itemsText = itemsText.trim();

    // Translate using Gemini if available
    const translatedText = await translateWithGemini(itemsText);
    
    // Split by "and" or "aur" for multiple items
    const items = translatedText.split(/\s+(and|aur|,)\s+/).filter(item => 
      item.trim() && !['and', 'aur', ','].includes(item.trim())
    );

    // Process each item
    items.forEach(itemText => {
      const cleanItem = itemText.trim();
      if (cleanItem) {
        addItemWithQuantity(cleanItem, quantity);
      }
    });
  };

  const handleRemoveCommand = async (command) => {
    const translatedCommand = await translateWithGemini(command);
    const doc = nlp(translatedCommand);
    const nouns = doc.nouns().out('array');
    
    if (nouns.length > 0) {
      const itemName = nouns[nouns.length - 1];
      removeItem(itemName);
    }
  };

  const addItemWithQuantity = (itemName, quantity) => {
    const catalogItem = findItemInCatalog(itemName);
    
    if (catalogItem) {
      const existingItem = shoppingList.find(item => 
        item.name.toLowerCase() === catalogItem.name.toLowerCase()
      );
      
      if (existingItem) {
        updateQuantity(existingItem.id, existingItem.quantity + quantity);
      } else {
        const newItem = {
          id: Date.now(),
          name: catalogItem.name,
          quantity: quantity,
          price: catalogItem.price,
          category: catalogItem.category,
          icon: catalogItem.icon
        };
        setShoppingList(prev => [...prev, newItem]);
      }
    } else {
      const newItem = {
        id: Date.now(),
        name: itemName,
        quantity: quantity,
        price: 0,
        category: 'Other',
        icon: '📦'
      };
      setShoppingList(prev => [...prev, newItem]);
    }
  };

  const removeItem = (itemName) => {
    setShoppingList(prev => prev.filter(item => 
      !item.name.toLowerCase().includes(itemName.toLowerCase())
    ));
  };

  const updateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      setShoppingList(prev => prev.filter(item => item.id !== id));
    } else {
      setShoppingList(prev => prev.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      ));
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const calculateTotal = () => {
    return shoppingList.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const addCatalogItem = (item) => {
    addItemWithQuantity(item.name, 1);
  };

  return (
    <div className="App">
      <div className="container">
        <h1 className="title">🛒 Voice Command Shopping Assistant</h1>
        
        <div className="main-content">
          <div className="left-panel">
            <div className="card voice-control">
              <h2>🎤 Voice Control</h2>
              <button 
                className={`voice-btn ${isListening ? 'listening' : ''}`}
                onClick={toggleListening}
              >
                {isListening ? '🔴 Stop Listening' : '🎤 Start Voice Command'}
              </button>
              
              {transcript && (
                <div className="transcript">
                  <strong>You said:</strong> "{transcript}"
                </div>
              )}
              
              {lastCommand && (
                <div className="last-command">
                  <strong>Last command:</strong> "{lastCommand}"
                </div>
              )}
              
              <div className="voice-commands">
                <h3>Voice Commands:</h3>
                <ul>
                  <li>"Add [quantity] [item]" - e.g., "Add 2 apples"</li>
                  <li>"Add [item] and [item]" - e.g., "Add bread and butter"</li>
                  <li>"Remove [item]" - Remove item from list</li>
                  <li>"Clear list" - Clear entire list</li>
                  <li>Hindi: "[quantity] [item] daal do" - e.g., "Do aam daal do"</li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="right-panel">
            <div className="card shopping-list">
              <h2>📝 Shopping List ({shoppingList.length} items)</h2>
              
              {shoppingList.length === 0 ? (
                <p className="empty-list">Your shopping list is empty. Use voice commands or click items below to add them!</p>
              ) : (
                <div className="items-list">
                  {shoppingList.map(item => (
                    <div key={item.id} className="item">
                      <span className="item-icon">{item.icon}</span>
                      <div className="item-details">
                        <span className="item-name">{item.name}</span>
                        <span className="item-price">${item.price.toFixed(2)} each</span>
                      </div>
                      <div className="quantity-controls">
                        <button 
                          className="qty-btn"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="quantity">{item.quantity}</span>
                        <button 
                          className="qty-btn"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <div className="item-total">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                      <button 
                        className="remove-btn"
                        onClick={() => removeItem(item.name)}
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="card available-items">
              <h2>🛍️ Available Items</h2>
              <div className="item-catalog">
                {Object.entries(itemCatalog).map(([category, items]) => (
                  <div key={category} className="category-section">
                    <h3 className="category-title">{category.charAt(0).toUpperCase() + category.slice(1)}</h3>
                    <div className="items-grid">
                      {items.map(item => (
                        <div 
                          key={item.name} 
                          className="catalog-item"
                          onClick={() => addCatalogItem(item)}
                        >
                          <span className="catalog-icon">{item.icon}</span>
                          <div className="catalog-details">
                            <div className="catalog-name">{item.name}</div>
                            <div className="catalog-price">${item.price.toFixed(2)}</div>
                          </div>
                          <button className="add-btn">+</button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="card price-summary">
              <h2>💰 Price Calculator</h2>
              <div className="total-calculation">
                <div className="total-items">Total Items: {shoppingList.reduce((sum, item) => sum + item.quantity, 0)}</div>
                <div className="total-price">Total Price: ${calculateTotal().toFixed(2)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;