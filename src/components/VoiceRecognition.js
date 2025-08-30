import React, { useState, useEffect, useRef } from 'react';

const VoiceRecognition = ({ onCommand, isListening, setIsListening, currentCommand }) => {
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
        setIsListening(true);
      };
      
      recognition.onresult = (event) => {
        const command = event.results[0][0].transcript;
        onCommand(command);
      };
      
      recognition.onerror = (event) => {
        setError(`Speech recognition error: ${event.error}`);
        setIsListening(false);
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognitionRef.current = recognition;
    } else {
      setIsSupported(false);
      setError('Speech recognition is not supported in this browser');
    }
  }, [onCommand, setIsListening]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        setError('Failed to start speech recognition');
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  const handleVoiceToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <div className="voice-control">
        <div className="voice-error">
          <i className="fas fa-exclamation-triangle"></i>
          <p>Speech recognition is not supported in this browser.</p>
          <p>Please try using Chrome, Edge, or Safari.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="voice-control">
      <button 
        className={`voice-btn ${isListening ? 'listening' : ''}`}
        onClick={handleVoiceToggle}
        disabled={!!error && error !== 'Speech recognition is not supported in this browser'}
      >
        <i className={`fas ${isListening ? 'fa-stop' : 'fa-microphone'}`}></i>
      </button>
      
      <div className="voice-status">
        {isListening ? (
          <p className="listening-text">
            <i className="fas fa-circle" style={{ color: '#f56565', animation: 'pulse 1s infinite' }}></i>
            Listening... Speak your command
          </p>
        ) : (
          <p>Click the microphone to start voice commands</p>
        )}
      </div>
      
      {error && (
        <div className="voice-error">
          <i className="fas fa-exclamation-circle"></i>
          <p>{error}</p>
        </div>
      )}
      
      {currentCommand && (
        <div className="current-command">
          <strong>Last Command:</strong> "{currentCommand}"
        </div>
      )}
      
      <div className="voice-help">
        <h4>Voice Commands:</h4>
        <ul>
          <li>"Add [item] to list" - Add items</li>
          <li>"Add 3 apples" - Add with quantity</li>
          <li>"Remove [item]" - Remove items</li>
          <li>"Buy milk and bread" - Add multiple items</li>
        </ul>
      </div>
    </div>
  );
};

export default VoiceRecognition;