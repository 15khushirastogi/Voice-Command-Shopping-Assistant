import React, { useState, useRef, useEffect } from 'react';
import { itemCatalog, searchItems } from '../data/itemCatalog';

const VoiceSearch = ({ onAddToList, setSearchResults }) => {
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Check if speech recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';
      
      recognition.onstart = () => {
        setError('');
        setIsSearching(true);
      };
      
      recognition.onresult = (event) => {
        const query = event.results[0][0].transcript;
        setSearchQuery(query);
        performSearch(query);
      };
      
      recognition.onerror = (event) => {
        setError(`Voice search error: ${event.error}`);
        setIsSearching(false);
      };
      
      recognition.onend = () => {
        setIsSearching(false);
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
      setError('Speech recognition is not supported in this browser');
    }
  }, []);

  const performSearch = (query) => {
    if (!query.trim()) {
      setResults([]);
      setSearchResults([]);
      return;
    }

    // Process search query for better matching
    const processedQuery = query.toLowerCase()
      .replace(/search for|find|look for|show me/g, '')
      .trim();

    const searchResults = searchItems(processedQuery);
    
    // Enhanced search with fuzzy matching
    const enhancedResults = itemCatalog.filter(item => {
      const itemName = item.name.toLowerCase();
      const itemCategory = item.category.toLowerCase();
      const query = processedQuery.toLowerCase();
      
      // Exact match
      if (itemName.includes(query) || itemCategory.includes(query)) {
        return true;
      }
      
      // Fuzzy matching for common misspellings
      const fuzzyMatches = {
        'aples': 'apples',
        'banannas': 'bananas',
        'tomatoe': 'tomatoes',
        'potatoe': 'potatoes',
        'chiken': 'chicken',
        'bred': 'bread',
        'mlik': 'milk'
      };
      
      const correctedQuery = fuzzyMatches[query] || query;
      if (itemName.includes(correctedQuery)) {
        return true;
      }
      
      // Partial word matching
      const queryWords = query.split(' ');
      return queryWords.some(word => 
        word.length > 2 && (itemName.includes(word) || itemCategory.includes(word))
      );
    });

    // Sort by relevance
    const sortedResults = enhancedResults.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const query = processedQuery.toLowerCase();
      
      // Exact matches first
      if (aName === query && bName !== query) return -1;
      if (bName === query && aName !== query) return 1;
      
      // Starts with query
      if (aName.startsWith(query) && !bName.startsWith(query)) return -1;
      if (bName.startsWith(query) && !aName.startsWith(query)) return 1;
      
      // Contains query
      const aIndex = aName.indexOf(query);
      const bIndex = bName.indexOf(query);
      
      if (aIndex !== -1 && bIndex === -1) return -1;
      if (bIndex !== -1 && aIndex === -1) return 1;
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      
      // Alphabetical
      return aName.localeCompare(bName);
    });

    const limitedResults = sortedResults.slice(0, 8);
    setResults(limitedResults);
    setSearchResults(limitedResults);
  };

  const startVoiceSearch = () => {
    if (recognitionRef.current && !isSearching) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        setError('Failed to start voice search');
      }
    }
  };

  const stopVoiceSearch = () => {
    if (recognitionRef.current && isSearching) {
      recognitionRef.current.stop();
    }
  };

  const handleVoiceSearchToggle = () => {
    if (isSearching) {
      stopVoiceSearch();
    } else {
      startVoiceSearch();
    }
  };

  const handleTextSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    performSearch(query);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setResults([]);
    setSearchResults([]);
  };

  const handleAddItem = (item) => {
    onAddToList(item.name, 1);
  };

  return (
    <div className="voice-search">
      <div className="search-header">
        <h3>
          <i className="fas fa-search"></i>
          Voice Search
        </h3>
      </div>
      
      <div className="search-controls">
        <div className="search-input-group">
          <input
            type="text"
            placeholder="Search for items or use voice..."
            value={searchQuery}
            onChange={handleTextSearch}
            className="search-input"
          />
          
          {isSupported && (
            <button 
              className={`voice-search-btn ${isSearching ? 'searching' : ''}`}
              onClick={handleVoiceSearchToggle}
              disabled={!!error && error !== 'Speech recognition is not supported in this browser'}
            >
              <i className={`fas ${isSearching ? 'fa-stop' : 'fa-microphone'}`}></i>
            </button>
          )}
          
          {searchQuery && (
            <button className="clear-search-btn" onClick={clearSearch}>
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
        
        <div className="search-status">
          {isSearching && (
            <p className="searching-text">
              <i className="fas fa-circle" style={{ color: '#f56565', animation: 'pulse 1s infinite' }}></i>
              Listening for search query...
            </p>
          )}
          
          {error && (
            <p className="search-error">
              <i className="fas fa-exclamation-circle"></i>
              {error}
            </p>
          )}
        </div>
      </div>
      
      {results.length > 0 && (
        <div className="search-results">
          <div className="results-header">
            <h4>Search Results ({results.length})</h4>
            <button className="clear-results-btn" onClick={clearSearch}>
              Clear
            </button>
          </div>
          
          <div className="results-grid">
            {results.map(item => (
              <div key={item.id} className="search-result-item">
                <div className="result-icon">
                  {item.icon}
                </div>
                
                <div className="result-details">
                  <div className="result-name">{item.name}</div>
                  <div className="result-price">${item.price.toFixed(2)}</div>
                  <div className="result-category">{item.category}</div>
                </div>
                
                <button 
                  className="add-result-btn"
                  onClick={() => handleAddItem(item)}
                >
                  <i className="fas fa-plus"></i>
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
      
      {searchQuery && results.length === 0 && (
        <div className="no-results">
          <i className="fas fa-search" style={{ fontSize: '2rem', opacity: 0.5 }}></i>
          <p>No items found for "{searchQuery}"</p>
          <p>Try a different search term or browse the catalog</p>
        </div>
      )}
      
      <div className="search-tips">
        <h4>Voice Search Tips:</h4>
        <ul>
          <li>Say "Search for apples" or just "apples"</li>
          <li>Try category names like "fruits" or "dairy"</li>
          <li>Use clear pronunciation for best results</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceSearch;