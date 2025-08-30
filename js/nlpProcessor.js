class NLPProcessor {
    constructor() {
        this.actionKeywords = {
            add: ['add', 'buy', 'get', 'need', 'want', 'purchase', 'pick up', 'grab'],
            remove: ['remove', 'delete', 'take off', 'cross off', 'eliminate', 'cancel'],
            search: ['search', 'find', 'look for', 'show me', 'where is'],
            clear: ['clear', 'empty', 'reset', 'delete all']
        };
        
        this.quantityKeywords = {
            numbers: {
                'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
                'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
                'eleven': 11, 'twelve': 12, 'thirteen': 13, 'fourteen': 14, 'fifteen': 15,
                'sixteen': 16, 'seventeen': 17, 'eighteen': 18, 'nineteen': 19, 'twenty': 20
            },
            units: {
                'bottle': 'bottle', 'bottles': 'bottle',
                'can': 'can', 'cans': 'can',
                'box': 'box', 'boxes': 'box',
                'bag': 'bag', 'bags': 'bag',
                'pack': 'pack', 'packs': 'pack',
                'jar': 'jar', 'jars': 'jar',
                'pound': 'lb', 'pounds': 'lb', 'lb': 'lb', 'lbs': 'lb',
                'kilogram': 'kg', 'kilograms': 'kg', 'kg': 'kg',
                'gram': 'g', 'grams': 'g', 'g': 'g',
                'liter': 'L', 'liters': 'L', 'litre': 'L', 'litres': 'L',
                'gallon': 'gal', 'gallons': 'gal',
                'dozen': 'dozen', 'piece': 'piece', 'pieces': 'piece'
            }
        };
        
        this.categories = {
            produce: [
                'apple', 'apples', 'banana', 'bananas', 'orange', 'oranges', 'grape', 'grapes',
                'strawberry', 'strawberries', 'blueberry', 'blueberries', 'tomato', 'tomatoes',
                'potato', 'potatoes', 'onion', 'onions', 'carrot', 'carrots', 'lettuce',
                'spinach', 'broccoli', 'cucumber', 'bell pepper', 'avocado', 'lemon', 'lime',
                'garlic', 'ginger', 'celery', 'mushroom', 'mushrooms', 'corn', 'peas'
            ],
            dairy: [
                'milk', 'cheese', 'butter', 'yogurt', 'cream', 'eggs', 'sour cream',
                'cottage cheese', 'mozzarella', 'cheddar', 'parmesan', 'ice cream'
            ],
            meat: [
                'chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'turkey', 'ham',
                'bacon', 'sausage', 'ground beef', 'steak', 'lamb', 'shrimp', 'crab'
            ],
            pantry: [
                'bread', 'rice', 'pasta', 'flour', 'sugar', 'salt', 'pepper', 'oil',
                'olive oil', 'vinegar', 'cereal', 'oats', 'beans', 'lentils', 'quinoa',
                'canned tomatoes', 'tomato sauce', 'pasta sauce', 'honey', 'maple syrup'
            ],
            snacks: [
                'chips', 'crackers', 'cookies', 'chocolate', 'candy', 'nuts', 'almonds',
                'peanuts', 'popcorn', 'granola bars', 'pretzels', 'trail mix'
            ]
        };
        
        this.commonMisspellings = {
            'bannana': 'banana',
            'tomatoe': 'tomato',
            'potatoe': 'potato',
            'chiken': 'chicken',
            'chees': 'cheese',
            'bred': 'bread'
        };
    }
    
    processCommand(transcript) {
        if (!transcript || typeof transcript !== 'string') {
            return { error: 'Invalid input' };
        }
        
        const cleanText = this.cleanText(transcript);
        const action = this.extractAction(cleanText);
        
        switch (action) {
            case 'add':
                return this.processAddCommand(cleanText);
            case 'remove':
                return this.processRemoveCommand(cleanText);
            case 'search':
                return this.processSearchCommand(cleanText);
            case 'clear':
                return { action: 'clear', success: true };
            default:
                // Try to extract items even without explicit action
                const items = this.extractItems(cleanText);
                if (items.length > 0) {
                    return {
                        action: 'add',
                        items: items,
                        success: true
                    };
                }
                return { error: 'Could not understand the command', originalText: transcript };
        }
    }
    
    cleanText(text) {
        return text.toLowerCase()
            .replace(/[.,!?;]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    }
    
    extractAction(text) {
        for (const [action, keywords] of Object.entries(this.actionKeywords)) {
            for (const keyword of keywords) {
                if (text.includes(keyword)) {
                    return action;
                }
            }
        }
        return null;
    }
    
    processAddCommand(text) {
        const items = this.extractItems(text);
        if (items.length === 0) {
            return { error: 'No items found to add' };
        }
        
        return {
            action: 'add',
            items: items,
            success: true
        };
    }
    
    processRemoveCommand(text) {
        const items = this.extractItems(text);
        if (items.length === 0) {
            return { error: 'No items found to remove' };
        }
        
        return {
            action: 'remove',
            items: items.map(item => ({ name: item.name })),
            success: true
        };
    }
    
    processSearchCommand(text) {
        const items = this.extractItems(text);
        const searchTerms = this.extractSearchTerms(text);
        
        return {
            action: 'search',
            items: items,
            searchTerms: searchTerms,
            success: true
        };
    }
    
    extractItems(text) {
        const items = [];
        const words = text.split(' ');
        
        // Use compromise.js for better NLP if available
        if (typeof nlp !== 'undefined') {
            const doc = nlp(text);
            const nouns = doc.nouns().out('array');
            
            for (const noun of nouns) {
                const item = this.createItemFromNoun(noun, text);
                if (item) {
                    items.push(item);
                }
            }
        } else {
            // Fallback to simple keyword matching
            items.push(...this.extractItemsSimple(text));
        }
        
        return items;
    }
    
    extractItemsSimple(text) {
        const items = [];
        const words = text.split(' ');
        
        // Check each category for matches
        for (const [category, categoryItems] of Object.entries(this.categories)) {
            for (const item of categoryItems) {
                if (text.includes(item)) {
                    const quantity = this.extractQuantityForItem(text, item);
                    items.push({
                        name: item,
                        category: category,
                        quantity: quantity.amount,
                        unit: quantity.unit
                    });
                }
            }
        }
        
        return items;
    }
    
    createItemFromNoun(noun, fullText) {
        const correctedNoun = this.correctSpelling(noun.toLowerCase());
        const category = this.categorizeItem(correctedNoun);
        
        if (category) {
            const quantity = this.extractQuantityForItem(fullText, correctedNoun);
            return {
                name: correctedNoun,
                category: category,
                quantity: quantity.amount,
                unit: quantity.unit
            };
        }
        
        // If not in predefined categories, still add as 'other'
        if (correctedNoun.length > 2) {
            const quantity = this.extractQuantityForItem(fullText, correctedNoun);
            return {
                name: correctedNoun,
                category: 'other',
                quantity: quantity.amount,
                unit: quantity.unit
            };
        }
        
        return null;
    }
    
    extractQuantityForItem(text, itemName) {
        const words = text.split(' ');
        const itemIndex = words.findIndex(word => word.includes(itemName));
        
        let quantity = { amount: 1, unit: null };
        
        // Look for quantity before the item
        for (let i = Math.max(0, itemIndex - 3); i < itemIndex; i++) {
            const word = words[i];
            
            // Check for numbers
            const numMatch = word.match(/\d+/);
            if (numMatch) {
                quantity.amount = parseInt(numMatch[0]);
            }
            
            // Check for written numbers
            if (this.quantityKeywords.numbers[word]) {
                quantity.amount = this.quantityKeywords.numbers[word];
            }
            
            // Check for units
            if (this.quantityKeywords.units[word]) {
                quantity.unit = this.quantityKeywords.units[word];
            }
        }
        
        // Look for units after the item
        for (let i = itemIndex + 1; i < Math.min(words.length, itemIndex + 3); i++) {
            const word = words[i];
            if (this.quantityKeywords.units[word]) {
                quantity.unit = this.quantityKeywords.units[word];
                break;
            }
        }
        
        return quantity;
    }
    
    categorizeItem(itemName) {
        for (const [category, items] of Object.entries(this.categories)) {
            if (items.includes(itemName) || items.some(item => item.includes(itemName))) {
                return category;
            }
        }
        return 'other';
    }
    
    correctSpelling(word) {
        return this.commonMisspellings[word] || word;
    }
    
    extractSearchTerms(text) {
        // Extract additional search criteria like brand, price range, etc.
        const terms = {
            brand: null,
            priceRange: null,
            organic: false,
            size: null
        };
        
        // Check for organic
        if (text.includes('organic')) {
            terms.organic = true;
        }
        
        // Extract price range
        const priceMatch = text.match(/under \$(\d+)|less than \$(\d+)|below \$(\d+)/);
        if (priceMatch) {
            terms.priceRange = { max: parseInt(priceMatch[1]) };
        }
        
        // Extract size indicators
        const sizeWords = ['small', 'medium', 'large', 'extra large', 'xl', 'l', 'm', 's'];
        for (const size of sizeWords) {
            if (text.includes(size)) {
                terms.size = size;
                break;
            }
        }
        
        return terms;
    }
    
    // Get suggestions based on partial input
    getSuggestions(partialText) {
        const suggestions = [];
        const cleanText = this.cleanText(partialText);
        
        // Search through all categories for matches
        for (const [category, items] of Object.entries(this.categories)) {
            for (const item of items) {
                if (item.startsWith(cleanText) || item.includes(cleanText)) {
                    suggestions.push({
                        name: item,
                        category: category,
                        confidence: item.startsWith(cleanText) ? 0.9 : 0.6
                    });
                }
            }
        }
        
        return suggestions.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
    }
    
    // Add new item to categories for learning
    learnNewItem(itemName, category) {
        if (this.categories[category]) {
            if (!this.categories[category].includes(itemName.toLowerCase())) {
                this.categories[category].push(itemName.toLowerCase());
                return true;
            }
        }
        return false;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = NLPProcessor;
} else {
    window.NLPProcessor = NLPProcessor;
}