import React from 'react';

const getSpeech = () => {
  if (typeof window === 'undefined') return null;
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return null;
  return window.speechSynthesis;
};

const speakText = (text, options = {}) => {
  const speech = getSpeech();
  if (!text || !speech) {
    options.onError?.('Speech synthesis is not supported in this browser.');
    return false;
  }

  speech.cancel();

  const utterance = new SpeechSynthesisUtterance(text.replace(/\s+/g, ' ').trim());
  utterance.rate = options.rate ?? 0.95;
  utterance.pitch = options.pitch ?? 1;
  utterance.volume = options.volume ?? 1;

  const voices = speech.getVoices();
  const preferredVoice = voices.find(voice => voice.lang?.startsWith('en') && /female|zira|samantha|google/i.test(voice.name));
  if (preferredVoice) utterance.voice = preferredVoice;

  utterance.onstart = () => options.onStart?.();
  utterance.onend = () => options.onEnd?.();
  utterance.onerror = (event) => {
    console.error('Speech synthesis error:', event);
    options.onError?.(event.error || 'Speech synthesis failed.');
  };

  speech.speak(utterance);
  return true;
};

const stopSpeech = () => {
  const speech = getSpeech();
  speech?.cancel();
};

const useSpeechSynthesis = (text, onStart, onEnd) => {
  const [isSpeaking, setIsSpeaking] = React.useState(false);

  const speak = React.useCallback(() => {
    speakText(text, {
      onStart: () => {
        setIsSpeaking(true);
        onStart?.();
      },
      onEnd: () => {
        setIsSpeaking(false);
        onEnd?.();
      },
      onError: () => setIsSpeaking(false),
    });
  }, [text, onStart, onEnd]);

  const stop = React.useCallback(() => {
    stopSpeech();
    setIsSpeaking(false);
  }, []);

  React.useEffect(() => {
    return stopSpeech;
  }, []);

  return { speak, stop, isSpeaking };
};

export { useSpeechSynthesis, speakText, stopSpeech };
export default useSpeechSynthesis;
