class VoiceSearch {
    constructor(voiceRecognition, nlpProcessor) {
        this.voiceRecognition = voiceRecognition;
        this.nlpProcessor = nlpProcessor;
        this.isSearching = false;
        this.searchResults = [];
        this.callbacks = {
            onSearchStart: null,
            onSearchResults: null,
            onSearchError: null,
            onSearchEnd: null
        };
        
        // Mock product database - in real app, this would come from an API
        this.productDatabase = {
            produce: [
                { name: 'Organic Apples', brand: 'Fresh Farm', price: 3.99, size: '2 lbs', organic: true, category: 'produce' },
                { name: 'Bananas', brand: 'Tropical', price: 1.29, size: '1 bunch', organic: false, category: 'produce' },
                { name: 'Organic Spinach', brand: 'Green Valley', price: 2.49, size: '5 oz', organic: true, category: 'produce' },
                { name: 'Tomatoes', brand: 'Garden Fresh', price: 2.99, size: '1 lb', organic: false, category: 'produce' },
                { name: 'Organic Carrots', brand: 'Nature\'s Best', price: 1.99, size: '2 lbs', organic: true, category: 'produce' },
                { name: 'Bell Peppers', brand: 'Colorful Farms', price: 4.99, size: '3 pack', organic: false, category: 'produce' }
            ],
            dairy: [
                { name: 'Whole Milk', brand: 'Dairy Pure', price: 3.49, size: '1 gallon', organic: false, category: 'dairy' },
                { name: 'Organic Milk', brand: 'Horizon', price: 4.99, size: '1/2 gallon', organic: true, category: 'dairy' },
                { name: 'Greek Yogurt', brand: 'Chobani', price: 1.29, size: '5.3 oz', organic: false, category: 'dairy' },
                { name: 'Cheddar Cheese', brand: 'Kraft', price: 3.99, size: '8 oz', organic: false, category: 'dairy' },
                { name: 'Organic Eggs', brand: 'Happy Hens', price: 4.49, size: '12 count', organic: true, category: 'dairy' },
                { name: 'Butter', brand: 'Land O Lakes', price: 4.29, size: '1 lb', organic: false, category: 'dairy' }
            ],
            meat: [
                { name: 'Chicken Breast', brand: 'Perdue', price: 5.99, size: '1 lb', organic: false, category: 'meat' },
                { name: 'Ground Beef', brand: 'Angus', price: 6.99, size: '1 lb', organic: false, category: 'meat' },
                { name: 'Salmon Fillet', brand: 'Wild Catch', price: 12.99, size: '1 lb', organic: false, category: 'meat' },
                { name: 'Turkey Slices', brand: 'Boar\'s Head', price: 7.99, size: '1/2 lb', organic: false, category: 'meat' }
            ],
            pantry: [
                { name: 'Whole Wheat Bread', brand: 'Wonder', price: 2.49, size: '20 oz', organic: false, category: 'pantry' },
                { name: 'Brown Rice', brand: 'Uncle Ben\'s', price: 3.99, size: '2 lbs', organic: false, category: 'pantry' },
                { name: 'Pasta', brand: 'Barilla', price: 1.99, size: '1 lb', organic: false, category: 'pantry' },
                { name: 'Olive Oil', brand: 'Bertolli', price: 7.99, size: '16.9 oz', organic: false, category: 'pantry' },
                { name: 'Organic Quinoa', brand: 'Ancient Harvest', price: 5.99, size: '1 lb', organic: true, category: 'pantry' }
            ],
            snacks: [
                { name: 'Potato Chips', brand: 'Lay\'s', price: 2.99, size: '9.5 oz', organic: false, category: 'snacks' },
                { name: 'Granola Bars', brand: 'Nature Valley', price: 4.49, size: '12 count', organic: false, category: 'snacks' },
                { name: 'Organic Crackers', brand: 'Annie\'s', price: 3.99, size: '7.5 oz', organic: true, category: 'snacks' },
                { name: 'Mixed Nuts', brand: 'Planters', price: 5.99, size: '10 oz', organic: false, category: 'snacks' }
            ]
        };
        
        this.setupVoiceRecognition();
    }
    
    setupVoiceRecognition() {
        if (!this.voiceRecognition) return;
        
        // Set up voice recognition callbacks for search
        this.voiceRecognition.onResult((result) => {
            if (this.isSearching && result.final) {
                this.processSearchQuery(result.final);
            }
        });
        
        this.voiceRecognition.onError((error) => {
            if (this.isSearching) {
                this.isSearching = false;
                if (this.callbacks.onSearchError) {
                    this.callbacks.onSearchError(error);
                }
            }
        });
        
        this.voiceRecognition.onEnd(() => {
            if (this.isSearching) {
                this.isSearching = false;
                if (this.callbacks.onSearchEnd) {
                    this.callbacks.onSearchEnd();
                }
            }
        });
    }
    
    // Start voice search
    startVoiceSearch() {
        if (!this.voiceRecognition || !this.voiceRecognition.isRecognitionSupported()) {
            if (this.callbacks.onSearchError) {
                this.callbacks.onSearchError('Voice recognition not supported');
            }
            return false;
        }
        
        if (this.isSearching) {
            this.stopVoiceSearch();
            return false;
        }
        
        this.isSearching = true;
        
        if (this.callbacks.onSearchStart) {
            this.callbacks.onSearchStart();
        }
        
        return this.voiceRecognition.start();
    }
    
    // Stop voice search
    stopVoiceSearch() {
        if (this.voiceRecognition && this.isSearching) {
            this.voiceRecognition.stop();
            this.isSearching = false;
        }
    }
    
    // Process search query from voice input
    processSearchQuery(query) {
        if (!query) return;
        
        console.log('Processing search query:', query);
        
        // Use NLP processor to extract search terms
        const processed = this.nlpProcessor.processCommand(query);
        
        let searchCriteria = {
            items: [],
            searchTerms: {
                brand: null,
                priceRange: null,
                organic: false,
                size: null,
                category: null
            }
        };
        
        if (processed.success && processed.action === 'search') {
            searchCriteria.items = processed.items || [];
            searchCriteria.searchTerms = processed.searchTerms || searchCriteria.searchTerms;
        } else {
            // Fallback: extract search terms manually
            searchCriteria = this.extractSearchCriteria(query);
        }
        
        // Perform the search
        const results = this.searchProducts(searchCriteria);
        
        this.searchResults = results;
        
        if (this.callbacks.onSearchResults) {
            this.callbacks.onSearchResults(results, query);
        }
        
        this.isSearching = false;
        
        if (this.callbacks.onSearchEnd) {
            this.callbacks.onSearchEnd();
        }
    }
    
    // Extract search criteria from query text
    extractSearchCriteria(query) {
        const criteria = {
            items: [],
            searchTerms: {
                brand: null,
                priceRange: null,
                organic: false,
                size: null,
                category: null
            }
        };
        
        const lowerQuery = query.toLowerCase();
        
        // Extract organic preference
        if (lowerQuery.includes('organic')) {
            criteria.searchTerms.organic = true;
        }
        
        // Extract price range
        const priceMatch = lowerQuery.match(/under \$(\d+)|less than \$(\d+)|below \$(\d+)|cheaper than \$(\d+)/);
        if (priceMatch) {
            criteria.searchTerms.priceRange = { max: parseFloat(priceMatch[1] || priceMatch[2] || priceMatch[3] || priceMatch[4]) };
        }
        
        const expensiveMatch = lowerQuery.match(/over \$(\d+)|more than \$(\d+)|above \$(\d+)/);
        if (expensiveMatch) {
            criteria.searchTerms.priceRange = { min: parseFloat(expensiveMatch[1] || expensiveMatch[2] || expensiveMatch[3]) };
        }
        
        // Extract size preferences
        const sizeWords = ['small', 'medium', 'large', 'extra large', 'xl', 'big', 'little'];
        for (const size of sizeWords) {
            if (lowerQuery.includes(size)) {
                criteria.searchTerms.size = size;
                break;
            }
        }
        
        // Extract category
        const categories = ['produce', 'dairy', 'meat', 'pantry', 'snacks'];
        for (const category of categories) {
            if (lowerQuery.includes(category)) {
                criteria.searchTerms.category = category;
                break;
            }
        }
        
        // Extract brand names (common brands)
        const brands = ['kraft', 'chobani', 'perdue', 'wonder', 'barilla', 'horizon', 'nature valley', 'planters'];
        for (const brand of brands) {
            if (lowerQuery.includes(brand)) {
                criteria.searchTerms.brand = brand;
                break;
            }
        }
        
        // Extract item names
        const allProducts = this.getAllProducts();
        for (const product of allProducts) {
            const productName = product.name.toLowerCase();
            const productWords = productName.split(' ');
            
            // Check if any word from product name is in the query
            for (const word of productWords) {
                if (word.length > 3 && lowerQuery.includes(word)) {
                    criteria.items.push({
                        name: product.name,
                        category: product.category
                    });
                    break;
                }
            }
        }
        
        return criteria;
    }
    
    // Search products based on criteria
    searchProducts(criteria) {
        let results = this.getAllProducts();
        
        // Filter by items if specified
        if (criteria.items && criteria.items.length > 0) {
            const itemNames = criteria.items.map(item => item.name.toLowerCase());
            results = results.filter(product => {
                const productName = product.name.toLowerCase();
                return itemNames.some(itemName => 
                    productName.includes(itemName) || itemName.includes(productName)
                );
            });
        }
        
        // Apply search term filters
        const terms = criteria.searchTerms;
        
        if (terms.organic) {
            results = results.filter(product => product.organic === true);
        }
        
        if (terms.priceRange) {
            if (terms.priceRange.min !== undefined) {
                results = results.filter(product => product.price >= terms.priceRange.min);
            }
            if (terms.priceRange.max !== undefined) {
                results = results.filter(product => product.price <= terms.priceRange.max);
            }
        }
        
        if (terms.brand) {
            results = results.filter(product => 
                product.brand.toLowerCase().includes(terms.brand.toLowerCase())
            );
        }
        
        if (terms.category) {
            results = results.filter(product => product.category === terms.category);
        }
        
        if (terms.size) {
            results = results.filter(product => {
                const productSize = product.size.toLowerCase();
                const searchSize = terms.size.toLowerCase();
                
                // Simple size matching logic
                if (searchSize.includes('large') || searchSize.includes('big')) {
                    return productSize.includes('gallon') || productSize.includes('2 lb') || productSize.includes('large');
                }
                if (searchSize.includes('small') || searchSize.includes('little')) {
                    return productSize.includes('oz') && !productSize.includes('16') && !productSize.includes('20');
                }
                
                return productSize.includes(searchSize);
            });
        }
        
        // Sort results by relevance (price, then name)
        results.sort((a, b) => {
            // Prioritize organic if requested
            if (terms.organic && a.organic !== b.organic) {
                return b.organic - a.organic;
            }
            
            // Then by price (ascending)
            return a.price - b.price;
        });
        
        // Add relevance score
        return results.map(product => ({
            ...product,
            relevanceScore: this.calculateRelevanceScore(product, criteria)
        }));
    }
    
    // Calculate relevance score for search results
    calculateRelevanceScore(product, criteria) {
        let score = 0.5; // Base score
        
        // Boost score for exact item matches
        if (criteria.items && criteria.items.length > 0) {
            const itemNames = criteria.items.map(item => item.name.toLowerCase());
            const productName = product.name.toLowerCase();
            
            for (const itemName of itemNames) {
                if (productName.includes(itemName)) {
                    score += 0.3;
                }
            }
        }
        
        // Boost score for matching search terms
        const terms = criteria.searchTerms;
        
        if (terms.organic && product.organic) score += 0.2;
        if (terms.brand && product.brand.toLowerCase().includes(terms.brand.toLowerCase())) score += 0.2;
        if (terms.category && product.category === terms.category) score += 0.1;
        
        // Price range matching
        if (terms.priceRange) {
            if (terms.priceRange.max && product.price <= terms.priceRange.max) score += 0.1;
            if (terms.priceRange.min && product.price >= terms.priceRange.min) score += 0.1;
        }
        
        return Math.min(score, 1.0); // Cap at 1.0
    }
    
    // Get all products from database
    getAllProducts() {
        const allProducts = [];
        for (const category of Object.values(this.productDatabase)) {
            allProducts.push(...category);
        }
        return allProducts;
    }
    
    // Text-based search (fallback)
    textSearch(query) {
        const criteria = this.extractSearchCriteria(query);
        return this.searchProducts(criteria);
    }
    
    // Get search suggestions based on partial input
    getSearchSuggestions(partialQuery) {
        const suggestions = [];
        const lowerQuery = partialQuery.toLowerCase();
        
        // Get product name suggestions
        const allProducts = this.getAllProducts();
        const productSuggestions = allProducts
            .filter(product => product.name.toLowerCase().includes(lowerQuery))
            .map(product => ({
                type: 'product',
                text: product.name,
                category: product.category
            }))
            .slice(0, 3);
        
        suggestions.push(...productSuggestions);
        
        // Get category suggestions
        const categories = ['produce', 'dairy', 'meat', 'pantry', 'snacks'];
        const categorySuggestions = categories
            .filter(category => category.includes(lowerQuery))
            .map(category => ({
                type: 'category',
                text: category,
                category: category
            }));
        
        suggestions.push(...categorySuggestions);
        
        // Get brand suggestions
        const brands = [...new Set(allProducts.map(p => p.brand))];
        const brandSuggestions = brands
            .filter(brand => brand.toLowerCase().includes(lowerQuery))
            .map(brand => ({
                type: 'brand',
                text: brand,
                category: 'brand'
            }))
            .slice(0, 2);
        
        suggestions.push(...brandSuggestions);
        
        return suggestions.slice(0, 8);
    }
    
    // Get current search results
    getSearchResults() {
        return this.searchResults;
    }
    
    // Clear search results
    clearSearchResults() {
        this.searchResults = [];
    }
    
    // Check if currently searching
    isCurrentlySearching() {
        return this.isSearching;
    }
    
    // Callback setters
    onSearchStart(callback) {
        this.callbacks.onSearchStart = callback;
    }
    
    onSearchResults(callback) {
        this.callbacks.onSearchResults = callback;
    }
    
    onSearchError(callback) {
        this.callbacks.onSearchError = callback;
    }
    
    onSearchEnd(callback) {
        this.callbacks.onSearchEnd = callback;
    }
    
    // Add mock products (for demo purposes)
    addMockProduct(product) {
        if (!this.productDatabase[product.category]) {
            this.productDatabase[product.category] = [];
        }
        this.productDatabase[product.category].push(product);
    }
    
    // Get product by name (for adding to shopping list)
    getProductByName(productName) {
        const allProducts = this.getAllProducts();
        return allProducts.find(product => 
            product.name.toLowerCase() === productName.toLowerCase()
        );
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceSearch;
} else {
    window.VoiceSearch = VoiceSearch;
}