import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import VoiceButton from './VoiceButton';
import { speakText, stopSpeech } from './SpeechSynthesis';

const quickPrompts = [
  'Suggest a fun weekend event',
  'Make a checklist for a clean-up',
  'How do I promote an event?',
];

const ChatBot = ({ apiKey }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "Hi! I'm your Neighborhood Events Assistant. Ask me for ideas to plan block parties, clean-ups, or family fun days! 🏡"
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const chatBoxRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    return stopSpeech;
  }, []);

  const handleVoiceInput = (transcript) => {
    setInput(prev => [prev, transcript].filter(Boolean).join(' ').trim());
  };

  const speakMessage = (index) => {
    const message = messages[index];
    if (speakingIndex === index) {
      stopSpeech();
      setSpeakingIndex(null);
      return;
    }

    speakText(message.content, {
      onStart: () => setSpeakingIndex(index),
      onEnd: () => setSpeakingIndex(null),
      onError: () => setSpeakingIndex(null),
    });
  };

  const buildLocalReply = (question) => {
    const normalized = question.toLowerCase();
    if (normalized.includes('clean')) {
      return 'Plan a clean-up with a meeting spot, bag and glove pickup, block captains, a 90-minute work window, and a thank-you snack table.';
    }
    if (normalized.includes('promote') || normalized.includes('share')) {
      return 'Use a short title, one clear photo, time and place in the first line, then share it in the neighborhood group, library board, school newsletter, and a reminder the day before.';
    }
    if (normalized.includes('family') || normalized.includes('kids')) {
      return 'Try a sidewalk chalk festival, bike safety hour, picnic story time, or a mini sports day with simple sign-up slots for snacks and setup.';
    }
    return 'A strong neighborhood event needs a clear purpose, simple timing, a visible host, weather backup, and one easy next step like RSVP, volunteer, or bring something.';
  };

  const sendMessage = async () => {
    if (!input.trim()) return;

    const prompt = input.trim();
    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          contents: [
            {
              parts: [
                {
                  text: `You are a helpful neighborhood events planner assistant. Keep answers short, practical, and friendly. User asked: ${input}`
                }
              ]
            }
          ]
        },
        { headers: { 'Content-Type': 'application/json' } }
      );

      const aiText = response.data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that. Try again!";
      const assistantMessage = { role: 'assistant', content: aiText };
      setMessages(prev => [...prev, assistantMessage]);

      if (voiceReplies) {
        speakText(aiText, {
          onStart: () => setSpeakingIndex(messages.length + 1),
          onEnd: () => setSpeakingIndex(null),
          onError: () => setSpeakingIndex(null),
        });
      }
    } catch (error) {
      console.error("Gemini API error:", error);
      const fallback = buildLocalReply(prompt);
      setMessages(prev => [...prev, { role: 'assistant', content: fallback }]);
      if (voiceReplies) {
        speakText(fallback, {
          onStart: () => setSpeakingIndex(messages.length + 1),
          onEnd: () => setSpeakingIndex(null),
          onError: () => setSpeakingIndex(null),
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="chatbot-container">
      <div className="chatbot-header">
        <h3>🤖 Event Planning Assistant</h3>
        <label className="voice-toggle">
          <input
            type="checkbox"
            checked={voiceReplies}
            onChange={(e) => setVoiceReplies(e.target.checked)}
          />
          <span>Voice replies</span>
        </label>
      </div>

      <div className="chatbot-box" ref={chatBoxRef}>
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`message message-${msg.role}`}
          >
            <div className="message-content">
              <span className="message-badge">{msg.role === 'user' ? 'You' : '🤖'}</span>
              <div className="message-wrapper">
                <p>{msg.content}</p>
                {msg.role === 'assistant' && (
                  <button
                    className={`message-speak-btn ${speakingIndex === idx ? 'speaking' : ''}`}
                    onClick={() => speakMessage(idx)}
                    title="Read this message aloud"
                    aria-label="Read message"
                  >
                    {speakingIndex === idx ? '🔊' : '▶'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {loading && (
          <div className="message message-assistant">
            <div className="message-content">
              <span className="message-badge">🤖</span>
              <div className="typing-indicator">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="chatbot-input-area">
        <div className="quick-prompts" aria-label="Suggested prompts">
          {quickPrompts.map(prompt => (
            <button
              key={prompt}
              type="button"
              className="prompt-chip"
              onClick={() => setInput(prompt)}
              disabled={loading}
            >
              {prompt}
            </button>
          ))}
        </div>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything about events... (Shift+Enter for new line)"
          className="chatbot-input"
          rows="3"
          disabled={loading}
          aria-label="Chat message input"
        />
        <div className="chatbot-controls">
          <VoiceButton onTranscript={handleVoiceInput} disabled={loading} />
          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="btn btn-send"
            aria-label="Send message"
          >
            {loading ? '⏳' : '📤'} Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;
