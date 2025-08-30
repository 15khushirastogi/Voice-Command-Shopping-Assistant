class SmartSuggestions {
    constructor(shoppingListManager) {
        this.shoppingList = shoppingListManager;
        this.storageKey = 'voiceShoppingSuggestions';
        this.userPreferences = {
            frequentItems: {},
            categoryPreferences: {},
            timeBasedPatterns: {},
            lastPurchases: []
        };
        
        this.seasonalItems = {
            spring: {
                produce: ['asparagus', 'artichokes', 'spring onions', 'peas', 'strawberries', 'rhubarb'],
                other: ['spring cleaning supplies', 'allergy medicine']
            },
            summer: {
                produce: ['tomatoes', 'corn', 'watermelon', 'peaches', 'berries', 'zucchini', 'bell peppers'],
                other: ['sunscreen', 'ice cream', 'grilling supplies', 'bottled water']
            },
            fall: {
                produce: ['apples', 'pumpkins', 'squash', 'sweet potatoes', 'cranberries', 'pears'],
                other: ['cinnamon', 'nutmeg', 'baking supplies', 'soup ingredients']
            },
            winter: {
                produce: ['citrus fruits', 'root vegetables', 'cabbage', 'brussels sprouts'],
                other: ['hot chocolate', 'soup mixes', 'vitamin c', 'comfort foods']
            }
        };
        
        this.commonPairings = {
            'milk': ['cereal', 'cookies', 'coffee'],
            'bread': ['butter', 'jam', 'peanut butter', 'lunch meat'],
            'pasta': ['tomato sauce', 'parmesan cheese', 'olive oil'],
            'chicken': ['rice', 'vegetables', 'seasoning'],
            'eggs': ['bacon', 'bread', 'milk', 'cheese'],
            'bananas': ['peanut butter', 'oats', 'yogurt'],
            'tomatoes': ['basil', 'mozzarella', 'onions'],
            'ground beef': ['onions', 'garlic', 'tomato sauce', 'pasta'],
            'rice': ['soy sauce', 'vegetables', 'chicken'],
            'yogurt': ['granola', 'berries', 'honey']
        };
        
        this.weeklyEssentials = {
            produce: ['bananas', 'apples', 'onions', 'garlic'],
            dairy: ['milk', 'eggs', 'butter'],
            pantry: ['bread', 'rice', 'pasta'],
            other: ['toilet paper', 'dish soap']
        };
        
        this.loadPreferences();
    }
    
    // Generate suggestions based on various factors
    generateSuggestions(maxSuggestions = 6) {
        const suggestions = [];
        
        // Get different types of suggestions
        const frequentSuggestions = this.getFrequentItemSuggestions(2);
        const seasonalSuggestions = this.getSeasonalSuggestions(2);
        const pairingSuggestions = this.getPairingSuggestions(2);
        const essentialSuggestions = this.getEssentialSuggestions(2);
        
        // Combine and prioritize suggestions
        suggestions.push(...frequentSuggestions);
        suggestions.push(...seasonalSuggestions);
        suggestions.push(...pairingSuggestions);
        suggestions.push(...essentialSuggestions);
        
        // Remove duplicates and items already in the list
        const uniqueSuggestions = this.removeDuplicatesAndExisting(suggestions);
        
        // Sort by priority and return limited number
        return uniqueSuggestions
            .sort((a, b) => b.priority - a.priority)
            .slice(0, maxSuggestions);
    }
    
    // Get suggestions based on frequently purchased items
    getFrequentItemSuggestions(count = 2) {
        const suggestions = [];
        const sortedFrequent = Object.entries(this.userPreferences.frequentItems)
            .sort(([,a], [,b]) => b.count - a.count)
            .slice(0, count * 2); // Get more to filter
        
        for (const [itemName, data] of sortedFrequent) {
            if (suggestions.length >= count) break;
            
            // Check if it's been a while since last purchase
            const daysSinceLastPurchase = this.getDaysSinceLastPurchase(itemName);
            if (daysSinceLastPurchase >= data.averageDaysBetween * 0.8) {
                suggestions.push({
                    name: itemName,
                    category: data.category || 'other',
                    reason: `You usually buy this every ${data.averageDaysBetween} days`,
                    type: 'frequent',
                    priority: 0.9,
                    confidence: Math.min(data.count / 10, 1)
                });
            }
        }
        
        return suggestions;
    }
    
    // Get seasonal suggestions
    getSeasonalSuggestions(count = 2) {
        const suggestions = [];
        const currentSeason = this.getCurrentSeason();
        const seasonalItems = this.seasonalItems[currentSeason];
        
        // Combine all seasonal items
        const allSeasonalItems = [];
        for (const [category, items] of Object.entries(seasonalItems)) {
            for (const item of items) {
                allSeasonalItems.push({ name: item, category });
            }
        }
        
        // Randomly select seasonal items
        const shuffled = this.shuffleArray([...allSeasonalItems]);
        
        for (let i = 0; i < Math.min(count, shuffled.length); i++) {
            const item = shuffled[i];
            suggestions.push({
                name: item.name,
                category: item.category === 'other' ? 'other' : 'produce',
                reason: `Perfect for ${currentSeason}`,
                type: 'seasonal',
                priority: 0.7,
                confidence: 0.8
            });
        }
        
        return suggestions;
    }
    
    // Get pairing suggestions based on current list
    getPairingSuggestions(count = 2) {
        const suggestions = [];
        const currentItems = this.shoppingList.getItems().map(item => item.name);
        
        for (const currentItem of currentItems) {
            if (suggestions.length >= count) break;
            
            const pairings = this.commonPairings[currentItem];
            if (pairings) {
                for (const pairing of pairings) {
                    if (suggestions.length >= count) break;
                    
                    suggestions.push({
                        name: pairing,
                        category: this.categorizeItem(pairing),
                        reason: `Goes well with ${currentItem}`,
                        type: 'pairing',
                        priority: 0.8,
                        confidence: 0.7
                    });
                }
            }
        }
        
        return suggestions;
    }
    
    // Get essential items suggestions
    getEssentialSuggestions(count = 2) {
        const suggestions = [];
        const daysSinceLastShopping = this.getDaysSinceLastShopping();
        
        if (daysSinceLastShopping >= 7) {
            // Suggest weekly essentials
            const allEssentials = [];
            for (const [category, items] of Object.entries(this.weeklyEssentials)) {
                for (const item of items) {
                    allEssentials.push({ name: item, category });
                }
            }
            
            const shuffled = this.shuffleArray([...allEssentials]);
            
            for (let i = 0; i < Math.min(count, shuffled.length); i++) {
                const item = shuffled[i];
                suggestions.push({
                    name: item.name,
                    category: item.category,
                    reason: 'Weekly essential',
                    type: 'essential',
                    priority: 0.6,
                    confidence: 0.6
                });
            }
        }
        
        return suggestions;
    }
    
    // Learn from user behavior
    learnFromPurchase(itemName, category) {
        const now = new Date();
        
        // Update frequent items
        if (!this.userPreferences.frequentItems[itemName]) {
            this.userPreferences.frequentItems[itemName] = {
                count: 0,
                category: category,
                lastPurchased: null,
                averageDaysBetween: 7,
                purchases: []
            };
        }
        
        const itemData = this.userPreferences.frequentItems[itemName];
        itemData.count++;
        
        // Calculate average days between purchases
        if (itemData.lastPurchased) {
            const daysBetween = Math.floor((now - new Date(itemData.lastPurchased)) / (1000 * 60 * 60 * 24));
            itemData.purchases.push(daysBetween);
            
            // Keep only last 10 purchases for average calculation
            if (itemData.purchases.length > 10) {
                itemData.purchases = itemData.purchases.slice(-10);
            }
            
            itemData.averageDaysBetween = Math.round(
                itemData.purchases.reduce((sum, days) => sum + days, 0) / itemData.purchases.length
            );
        }
        
        itemData.lastPurchased = now.toISOString();
        
        // Update category preferences
        if (!this.userPreferences.categoryPreferences[category]) {
            this.userPreferences.categoryPreferences[category] = 0;
        }
        this.userPreferences.categoryPreferences[category]++;
        
        // Update last purchases
        this.userPreferences.lastPurchases.unshift({
            item: itemName,
            category: category,
            date: now.toISOString()
        });
        
        // Keep only last 50 purchases
        if (this.userPreferences.lastPurchases.length > 50) {
            this.userPreferences.lastPurchases = this.userPreferences.lastPurchases.slice(0, 50);
        }
        
        this.savePreferences();
    }
    
    // Get personalized suggestions based on time patterns
    getTimeBasedSuggestions() {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const hour = now.getHours();
        
        const suggestions = [];
        
        // Weekend suggestions
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            suggestions.push(
                { name: 'coffee', reason: 'Weekend morning treat' },
                { name: 'pastries', reason: 'Weekend breakfast' }
            );
        }
        
        // Evening suggestions
        if (hour >= 17) {
            suggestions.push(
                { name: 'dinner ingredients', reason: 'Dinner time approaching' },
                { name: 'wine', reason: 'Evening relaxation' }
            );
        }
        
        // Morning suggestions
        if (hour >= 6 && hour <= 10) {
            suggestions.push(
                { name: 'breakfast items', reason: 'Morning essentials' },
                { name: 'coffee', reason: 'Morning energy boost' }
            );
        }
        
        return suggestions;
    }
    
    // Utility methods
    getCurrentSeason() {
        const month = new Date().getMonth();
        if (month >= 2 && month <= 4) return 'spring';
        if (month >= 5 && month <= 7) return 'summer';
        if (month >= 8 && month <= 10) return 'fall';
        return 'winter';
    }
    
    getDaysSinceLastPurchase(itemName) {
        const itemData = this.userPreferences.frequentItems[itemName];
        if (!itemData || !itemData.lastPurchased) return Infinity;
        
        const now = new Date();
        const lastPurchase = new Date(itemData.lastPurchased);
        return Math.floor((now - lastPurchase) / (1000 * 60 * 60 * 24));
    }
    
    getDaysSinceLastShopping() {
        if (this.userPreferences.lastPurchases.length === 0) return Infinity;
        
        const now = new Date();
        const lastShopping = new Date(this.userPreferences.lastPurchases[0].date);
        return Math.floor((now - lastShopping) / (1000 * 60 * 60 * 24));
    }
    
    categorizeItem(itemName) {
        // Simple categorization - could be enhanced with NLP
        const categories = {
            produce: ['apple', 'banana', 'tomato', 'onion', 'garlic', 'vegetables'],
            dairy: ['milk', 'cheese', 'butter', 'yogurt', 'eggs'],
            meat: ['chicken', 'beef', 'pork', 'fish'],
            pantry: ['bread', 'rice', 'pasta', 'flour', 'sugar'],
            snacks: ['cookies', 'chips', 'crackers']
        };
        
        for (const [category, items] of Object.entries(categories)) {
            if (items.some(item => itemName.toLowerCase().includes(item))) {
                return category;
            }
        }
        
        return 'other';
    }
    
    removeDuplicatesAndExisting(suggestions) {
        const currentItems = this.shoppingList.getItems().map(item => item.name.toLowerCase());
        const seen = new Set();
        
        return suggestions.filter(suggestion => {
            const key = suggestion.name.toLowerCase();
            if (seen.has(key) || currentItems.includes(key)) {
                return false;
            }
            seen.add(key);
            return true;
        });
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    // Storage methods
    savePreferences() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify({
                userPreferences: this.userPreferences,
                lastUpdated: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Failed to save preferences:', error);
        }
    }
    
    loadPreferences() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.userPreferences = {
                    ...this.userPreferences,
                    ...data.userPreferences
                };
            }
        } catch (error) {
            console.error('Failed to load preferences:', error);
        }
    }
    
    // Reset preferences (for testing or user request)
    resetPreferences() {
        this.userPreferences = {
            frequentItems: {},
            categoryPreferences: {},
            timeBasedPatterns: {},
            lastPurchases: []
        };
        this.savePreferences();
    }
    
    // Get analytics for user
    getAnalytics() {
        const totalPurchases = this.userPreferences.lastPurchases.length;
        const categoryStats = Object.entries(this.userPreferences.categoryPreferences)
            .sort(([,a], [,b]) => b - a);
        const topItems = Object.entries(this.userPreferences.frequentItems)
            .sort(([,a], [,b]) => b.count - a.count)
            .slice(0, 10);
        
        return {
            totalPurchases,
            favoriteCategories: categoryStats,
            mostFrequentItems: topItems,
            shoppingFrequency: this.calculateShoppingFrequency()
        };
    }
    
    calculateShoppingFrequency() {
        if (this.userPreferences.lastPurchases.length < 2) {
            return 'Not enough data';
        }
        
        const purchases = this.userPreferences.lastPurchases.slice(0, 10);
        const intervals = [];
        
        for (let i = 0; i < purchases.length - 1; i++) {
            const current = new Date(purchases[i].date);
            const next = new Date(purchases[i + 1].date);
            const days = Math.floor((current - next) / (1000 * 60 * 60 * 24));
            intervals.push(days);
        }
        
        const averageInterval = intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
        
        if (averageInterval <= 3) return 'Very frequent (every few days)';
        if (averageInterval <= 7) return 'Weekly';
        if (averageInterval <= 14) return 'Bi-weekly';
        return 'Monthly or less';
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = SmartSuggestions;
} else {
    window.SmartSuggestions = SmartSuggestions;
}