import React, { useState, useRef, useEffect } from 'react';
import { callAIChat } from '../utils/api';
import { getGroupConfig } from '../utils/helpers';

export default function ChatBot({ tripData, itinerary, darkMode, onModify }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('chat'); // 'chat' or 'modify'
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm your AI travel assistant ✈️ Ask me anything about your trip — packing tips, safety, activities, or local recommendations!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const groupConfig = getGroupConfig(tripData?.groupType || 'solo');
  const destinations = tripData?.destinations?.filter(d => d) || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus();
  }, [isOpen]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    if (mode === 'modify' && onModify) {
      // Modify trip mode
      try {
        const result = await onModify(userMsg);
        if (result) {
          setMessages(prev => [...prev, { role: 'assistant', content: '✅ Trip updated! Check your itinerary for the changes. Ask me to modify anything else!' }]);
        } else {
          setMessages(prev => [...prev, { role: 'assistant', content: "❌ I couldn't apply that change. Try being more specific, e.g., 'Add a visit to Taj Mahal on day 2' or 'Change hotel on day 3 to a budget option'." }]);
        }
      } catch {
        setMessages(prev => [...prev, { role: 'assistant', content: "Something went wrong while modifying. Please try again! 🙏" }]);
      }
    } else {
      // Regular chat mode
      const context = `You are a friendly, knowledgeable AI travel assistant for a ${groupConfig.label} trip to ${destinations.join(', ') || 'their destination'}. 
Budget: ${tripData?.budget || 'flexible'} ${tripData?.currency || 'USD'}. 
Transport: ${tripData?.transportMode || 'mixed'}. 
Accommodation: ${tripData?.accommodationType || 'mid-range'}.
Dietary needs: ${tripData?.dietaryRestrictions || 'none specified'}.
Group type tone: ${groupConfig.tone}.
CRITICAL: Respond ONLY in plain conversational text. NEVER return JSON, code, or arrays. Keep responses concise (2-4 sentences max) but helpful and warm. Use emojis sparingly.`;

      const prompt = `${context}\n\nUser question: ${userMsg}`;

      try {
        let result = await callAIChat(prompt);
        // Sanitize: if AI returned JSON, convert to readable text
        if (result && (result.trim().startsWith('{') || result.trim().startsWith('['))) {
          try {
            const parsed = JSON.parse(result);
            if (Array.isArray(parsed)) {
              result = parsed.map((item, i) => {
                if (typeof item === 'string') return `${i+1}. ${item}`;
                return `${i+1}. ${item.name || item.item || Object.values(item)[0]}`;
              }).join('\n');
            } else if (typeof parsed === 'object') {
              result = Object.entries(parsed).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n');
            }
          } catch { /* not valid JSON, keep as is */ }
        }
        setMessages(prev => [...prev, { role: 'assistant', content: result || "I'm sorry, I couldn't process that right now. Please try again!" }]);
      } catch {
        setMessages(prev => [...prev, { role: 'assistant', content: "I'm having trouble connecting right now. Try again in a moment! 🙏" }]);
      }
    }
    setLoading(false);
  };

  const quickQuestions = mode === 'modify' ? [
    "Add a day trip to Agra",
    "Change hotels to budget options",
    "Add more street food spots",
    "Reduce overall budget by 20%",
  ] : [
    "What should I pack?",
    "Is it safe for solo women?",
    "Best local food to try?",
    "How to get around?",
    "Tipping etiquette?",
  ];

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 rounded-full gradient-bg flex items-center justify-center text-white text-2xl shadow-lg shadow-primary-500/30 hover:shadow-primary-500/50 transition-all hover:scale-105"
        title="AI Travel Assistant"
      >
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] h-[520px] rounded-2xl overflow-hidden shadow-2xl shadow-dark-950/50 animate-scale-in flex flex-col"
          style={{ background: darkMode ? 'rgba(13, 17, 23, 0.98)' : 'rgba(255, 255, 255, 0.98)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.08)' }}>

          {/* Header */}
          <div className="gradient-bg px-5 py-4 flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-lg">
              {mode === 'modify' ? '✏️' : '🤖'}
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-white text-sm">
                {mode === 'modify' ? 'Modify Trip' : 'Wandr AI Assistant'}
              </h3>
              <p className="text-xs text-white/70">{groupConfig.icon} {groupConfig.label} trip helper</p>
            </div>
            {/* Mode Toggle */}
            <div className="flex bg-white/10 rounded-lg overflow-hidden">
              <button
                onClick={() => setMode('chat')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${mode === 'chat' ? 'bg-white/20 text-white' : 'text-white/60'}`}
              >
                💬 Chat
              </button>
              <button
                onClick={() => setMode('modify')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${mode === 'modify' ? 'bg-white/20 text-white' : 'text-white/60'}`}
              >
                ✏️ Modify
              </button>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse ml-2" />
          </div>

          {/* Mode Description */}
          {mode === 'modify' && (
            <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 shrink-0">
              <p className="text-xs text-amber-400">✏️ Modify mode: Tell me what to change in your trip. I'll update the itinerary in real-time.</p>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-md'
                    : `${darkMode ? 'bg-white/5' : 'bg-gray-100'} rounded-bl-md`
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start animate-fade-in">
                <div className={`px-4 py-3 rounded-2xl rounded-bl-md ${darkMode ? 'bg-white/5' : 'bg-gray-100'}`}>
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-primary-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Questions */}
          {messages.length <= 2 && (
            <div className="px-4 pb-2 flex gap-2 overflow-x-auto shrink-0">
              {quickQuestions.map((q, i) => (
                <button key={i} onClick={() => { setInput(q); }} className="text-xs px-3 py-1.5 rounded-full whitespace-nowrap bg-primary-500/10 text-primary-400 border border-primary-500/20 hover:bg-primary-500/20 transition-colors shrink-0">
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="px-4 py-3 border-t border-white/5 shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                className="input-styled flex-1 py-2.5 text-sm"
                placeholder={mode === 'modify' ? "e.g., Add Taj Mahal on day 2..." : "Ask me anything..."}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                disabled={loading}
              />
              <button onClick={sendMessage} disabled={loading || !input.trim()} className="btn-primary px-4 py-2.5 text-sm">
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
