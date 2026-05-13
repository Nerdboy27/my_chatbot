import React, { useRef, useState } from 'react';

const VoiceButton = ({ onTranscript, disabled }) => {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState('');
  const recognitionRef = useRef(null);

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Voice recognition is not supported in this browser.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognitionRef.current = recognition;

    setError('');
    setIsListening(true);

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map(result => result[0].transcript)
        .join(' ')
        .trim();

      const lastResult = event.results[event.results.length - 1];
      if (lastResult?.isFinal) {
        onTranscript(transcript);
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setError(event.error === 'not-allowed' ? 'Microphone permission is blocked.' : 'Could not understand audio.');
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (startError) {
      console.error('Speech recognition start error:', startError);
      setIsListening(false);
    }
  };

  return (
    <div className="voice-control">
      <button
        type="button"
        onClick={toggleListening}
        disabled={disabled}
        className={`voice-btn ${isListening ? 'is-listening' : ''}`}
        title={isListening ? 'Stop listening' : 'Click to speak'}
        aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
      >
        <span className="voice-icon">{isListening ? '■' : '🎤'}</span>
        {isListening && <span className="listening-pulse"></span>}
      </button>
      {error && <span className="voice-error" role="status">{error}</span>}
    </div>
  );
};

export default VoiceButton;
