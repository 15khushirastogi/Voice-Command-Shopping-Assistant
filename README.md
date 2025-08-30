# Voice Command Shopping Assistant

A modern, voice-controlled shopping list manager with smart suggestions and natural language processing capabilities.

## Live Link : https://voice-command-shopping-ml.vercel.app/

## Features

### 🎤 Voice Input

- **Voice Command Recognition**: Add items using natural voice commands ("Add milk", "I need apples")
- **Natural Language Processing**: Understands varied phrases and extracts items, quantities, and categories
- **Multilingual Support**: Supports multiple languages for voice commands
- **Real-time Transcription**: See your voice commands as they're being processed

### 🧠 Smart Suggestions

- **Product Recommendations**: Based on shopping history and preferences
- **Seasonal Items**: Suggests seasonal products and items on sale
- **Smart Pairings**: Recommends complementary items (e.g., suggest chips with dip)
- **Weekly Essentials**: Suggests commonly needed items

### 📝 Shopping List Management

- **Add/Remove Items**: Voice-controlled list management
- **Auto-Categorization**: Items are automatically sorted into categories (produce, dairy, etc.)
- **Quantity Management**: Specify quantities using voice ("Add 2 bottles of water")
- **Category Filtering**: Filter items by category for better organization
- **Persistent Storage**: Your list is saved locally and persists between sessions

### 🔍 Voice-Activated Search

- **Product Search**: Find specific items by voice ("Find organic apples")
- **Advanced Filtering**: Search by brand, size, price range, and organic options
- **Mock Product Database**: Includes a comprehensive database of common grocery items
- **Search Results**: Display matching products with details and quick-add functionality

### 🎨 User Interface

- **Minimalist Design**: Clean, mobile-optimized interface
- **Visual Feedback**: Real-time status updates and animations
- **Toast Notifications**: User-friendly success/error messages
- **Loading States**: Clear feedback during processing
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Technology Stack

- **Frontend**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Voice Recognition**: Web Speech API
- **NLP Processing**: Compromise.js library for natural language understanding
- **Storage**: LocalStorage for data persistence
- **Server**: PowerShell HTTP Server (for development)
- **Icons**: Font Awesome

## Getting Started

### Prerequisites

- Modern web browser with Web Speech API support (Chrome, Edge, Safari)
- Microphone access for voice commands
- PowerShell (Windows) for running the development server

### Installation

1. **Clone or download the project files**

   ```
   Voice-Command-Shopping/
   ├── index.html
   ├── styles.css
   ├── server.ps1
   ├── js/
   │   ├── app.js
   │   ├── voiceRecognition.js
   │   ├── nlpProcessor.js
   │   ├── shoppingList.js
   │   ├── smartSuggestions.js
   │   └── voiceSearch.js
   └── README.md
   ```

2. **Start the development server**

   ```powershell
   powershell -ExecutionPolicy Bypass -File server.ps1
   ```

3. **Open your browser**
   Navigate to `http://localhost:8000`

4. **Grant microphone permissions**
   Allow microphone access when prompted by your browser

### Usage

#### Voice Commands

**Adding Items:**

- "Add milk to my list"
- "I need 3 apples"
- "Add 2 bottles of water"
- "Put bread on my shopping list"

**Removing Items:**

- "Remove milk from my list"
- "Delete apples"
- "Take bread off my list"

**List Management:**

- "Clear my list"
- "Show me dairy items"

**Voice Search:**

- "Find organic apples"
- "Search for toothpaste under $5"
- "Look for large eggs"

#### Manual Interaction

- **Microphone Button**: Click to start/stop voice recognition
- **Search Button**: Click to start voice search
- **Category Buttons**: Filter items by category
- **Suggestion Items**: Click to add suggested items
- **List Items**: Edit quantities or delete items

## Architecture

### Core Components

1. **VoiceRecognition** (`voiceRecognition.js`)

   - Handles Web Speech API integration
   - Manages microphone permissions
   - Provides real-time transcription
   - Supports multiple languages

2. **NLPProcessor** (`nlpProcessor.js`)

   - Processes natural language commands
   - Extracts items, quantities, and actions
   - Handles spelling corrections
   - Categorizes items automatically

3. **ShoppingListManager** (`shoppingList.js`)

   - Manages shopping list state
   - Handles CRUD operations
   - Provides filtering and search
   - Manages local storage persistence

4. **SmartSuggestions** (`smartSuggestions.js`)

   - Generates intelligent product recommendations
   - Learns from user behavior
   - Provides seasonal and contextual suggestions

5. **VoiceSearch** (`voiceSearch.js`)

   - Handles voice-activated product search
   - Manages mock product database
   - Processes search criteria and filters

6. **VoiceShoppingApp** (`app.js`)
   - Main application controller
   - Coordinates all components
   - Manages UI updates and user interactions

### Data Flow

1. User speaks a command
2. VoiceRecognition captures and transcribes speech
3. NLPProcessor analyzes the command and extracts intent
4. ShoppingListManager executes the action
5. UI updates reflect the changes
6. SmartSuggestions learns from the interaction

## Browser Compatibility

- ✅ Chrome 25+
- ✅ Edge 79+
- ✅ Safari 14.1+
- ❌ Firefox (Web Speech API support limited)
- ❌ Internet Explorer

## Deployment Options

### Local Development

Use the included PowerShell server for local testing and development.

### Production Deployment

The application can be deployed to any static hosting service:

- **Netlify**: Drag and drop deployment
- **Vercel**: Git-based deployment
- **GitHub Pages**: Free hosting for public repositories
- **AWS S3**: Static website hosting
- **Firebase Hosting**: Google's hosting platform

### Deployment Steps

1. Remove `server.ps1` (not needed for production)
2. Upload all files to your hosting service
3. Ensure HTTPS is enabled (required for microphone access)
4. Configure proper MIME types for `.js` and `.css` files

## Troubleshooting

### Common Issues

**Microphone not working:**

- Ensure browser has microphone permissions
- Check if microphone is working in other applications
- Try using HTTPS (required by some browsers)

**Voice recognition not accurate:**

- Speak clearly and at moderate pace
- Reduce background noise
- Check browser language settings

**Items not being added:**

- Check browser console for errors
- Ensure JavaScript is enabled
- Try refreshing the page

**Suggestions not appearing:**

- Add some items first to build history
- Check if localStorage is enabled
- Clear browser cache if needed

## Contributing

This is a demonstration project showcasing voice-controlled web applications. Feel free to:

- Report bugs or issues
- Suggest new features
- Improve the NLP processing
- Add new product categories
- Enhance the UI/UX

## License

This project is open source and available under the MIT License.

## Acknowledgments

- **Web Speech API** for voice recognition capabilities
- **Compromise.js** for natural language processing
- **Font Awesome** for icons
- **Modern CSS** techniques for responsive design

---

**Note**: This application requires microphone access and works best in modern browsers with full Web Speech API support. For the best experience, use Chrome or Edge on desktop/mobile devices.
