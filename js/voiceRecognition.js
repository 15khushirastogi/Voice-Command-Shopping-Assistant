class VoiceRecognition {
    constructor() {
        this.recognition = null;
        this.isListening = false;
        this.isSupported = false;
        this.language = 'en-US';
        this.supportedLanguages = [
            { code: 'en-US', name: 'English (US)' },
            { code: 'es-ES', name: 'Spanish' },
            { code: 'fr-FR', name: 'French' },
            { code: 'de-DE', name: 'German' },
            { code: 'it-IT', name: 'Italian' },
            { code: 'pt-BR', name: 'Portuguese' },
            { code: 'zh-CN', name: 'Chinese' },
            { code: 'ja-JP', name: 'Japanese' }
        ];
        
        this.callbacks = {
            onResult: null,
            onError: null,
            onStart: null,
            onEnd: null
        };
        
        this.init();
    }
    
    init() {
        // Check if Web Speech API is supported
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.isSupported = true;
            this.setupRecognition();
        } else {
            console.warn('Speech Recognition not supported in this browser');
            this.isSupported = false;
        }
    }
    
    setupRecognition() {
        if (!this.recognition) return;
        
        // Configure recognition settings
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 3;
        this.recognition.lang = this.language;
        
        // Event handlers
        this.recognition.onstart = () => {
            this.isListening = true;
            console.log('Voice recognition started');
            if (this.callbacks.onStart) {
                this.callbacks.onStart();
            }
        };
        
        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                const confidence = event.results[i][0].confidence;
                
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            if (this.callbacks.onResult) {
                this.callbacks.onResult({
                    final: finalTranscript,
                    interim: interimTranscript,
                    confidence: event.results[event.results.length - 1][0].confidence
                });
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.isListening = false;
            
            let errorMessage = 'Speech recognition error';
            switch (event.error) {
                case 'no-speech':
                    errorMessage = 'No speech detected. Please try again.';
                    break;
                case 'audio-capture':
                    errorMessage = 'Microphone not accessible. Please check permissions.';
                    break;
                case 'not-allowed':
                    errorMessage = 'Microphone permission denied. Please enable microphone access.';
                    break;
                case 'network':
                    errorMessage = 'Network error. Please check your connection.';
                    break;
                case 'aborted':
                    errorMessage = 'Speech recognition was aborted.';
                    break;
                default:
                    errorMessage = `Speech recognition error: ${event.error}`;
            }
            
            if (this.callbacks.onError) {
                this.callbacks.onError(errorMessage);
            }
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            console.log('Voice recognition ended');
            if (this.callbacks.onEnd) {
                this.callbacks.onEnd();
            }
        };
    }
    
    start() {
        if (!this.isSupported) {
            if (this.callbacks.onError) {
                this.callbacks.onError('Speech recognition is not supported in this browser');
            }
            return false;
        }
        
        if (this.isListening) {
            this.stop();
            return false;
        }
        
        try {
            this.recognition.start();
            return true;
        } catch (error) {
            console.error('Error starting speech recognition:', error);
            if (this.callbacks.onError) {
                this.callbacks.onError('Failed to start speech recognition');
            }
            return false;
        }
    }
    
    stop() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
    
    abort() {
        if (this.recognition && this.isListening) {
            this.recognition.abort();
        }
    }
    
    setLanguage(languageCode) {
        const isSupported = this.supportedLanguages.some(lang => lang.code === languageCode);
        if (isSupported) {
            this.language = languageCode;
            if (this.recognition) {
                this.recognition.lang = languageCode;
            }
            return true;
        }
        return false;
    }
    
    getLanguage() {
        return this.language;
    }
    
    getSupportedLanguages() {
        return this.supportedLanguages;
    }
    
    isRecognitionSupported() {
        return this.isSupported;
    }
    
    isCurrentlyListening() {
        return this.isListening;
    }
    
    // Callback setters
    onResult(callback) {
        this.callbacks.onResult = callback;
    }
    
    onError(callback) {
        this.callbacks.onError = callback;
    }
    
    onStart(callback) {
        this.callbacks.onStart = callback;
    }
    
    onEnd(callback) {
        this.callbacks.onEnd = callback;
    }
    
    // Test microphone access
    async testMicrophone() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            return true;
        } catch (error) {
            console.error('Microphone test failed:', error);
            return false;
        }
    }
    
    // Get microphone permission status
    async getMicrophonePermission() {
        try {
            const permission = await navigator.permissions.query({ name: 'microphone' });
            return permission.state; // 'granted', 'denied', or 'prompt'
        } catch (error) {
            console.error('Error checking microphone permission:', error);
            return 'unknown';
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VoiceRecognition;
} else {
    window.VoiceRecognition = VoiceRecognition;
}