import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Send, X, RefreshCw, Bot, ShieldAlert, MessageSquare, Loader2, Terminal } from 'lucide-react';
import { api } from '../services/api';
import { ChatSession } from '../types';

export default function NanoAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [session, setSession] = useState<ChatSession | null>(null);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [unread, setUnread] = useState(true); // Glow on first load to attract attention

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of conversation
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [session, isOpen, loading]);

  // Retrieve or create a NANO specific session when widget opens
  const initializeNanoSession = async () => {
    setError(null);
    setLoading(true);
    try {
      const sessions = await api.getSessions();
      // Find latest NANO specific session
      const nanoSession = sessions.find(s => s.title === 'NANO Threat Consultation');
      
      if (nanoSession) {
        setSession(nanoSession);
      } else {
        // Create one automatically
        const newSess = await api.createSession('NANO Threat Consultation');
        setSession(newSess);
      }
    } catch (err: any) {
      console.error('Failed to initialize NANO chat context:', err);
      setError('Could not establish secure endpoint with NANO. Retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && !session) {
      initializeNanoSession();
    }
  }, [isOpen]);

  const handleSendMessage = async (e?: React.FormEvent, customText?: string) => {
    if (e) e.preventDefault();
    const textToSend = customText || inputText;
    if (!textToSend.trim() || !session) return;

    if (!customText) {
      setInputText('');
    }
    setError(null);
    setLoading(true);

    try {
      const updatedSess = await api.sendChatMessage(session.id, textToSend);
      setSession(updatedSess);
    } catch (err: any) {
      setError('Connection interrupted. NANO failed to analyze payload.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestartSession = async () => {
    if (!session) return;
    setError(null);
    setLoading(true);
    try {
      await api.deleteSession(session.id);
      const newSess = await api.createSession('NANO Threat Consultation');
      setSession(newSess);
    } catch (err: any) {
      setError('Failed to clear diagnostic log.');
    } finally {
      setLoading(false);
    }
  };

  // Quick malware / virus analysis prompt suggestions
  const suggestedQueries = [
    'How do I check if a file has spyware?',
    'What is a Trojan Horse virus?',
    'Explain polymorphic malware',
    'How does AI block zero-day exploits?'
  ];

  const toggleWidget = () => {
    setIsOpen(!isOpen);
    setUnread(false);
  };

  return (
    <div id="nano-assistant-widget" className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      
      {/* Floating Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="nano-chat-panel"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="w-[calc(100vw-2rem)] sm:w-[380px] max-w-[380px] h-[480px] sm:h-[520px] bg-[#101827]/95 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden backdrop-blur-md mb-4"
          >
            {/* Header */}
            <div className="p-4 bg-[#07111f] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-cyber-green/10 border border-cyber-green/30 flex items-center justify-center text-cyber-green shadow-[0_0_12px_rgba(0,255,153,0.15)]">
                    <Bot className="w-4.5 h-4.5" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cyber-green border-2 border-[#07111f] shadow-[0_0_6px_#00FF99] animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    <span className="font-display font-bold text-xs text-white uppercase tracking-wider">NANO</span>
                    <span className="text-[8px] bg-cyber-green/10 text-cyber-green px-1.5 py-0.5 rounded font-mono font-bold tracking-tight">AI COPILOT</span>
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono tracking-wider block">Threat & Malware Analyst</span>
                </div>
              </div>

              <div className="flex items-center space-x-1.5">
                <button
                  id="nano-refresh-btn"
                  onClick={handleRestartSession}
                  disabled={loading || !session}
                  title="Clear Threat History"
                  className="p-1.5 hover:bg-slate-800/40 rounded text-slate-500 hover:text-white transition-colors disabled:opacity-40"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  id="nano-close-btn"
                  onClick={toggleWidget}
                  title="Minimize"
                  className="p-1.5 hover:bg-slate-800/40 rounded text-slate-500 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 scrollbar-thin bg-slate-950/20">
              
              {/* Default Welcome Message */}
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-xl p-3 bg-slate-900/60 border border-slate-800/80 text-[11px] font-mono text-slate-300 leading-relaxed text-left">
                  <div className="flex items-center space-x-1.5 mb-1 opacity-50 text-[8px] uppercase tracking-wider font-bold">
                    <span>NANO</span>
                    <span>•</span>
                    <span>Threat Core</span>
                  </div>
                  <p>
                    Greetings, Analyst! I am <strong>NANO</strong>, your AI assistant. I specialize in scanning and inspecting systems for malware, spyware, and suspicious network threat anomalies. 
                  </p>
                  <p className="mt-1.5">
                    How can I assist your network security operations today?
                  </p>
                </div>
              </div>

              {/* Session Messages */}
              {session?.messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div key={index} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-1 duration-150`}>
                    <div className={`max-w-[85%] rounded-xl p-3 text-[11px] font-mono leading-relaxed text-left ${
                      isUser 
                        ? 'bg-cyber-green/10 border border-cyber-green/20 text-cyber-green' 
                        : 'bg-slate-900/60 border border-slate-800 text-slate-300'
                    }`}>
                      <div className="flex items-center space-x-1.5 mb-1 opacity-50 text-[8px] uppercase tracking-wider font-bold">
                        <span>{isUser ? 'You' : 'NANO'}</span>
                        <span>•</span>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              })}

              {/* Loading Indicator */}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/30 border border-slate-800/40 px-3 py-2.5 rounded-xl flex items-center space-x-2 font-mono text-[10px] text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyber-green" />
                    <span>NANO compiling virus intelligence...</span>
                  </div>
                </div>
              )}

              {/* Errors */}
              {error && (
                <div id="nano-error" className="p-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] font-mono text-red-400 text-left flex items-center space-x-2">
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Auto Scroll */}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggested Prompt Templates */}
            {(!session || session.messages.length === 0) && (
              <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/40 text-left">
                <span className="text-[8px] text-slate-500 font-mono uppercase tracking-wider block mb-1.5 font-bold">Recommended Diagnostic Inquiries</span>
                <div className="flex flex-wrap gap-1.5">
                  {suggestedQueries.map((query, index) => (
                    <button
                      key={index}
                      onClick={() => handleSendMessage(undefined, query)}
                      disabled={loading || !session}
                      className="text-[9px] font-mono bg-[#101827] hover:bg-slate-800 border border-slate-800 hover:border-cyber-green/40 px-2 py-1 rounded text-slate-400 hover:text-white transition-all text-left"
                    >
                      {query}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form Footer */}
            <form onSubmit={handleSendMessage} className="p-3 bg-[#07111f] border-t border-slate-800 flex items-center space-x-2">
              <input
                id="nano-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={loading || !session}
                placeholder="Ask NANO to scan files, URLs or virus codes..."
                className="flex-1 bg-[#101827] border border-slate-800 focus:border-cyber-green/50 rounded-lg px-3 py-2 text-[11px] font-mono text-white placeholder-slate-600 focus:outline-none transition-colors"
              />
              <button
                id="nano-submit-btn"
                type="submit"
                disabled={loading || !inputText.trim() || !session}
                className="p-2 bg-cyber-green/10 hover:bg-cyber-green border border-cyber-green/30 hover:border-cyber-green text-cyber-green hover:text-cyber-dark rounded-lg transition-all shadow-[0_0_10px_rgba(0,255,153,0.1)] disabled:opacity-30 disabled:hover:bg-cyber-green/10 disabled:hover:text-cyber-green disabled:hover:border-cyber-green/30"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Circle Floating Trigger Button */}
      <button
        id="nano-assistant-trigger"
        onClick={toggleWidget}
        title="Consult NANO Threat Copilot"
        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 relative cursor-pointer group ${
          isOpen
            ? 'bg-red-500 hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] text-white'
            : 'bg-cyber-green hover:bg-cyber-green/90 shadow-[0_0_22px_rgba(0,255,153,0.35)] text-[#07111f]'
        }`}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X className="w-6 h-6 stroke-[2.5]" />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="flex items-center justify-center relative"
            >
              <Sparkles className="w-6 h-6 animate-pulse" />
              
              {/* Notification Badge Glimmer */}
              {unread && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 border-2 border-[#07111f] animate-bounce" />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pulse effect rings */}
        {!isOpen && (
          <span className="absolute inset-0 rounded-full bg-cyber-green/20 animate-ping opacity-60 pointer-events-none group-hover:opacity-100" />
        )}
      </button>

    </div>
  );
}
