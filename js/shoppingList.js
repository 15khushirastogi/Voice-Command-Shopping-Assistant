class ShoppingListManager {
    constructor() {
        this.items = [];
        this.categories = ['all', 'produce', 'dairy', 'meat', 'pantry', 'snacks', 'other'];
        this.currentFilter = 'all';
        this.storageKey = 'voiceShoppingList';
        this.callbacks = {
            onItemAdded: null,
            onItemRemoved: null,
            onItemUpdated: null,
            onListCleared: null,
            onFilterChanged: null
        };
        
        this.loadFromStorage();
    }
    
    // Add item to the shopping list
    addItem(itemData) {
        if (!itemData || !itemData.name) {
            return { success: false, error: 'Item name is required' };
        }
        
        const existingItemIndex = this.items.findIndex(
            item => item.name.toLowerCase() === itemData.name.toLowerCase()
        );
        
        if (existingItemIndex !== -1) {
            // Update existing item quantity
            const existingItem = this.items[existingItemIndex];
            const newQuantity = (existingItem.quantity || 1) + (itemData.quantity || 1);
            
            this.items[existingItemIndex] = {
                ...existingItem,
                quantity: newQuantity,
                unit: itemData.unit || existingItem.unit,
                updatedAt: new Date().toISOString()
            };
            
            this.saveToStorage();
            
            if (this.callbacks.onItemUpdated) {
                this.callbacks.onItemUpdated(this.items[existingItemIndex]);
            }
            
            return {
                success: true,
                action: 'updated',
                item: this.items[existingItemIndex]
            };
        } else {
            // Add new item
            const newItem = {
                id: this.generateId(),
                name: itemData.name.toLowerCase(),
                displayName: this.capitalizeWords(itemData.name),
                category: itemData.category || 'other',
                quantity: itemData.quantity || 1,
                unit: itemData.unit || null,
                completed: false,
                addedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            this.items.push(newItem);
            this.saveToStorage();
            
            if (this.callbacks.onItemAdded) {
                this.callbacks.onItemAdded(newItem);
            }
            
            return {
                success: true,
                action: 'added',
                item: newItem
            };
        }
    }
    
    // Add multiple items
    addItems(itemsArray) {
        const results = [];
        
        for (const itemData of itemsArray) {
            const result = this.addItem(itemData);
            results.push(result);
        }
        
        return results;
    }
    
    // Remove item from the shopping list
    removeItem(itemIdentifier) {
        let itemIndex = -1;
        
        if (typeof itemIdentifier === 'string') {
            // Remove by name
            itemIndex = this.items.findIndex(
                item => item.name.toLowerCase() === itemIdentifier.toLowerCase() ||
                       item.displayName.toLowerCase() === itemIdentifier.toLowerCase()
            );
        } else if (typeof itemIdentifier === 'object' && itemIdentifier.id) {
            // Remove by ID
            itemIndex = this.items.findIndex(item => item.id === itemIdentifier.id);
        }
        
        if (itemIndex === -1) {
            return { success: false, error: 'Item not found' };
        }
        
        const removedItem = this.items.splice(itemIndex, 1)[0];
        this.saveToStorage();
        
        if (this.callbacks.onItemRemoved) {
            this.callbacks.onItemRemoved(removedItem);
        }
        
        return {
            success: true,
            item: removedItem
        };
    }
    
    // Update item details
    updateItem(itemId, updates) {
        const itemIndex = this.items.findIndex(item => item.id === itemId);
        
        if (itemIndex === -1) {
            return { success: false, error: 'Item not found' };
        }
        
        this.items[itemIndex] = {
            ...this.items[itemIndex],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        this.saveToStorage();
        
        if (this.callbacks.onItemUpdated) {
            this.callbacks.onItemUpdated(this.items[itemIndex]);
        }
        
        return {
            success: true,
            item: this.items[itemIndex]
        };
    }
    
    // Toggle item completion status
    toggleItemCompletion(itemId) {
        const itemIndex = this.items.findIndex(item => item.id === itemId);
        
        if (itemIndex === -1) {
            return { success: false, error: 'Item not found' };
        }
        
        this.items[itemIndex].completed = !this.items[itemIndex].completed;
        this.items[itemIndex].updatedAt = new Date().toISOString();
        
        this.saveToStorage();
        
        if (this.callbacks.onItemUpdated) {
            this.callbacks.onItemUpdated(this.items[itemIndex]);
        }
        
        return {
            success: true,
            item: this.items[itemIndex]
        };
    }
    
    // Clear all items
    clearList() {
        this.items = [];
        this.saveToStorage();
        
        if (this.callbacks.onListCleared) {
            this.callbacks.onListCleared();
        }
        
        return { success: true };
    }
    
    // Get all items or filtered items
    getItems(category = null) {
        if (!category || category === 'all') {
            return [...this.items];
        }
        
        return this.items.filter(item => item.category === category);
    }
    
    // Get items by category with counts
    getItemsByCategory() {
        const categorized = {};
        
        for (const category of this.categories) {
            categorized[category] = this.getItems(category);
        }
        
        return categorized;
    }
    
    // Get item counts by category
    getCategoryCounts() {
        const counts = {};
        
        for (const category of this.categories) {
            if (category === 'all') {
                counts[category] = this.items.length;
            } else {
                counts[category] = this.items.filter(item => item.category === category).length;
            }
        }
        
        return counts;
    }
    
    // Search items
    searchItems(query) {
        if (!query) return this.items;
        
        const searchTerm = query.toLowerCase();
        return this.items.filter(item => 
            item.name.includes(searchTerm) ||
            item.displayName.toLowerCase().includes(searchTerm) ||
            item.category.includes(searchTerm)
        );
    }
    
    // Set category filter
    setFilter(category) {
        if (this.categories.includes(category)) {
            this.currentFilter = category;
            
            if (this.callbacks.onFilterChanged) {
                this.callbacks.onFilterChanged(category);
            }
            
            return { success: true, filter: category };
        }
        
        return { success: false, error: 'Invalid category' };
    }
    
    // Get current filter
    getCurrentFilter() {
        return this.currentFilter;
    }
    
    // Get filtered items based on current filter
    getFilteredItems() {
        return this.getItems(this.currentFilter);
    }
    
    // Get shopping list statistics
    getStatistics() {
        const total = this.items.length;
        const completed = this.items.filter(item => item.completed).length;
        const pending = total - completed;
        const categoryCounts = this.getCategoryCounts();
        
        return {
            total,
            completed,
            pending,
            completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
            categoryCounts
        };
    }
    
    // Export list as text
    exportAsText() {
        if (this.items.length === 0) {
            return 'Shopping list is empty';
        }
        
        let text = 'Shopping List\n';
        text += '=============\n\n';
        
        const categorized = this.getItemsByCategory();
        
        for (const [category, items] of Object.entries(categorized)) {
            if (category !== 'all' && items.length > 0) {
                text += `${this.capitalizeWords(category)}:\n`;
                for (const item of items) {
                    const status = item.completed ? '✓' : '○';
                    const quantity = item.quantity > 1 ? `${item.quantity}${item.unit ? ' ' + item.unit : ''} ` : '';
                    text += `  ${status} ${quantity}${item.displayName}\n`;
                }
                text += '\n';
            }
        }
        
        return text;
    }
    
    // Import items from text
    importFromText(text) {
        const lines = text.split('\n').map(line => line.trim()).filter(line => line);
        const imported = [];
        
        for (const line of lines) {
            // Simple parsing - look for item names
            const match = line.match(/[○✓]?\s*(.+)/);
            if (match) {
                const itemName = match[1].trim();
                if (itemName && !itemName.includes(':')) {
                    const result = this.addItem({ name: itemName });
                    if (result.success) {
                        imported.push(result.item);
                    }
                }
            }
        }
        
        return {
            success: true,
            imported: imported.length,
            items: imported
        };
    }
    
    // Utility methods
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
    
    capitalizeWords(str) {
        return str.replace(/\b\w/g, l => l.toUpperCase());
    }
    
    // Storage methods
    saveToStorage() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify({
                items: this.items,
                currentFilter: this.currentFilter,
                lastUpdated: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
        }
    }
    
    loadFromStorage() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const data = JSON.parse(stored);
                this.items = data.items || [];
                this.currentFilter = data.currentFilter || 'all';
            }
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            this.items = [];
        }
    }
    
    // Callback setters
    onItemAdded(callback) {
        this.callbacks.onItemAdded = callback;
    }
    
    onItemRemoved(callback) {
        this.callbacks.onItemRemoved = callback;
    }
    
    onItemUpdated(callback) {
        this.callbacks.onItemUpdated = callback;
    }
    
    onListCleared(callback) {
        this.callbacks.onListCleared = callback;
    }
    
    onFilterChanged(callback) {
        this.callbacks.onFilterChanged = callback;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShoppingListManager;
} else {
    window.ShoppingListManager = ShoppingListManager;
}