import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Sparkles, ChevronDown, Send } from 'lucide-react';
import { apiClient } from '../../utils/apiClient';

function cx(...xs) {
  return xs.filter(Boolean).join(' ');
}

export function AIChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { from: 'bot', text: 'Hi! I am your Relife Assistant. How can I help you today?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [messages, loading, isOpen]);

  const send = async (textToSend) => {
    const queryText = (typeof textToSend === 'string' ? textToSend : input).trim();
    if (!queryText) return;

    const userMessage = { from: 'me', text: queryText };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await apiClient.post('/chat/bot-query', { question: queryText });
      if (response && response.success) {
        setMessages(prev => [...prev, { from: 'bot', text: response.answer }]);
      } else {
        throw new Error('Invalid response from AI server');
      }
    } catch (error) {
      console.error('AI Chatbot Error:', error);
      setMessages(prev => [...prev, {
        from: 'bot',
        text: 'Sorry, I am having trouble connecting to the AI brain right now. Please try again in a few moments.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Backdrop (mobile only) – won't overlap desktop content ── */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 -[1px] z-[90] sm:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* ── Widget container – aligned to extreme bottom right corner ── */}
      <div
        className="fixed bottom-3 z-[100] flex flex-col items-end gap-3 right-3"
        style={{
          pointerEvents: 'none',
        }}
      >
        {/* ── Chat panel ── */}
        <div
          style={{ pointerEvents: isOpen ? 'auto' : 'none' }}
          className={cx(
            'w-[340px] max-w-[calc(100vw-3rem)] flex flex-col overflow-hidden rounded-md border border-[#d0ede0]/70 bg-white shadow-[0_4px_20px_rgba(0,0,0,0.14)]',
            'transition-all duration-300 ease-in-out origin-bottom-right',
            isOpen
              ? 'opacity-100 scale-100 translate-y-0 max-h-[480px]'
              : 'opacity-0 scale-95 translate-y-4 max-h-0 pointer-events-none'
          )}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3 flex items-center justify-between text-white shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-full bg-white flex items-center justify-center shrink-0">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold leading-none">Relife AI Support</p>
                <span className="text-[10px] text-emerald-100 font-light flex items-center gap-1 mt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-300 animate-pulse inline-block" />
                  Online &amp; Ready
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white p-1.5 rounded-full transition-colors duration-200"
              aria-label="Collapse chat"
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </div>

          {/* Chat area */}
          <div className="flex-1 p-4 overflow-y-auto bg-[#fafafa] space-y-3 flex flex-col min-h-0" style={{ maxHeight: '280px' }}>
            {messages.map((m, i) => (
              <div key={i} className={cx('flex', m.from === 'me' ? 'justify-end' : 'justify-start')}>
                {m.from === 'bot' && (
                  <div className="h-6 w-6 rounded-full bg-[#d0ede0] flex items-center justify-center mr-2 shrink-0 mt-0.5">
                    <Bot className="h-3.5 w-3.5 text-[#23b26d]" />
                  </div>
                )}
                <div className={cx(
                  'max-w-[78%] rounded-md px-3.5 py-2 text-sm shadow-sm break-words leading-relaxed',
                  m.from === 'me'
                    ? 'bg-[#23b26d] text-white rounded-br-none'
                    : 'bg-white border border-[#e8e8e8] text-[#002f34] rounded-bl-none'
                )}>
                  {m.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="h-6 w-6 rounded-full bg-[#d0ede0] flex items-center justify-center mr-2 shrink-0">
                  <Bot className="h-3.5 w-3.5 text-[#23b26d]" />
                </div>
                <div className="bg-white border border-[#e8e8e8] rounded-md rounded-bl-none px-4 py-2.5 shadow-sm text-sm text-[#bbb] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#f0fdf7]0 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#f0fdf7]0 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-[#f0fdf7]0 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}

            {messages.length === 1 && !loading && (
              <div className="flex flex-col gap-2 mt-auto text-xs pt-4">
                <p className="text-[#bbb] text-[11px] font-medium mb-1 pl-1">Suggested questions:</p>
                <button
                  onClick={() => send("How do I post an item to sell on Relife?")}
                  className="text-left bg-[#f0fdf7] hover:bg-[#d0ede0] text-[#23b26d] p-2 rounded-xl border border-[#e8e8e8] transition-colors duration-200"
                >
                  How do I post an item?
                </button>
                <button
                  onClick={() => send("How do I book a car inspection on Relife?")}
                  className="text-left bg-[#f0fdf7] hover:bg-[#d0ede0] text-[#23b26d] p-2 rounded-xl border border-[#e8e8e8] transition-colors duration-200"
                >
                  How do I book car inspection?
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-3 bg-white border-t border-[#e8e8e8] flex gap-2 items-center shrink-0">
            <input
              ref={inputRef}
              type="text"
              className="flex-1 min-w-0 h-9 bg-[#f0fdf7] border border-[#d0ede0] rounded-xl px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#23b26d]-400 text-[#002f34] placeholder:text-[#bbb]"
              placeholder="Ask me anything..."
              value={input}
              disabled={loading}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && send()}
            />
            <button
              onClick={() => send()}
              disabled={loading || !input.trim()}
              className="h-9 w-9 bg-[#23b26d] hover:bg-[#1a9058] text-white rounded-xl flex items-center justify-center transition-colors duration-200 shrink-0 shadow-sm disabled:bg-emerald-300"
            >
              {input.trim() ? (
                <Send className="h-4 w-4 animate-fadeIn" />
              ) : (
                <Sparkles className="h-4 w-4 animate-fadeIn" />
              )}
            </button>
          </div>
        </div>

        {/* ── Toggle FAB ── */}
        <button
          style={{ pointerEvents: 'auto' }}
          onClick={() => setIsOpen(o => !o)}
          className={cx(
            'h-14 w-14 rounded-full shadow-lg flex items-center justify-center text-white',
            'transition-all duration-300 hover:scale-110 active:scale-95',
            isOpen
              ? 'bg-slate-700 hover:bg-slate-800 rotate-0'
              : 'bg-[#23b26d] hover:bg-[#1a9058]'
          )}
          aria-label={isOpen ? 'Close AI chat' : 'Open AI chat'}
        >
          {isOpen ? (
            <X className="h-6 w-6 transition-transform duration-300" />
          ) : (
            <Bot className="h-7 w-7 transition-transform duration-300" />
          )}
        </button>
      </div>
    </>
  );
}
