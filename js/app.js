class VoiceShoppingApp {
    constructor() {
        this.voiceRecognition = null;
        this.nlpProcessor = null;
        this.shoppingList = null;
        this.smartSuggestions = null;
        this.voiceSearch = null;
        
        this.currentMode = 'list'; // 'list' or 'search'
        this.isProcessing = false;
        
        // DOM elements
        this.elements = {
            voiceBtn: null,
            searchBtn: null,
            voiceStatus: null,
            voiceTranscript: null,
            shoppingList: null,
            emptyState: null,
            itemCount: null,
            categoryBtns: null,
            suggestionsList: null,
            searchResults: null,
            loadingOverlay: null,
            toastContainer: null
        };
        
        this.init();
    }
    
    async init() {
        try {
            // Initialize components
            this.voiceRecognition = new VoiceRecognition();
            this.nlpProcessor = new NLPProcessor();
            this.shoppingList = new ShoppingListManager();
            this.smartSuggestions = new SmartSuggestions(this.shoppingList);
            this.voiceSearch = new VoiceSearch(this.voiceRecognition, this.nlpProcessor);
            
            // Get DOM elements
            this.getDOMElements();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Setup component callbacks
            this.setupCallbacks();
            
            // Initial UI update
            this.updateUI();
            
            // Check microphone permissions
            await this.checkMicrophonePermissions();
            
            // Load initial suggestions
            this.loadSuggestions();
            
            console.log('Voice Shopping App initialized successfully');
            
        } catch (error) {
            console.error('Failed to initialize app:', error);
            this.showToast('Failed to initialize the application', 'error');
        }
    }
    
    getDOMElements() {
        this.elements = {
            voiceBtn: document.getElementById('voiceBtn'),
            searchBtn: document.getElementById('searchBtn'),
            voiceStatus: document.getElementById('voiceStatus'),
            voiceTranscript: document.getElementById('voiceTranscript'),
            shoppingList: document.getElementById('shoppingList'),
            emptyState: document.getElementById('emptyState'),
            itemCount: document.getElementById('itemCount'),
            categoryBtns: document.querySelectorAll('.category-btn'),
            suggestionsList: document.getElementById('suggestionsList'),
            searchResults: document.getElementById('searchResults'),
            loadingOverlay: document.getElementById('loadingOverlay'),
            toastContainer: document.getElementById('toastContainer')
        };
    }
    
    setupEventListeners() {
        // Voice button
        if (this.elements.voiceBtn) {
            this.elements.voiceBtn.addEventListener('click', () => {
                this.handleVoiceButtonClick();
            });
        }
        
        // Search button
        if (this.elements.searchBtn) {
            this.elements.searchBtn.addEventListener('click', () => {
                this.handleSearchButtonClick();
            });
        }
        
        // Category buttons
        this.elements.categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.handleCategoryFilter(e.target.dataset.category);
            });
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === ' ' && e.ctrlKey) {
                e.preventDefault();
                this.handleVoiceButtonClick();
            }
            if (e.key === 's' && e.ctrlKey) {
                e.preventDefault();
                this.handleSearchButtonClick();
            }
        });
    }
    
    setupCallbacks() {
        // Voice recognition callbacks
        this.voiceRecognition.onStart(() => {
            this.updateVoiceStatus('Listening...', 'listening');
            this.elements.voiceBtn.classList.add('listening');
        });
        
        this.voiceRecognition.onResult((result) => {
            if (result.interim) {
                this.elements.voiceTranscript.textContent = result.interim;
            }
            
            if (result.final) {
                this.elements.voiceTranscript.textContent = result.final;
                this.processVoiceCommand(result.final);
            }
        });
        
        this.voiceRecognition.onError((error) => {
            this.updateVoiceStatus('Error: ' + error, 'error');
            this.elements.voiceBtn.classList.remove('listening', 'processing');
            this.showToast(error, 'error');
        });
        
        this.voiceRecognition.onEnd(() => {
            this.updateVoiceStatus('Ready to listen...', 'ready');
            this.elements.voiceBtn.classList.remove('listening', 'processing');
        });
        
        // Shopping list callbacks
        this.shoppingList.onItemAdded((item) => {
            this.updateUI();
            this.showToast(`Added ${item.displayName} to your list`, 'success');
            this.smartSuggestions.learnFromPurchase(item.name, item.category);
            this.loadSuggestions();
        });
        
        this.shoppingList.onItemRemoved((item) => {
            this.updateUI();
            this.showToast(`Removed ${item.displayName} from your list`, 'success');
        });
        
        this.shoppingList.onItemUpdated((item) => {
            this.updateUI();
            this.showToast(`Updated ${item.displayName}`, 'success');
        });
        
        this.shoppingList.onListCleared(() => {
            this.updateUI();
            this.showToast('Shopping list cleared', 'success');
        });
        
        this.shoppingList.onFilterChanged((category) => {
            this.updateCategoryButtons(category);
            this.updateUI();
        });
        
        // Voice search callbacks
        this.voiceSearch.onSearchStart(() => {
            this.updateVoiceStatus('Searching...', 'searching');
            this.elements.searchBtn.classList.add('searching');
        });
        
        this.voiceSearch.onSearchResults((results, query) => {
            this.displaySearchResults(results, query);
            this.showToast(`Found ${results.length} products`, 'success');
        });
        
        this.voiceSearch.onSearchError((error) => {
            this.showToast('Search error: ' + error, 'error');
            this.elements.searchBtn.classList.remove('searching');
        });
        
        this.voiceSearch.onSearchEnd(() => {
            this.elements.searchBtn.classList.remove('searching');
        });
    }
    
    handleVoiceButtonClick() {
        if (this.isProcessing) return;
        
        this.currentMode = 'list';
        
        if (this.voiceRecognition.isCurrentlyListening()) {
            this.voiceRecognition.stop();
        } else {
            const started = this.voiceRecognition.start();
            if (!started) {
                this.showToast('Could not start voice recognition', 'error');
            }
        }
    }
    
    handleSearchButtonClick() {
        if (this.isProcessing) return;
        
        this.currentMode = 'search';
        
        if (this.voiceSearch.isCurrentlySearching()) {
            this.voiceSearch.stopVoiceSearch();
        } else {
            const started = this.voiceSearch.startVoiceSearch();
            if (!started) {
                this.showToast('Could not start voice search', 'error');
            }
        }
    }
    
    async processVoiceCommand(transcript) {
        if (!transcript || this.isProcessing) return;
        
        this.isProcessing = true;
        this.showLoading(true);
        this.updateVoiceStatus('Processing...', 'processing');
        this.elements.voiceBtn.classList.add('processing');
        
        try {
            // Add small delay for better UX
            await new Promise(resolve => setTimeout(resolve, 500));
            
            const result = this.nlpProcessor.processCommand(transcript);
            
            if (result.success) {
                await this.executeCommand(result);
            } else {
                this.showToast(result.error || 'Could not understand the command', 'warning');
            }
            
        } catch (error) {
            console.error('Error processing voice command:', error);
            this.showToast('Error processing command', 'error');
        } finally {
            this.isProcessing = false;
            this.showLoading(false);
            this.elements.voiceBtn.classList.remove('processing');
        }
    }
    
    async executeCommand(command) {
        switch (command.action) {
            case 'add':
                if (command.items && command.items.length > 0) {
                    const results = this.shoppingList.addItems(command.items);
                    const successCount = results.filter(r => r.success).length;
                    
                    if (successCount > 0) {
                        const itemNames = results
                            .filter(r => r.success)
                            .map(r => r.item.displayName)
                            .join(', ');
                        this.showToast(`Added: ${itemNames}`, 'success');
                    }
                }
                break;
                
            case 'remove':
                if (command.items && command.items.length > 0) {
                    for (const item of command.items) {
                        const result = this.shoppingList.removeItem(item.name);
                        if (result.success) {
                            this.showToast(`Removed ${result.item.displayName}`, 'success');
                        } else {
                            this.showToast(`Could not find ${item.name}`, 'warning');
                        }
                    }
                }
                break;
                
            case 'clear':
                this.shoppingList.clearList();
                break;
                
            case 'search':
                // This is handled by voice search component
                break;
                
            default:
                this.showToast('Unknown command', 'warning');
        }
    }
    
    handleCategoryFilter(category) {
        this.shoppingList.setFilter(category);
    }
    
    updateCategoryButtons(activeCategory) {
        this.elements.categoryBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === activeCategory);
        });
    }
    
    updateUI() {
        this.updateShoppingList();
        this.updateItemCount();
        this.updateEmptyState();
    }
    
    updateShoppingList() {
        const items = this.shoppingList.getFilteredItems();
        
        if (!this.elements.shoppingList) return;
        
        this.elements.shoppingList.innerHTML = '';
        
        items.forEach(item => {
            const itemElement = this.createItemElement(item);
            this.elements.shoppingList.appendChild(itemElement);
        });
    }
    
    createItemElement(item) {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'list-item';
        itemDiv.dataset.itemId = item.id;
        
        const quantityText = item.quantity > 1 ? 
            `${item.quantity}${item.unit ? ' ' + item.unit : ''}` : '';
        
        itemDiv.innerHTML = `
            <div class="item-info">
                <span class="item-category">${item.category}</span>
                <span class="item-name">${item.displayName}</span>
                ${quantityText ? `<span class="item-quantity">(${quantityText})</span>` : ''}
            </div>
            <div class="item-actions">
                <button class="action-btn edit-btn" onclick="app.editItem('${item.id}')">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete-btn" onclick="app.deleteItem('${item.id}')">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        return itemDiv;
    }
    
    updateItemCount() {
        if (!this.elements.itemCount) return;
        
        const count = this.shoppingList.getFilteredItems().length;
        this.elements.itemCount.textContent = `${count} item${count !== 1 ? 's' : ''}`;
    }
    
    updateEmptyState() {
        if (!this.elements.emptyState) return;
        
        const hasItems = this.shoppingList.getFilteredItems().length > 0;
        this.elements.emptyState.style.display = hasItems ? 'none' : 'block';
    }
    
    updateVoiceStatus(message, type = 'ready') {
        if (!this.elements.voiceStatus) return;
        
        this.elements.voiceStatus.textContent = message;
        this.elements.voiceStatus.className = `voice-status ${type}`;
    }
    
    loadSuggestions() {
        if (!this.elements.suggestionsList) return;
        
        const suggestions = this.smartSuggestions.generateSuggestions(6);
        
        this.elements.suggestionsList.innerHTML = '';
        
        suggestions.forEach(suggestion => {
            const suggestionElement = document.createElement('button');
            suggestionElement.className = 'suggestion-item';
            suggestionElement.textContent = suggestion.name;
            suggestionElement.title = suggestion.reason;
            
            suggestionElement.addEventListener('click', () => {
                this.addSuggestionToList(suggestion);
            });
            
            this.elements.suggestionsList.appendChild(suggestionElement);
        });
    }
    
    addSuggestionToList(suggestion) {
        const result = this.shoppingList.addItem({
            name: suggestion.name,
            category: suggestion.category
        });
        
        if (result.success) {
            this.loadSuggestions(); // Refresh suggestions
        }
    }
    
    displaySearchResults(results, query) {
        if (!this.elements.searchResults) return;
        
        this.elements.searchResults.innerHTML = '';
        
        if (results.length === 0) {
            this.elements.searchResults.innerHTML = `
                <div class="no-results">
                    <p>No products found for "${query}"</p>
                    <p>Try a different search term or check the spelling.</p>
                </div>
            `;
            return;
        }
        
        results.forEach(product => {
            const resultElement = document.createElement('div');
            resultElement.className = 'search-result-item';
            
            resultElement.innerHTML = `
                <div class="product-info">
                    <h4>${product.name}</h4>
                    <p class="product-details">
                        <span class="brand">${product.brand}</span> • 
                        <span class="size">${product.size}</span> • 
                        <span class="price">$${product.price.toFixed(2)}</span>
                        ${product.organic ? ' • <span class="organic">Organic</span>' : ''}
                    </p>
                </div>
                <button class="add-product-btn" onclick="app.addProductToList('${product.name}', '${product.category}')">
                    <i class="fas fa-plus"></i> Add
                </button>
            `;
            
            this.elements.searchResults.appendChild(resultElement);
        });
    }
    
    // Public methods for UI interactions
    editItem(itemId) {
        const item = this.shoppingList.getItems().find(i => i.id === itemId);
        if (!item) return;
        
        const newQuantity = prompt(`Edit quantity for ${item.displayName}:`, item.quantity);
        if (newQuantity && !isNaN(newQuantity)) {
            this.shoppingList.updateItem(itemId, { quantity: parseInt(newQuantity) });
        }
    }
    
    deleteItem(itemId) {
        const item = this.shoppingList.getItems().find(i => i.id === itemId);
        if (!item) return;
        
        if (confirm(`Remove ${item.displayName} from your shopping list?`)) {
            this.shoppingList.removeItem({ id: itemId });
        }
    }
    
    addProductToList(productName, category) {
        this.shoppingList.addItem({
            name: productName,
            category: category
        });
    }
    
    showLoading(show) {
        if (!this.elements.loadingOverlay) return;
        
        if (show) {
            this.elements.loadingOverlay.classList.remove('hidden');
        } else {
            this.elements.loadingOverlay.classList.add('hidden');
        }
    }
    
    showToast(message, type = 'info') {
        if (!this.elements.toastContainer) return;
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()" style="background:none;border:none;color:inherit;margin-left:10px;cursor:pointer;">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.elements.toastContainer.appendChild(toast);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }
    
    async checkMicrophonePermissions() {
        try {
            const hasAccess = await this.voiceRecognition.testMicrophone();
            if (!hasAccess) {
                this.showToast('Microphone access is required for voice commands', 'warning');
            }
        } catch (error) {
            console.error('Microphone permission check failed:', error);
        }
    }
}

// Initialize the app when DOM is loaded
let app;

document.addEventListener('DOMContentLoaded', () => {
    app = new VoiceShoppingApp();
});

// Export for global access
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceShoppingApp;
} else {
    window.VoiceShoppingApp = VoiceShoppingApp;
}