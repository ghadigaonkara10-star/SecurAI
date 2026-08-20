import React, { useState, useEffect, useRef } from 'react';
import { MessageSquareCode, Send, Shield, Sparkles, Loader2, Plus, Terminal, Trash2, ShieldAlert } from 'lucide-react';
import { api } from '../services/api';
import { ChatSession } from '../types';

export default function AIAssistant() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const loadSessions = async (autoSelectLatest = true) => {
    try {
      const data = await api.getSessions();
      setSessions(data);
      if (autoSelectLatest && data.length > 0 && !selectedSessionId) {
        setSelectedSessionId(data[0].id);
      }
    } catch (e) {
      console.error('Failed to load chat sessions');
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, selectedSessionId]);

  const activeSession = sessions.find(s => s.id === selectedSessionId);

  const handleCreateSession = async (title?: string) => {
    setError(null);
    setLoading(true);
    try {
      const newSess = await api.createSession(title || 'New SecurAI Consultation');
      setSelectedSessionId(newSess.id);
      await loadSessions(false);
    } catch (err: any) {
      setError(err.message || 'Could not instantiate SecurAI threat chatbot session.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText || !selectedSessionId) return;

    setError(null);
    const textToSend = inputText;
    setInputText('');
    setLoading(true);

    try {
      await api.sendChatMessage(selectedSessionId, textToSend);
      await loadSessions(false);
    } catch (err: any) {
      setError(err.message || 'SecurAI failed to compile advice.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSession = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setError(null);
    try {
      await api.deleteSession(id);
      if (selectedSessionId === id) {
        setSelectedSessionId(null);
      }
      await loadSessions(true);
    } catch (err: any) {
      setError('Could not delete consultation session.');
    }
  };

  // Pre-configured Consulting Prompts
  const recommendedPrompts = [
    'How do I audit my home router for security exposures?',
    'What indicators reveal typosquatted brand replicas?',
    'Draft a standard employee response format for suspected phishing.',
    'Explain the security risks of macro docx templates.'
  ];

  return (
    <div id="ai-assistant-root" className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-140px)] animate-in fade-in duration-200 text-left">
      
      {/* Sessions list sidebar */}
      <div className="lg:col-span-3 bg-cyber-card border border-cyber-border rounded-xl p-4 flex flex-col justify-between shadow-neon h-full">
        <div className="space-y-4 overflow-y-auto flex-1 pr-1 scrollbar-thin">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 font-mono tracking-wider uppercase font-bold">SECURAI CONSULTATIONS</span>
            <button
              id="ai-new-consultation"
              onClick={() => handleCreateSession()}
              disabled={loading}
              title="New consultation logs"
              className="p-1 bg-cyber-green/10 border border-cyber-green/30 text-cyber-green rounded hover:bg-cyber-green hover:text-cyber-dark transition-all disabled:opacity-50"
            >
              <Plus className="w-4.5 h-4.5" />
            </button>
          </div>

          <div className="space-y-2">
            {sessions.length === 0 ? (
              <p className="text-[11px] font-mono text-slate-500 py-6 text-center">No active consultations.</p>
            ) : (
              sessions.map((sess) => (
                <div
                  id={`ai-session-item-${sess.id}`}
                  key={sess.id}
                  onClick={() => setSelectedSessionId(sess.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left border transition-all text-xs font-mono relative overflow-hidden group cursor-pointer ${
                    sess.id === selectedSessionId 
                      ? 'bg-cyber-green/10 border-cyber-green/30 text-cyber-green font-semibold' 
                      : 'bg-slate-900/30 border-slate-800/60 text-slate-400 hover:text-white hover:border-slate-800'
                  }`}
                >
                  <span className="truncate max-w-[130px]">{sess.title}</span>
                  <button
                    id={`ai-session-delete-${sess.id}`}
                    onClick={(e) => handleDeleteSession(sess.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-500 hover:text-red-400 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Status panel */}
        <div className="pt-4 border-t border-slate-800/60 flex items-center space-x-2 text-[10px] font-mono text-slate-500">
          <Terminal className="w-3.5 h-3.5 text-cyber-green" />
          <span>SecurAI Threat Intelligence v3.5</span>
        </div>
      </div>

      {/* Main chat window */}
      <div className="lg:col-span-9 bg-cyber-card border border-cyber-border rounded-xl shadow-neon flex flex-col justify-between h-full overflow-hidden">
        
        {/* Active Header */}
        <div className="p-4 border-b border-cyber-border bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-1.5 bg-cyber-green/10 border border-cyber-green/30 text-cyber-green rounded-lg shadow-neon">
              <MessageSquareCode className="w-5 h-5 text-glow" />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-white">
                {activeSession ? activeSession.title : 'SecurAI Threat Intelligence Copilot'}
              </h3>
              <span className="text-[9px] text-slate-500 font-mono tracking-wider block uppercase">Gemini Threat analysis Sandbox Active</span>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-slate-950 px-2.5 py-1 rounded-full border border-slate-800">
            <Sparkles className="w-3.5 h-3.5 text-cyber-green animate-pulse" />
            <span className="text-[10px] font-mono text-slate-400">Model: Gemini Flash</span>
          </div>
        </div>

        {/* Error notification */}
        {error && (
          <div id="ai-chat-error" className="p-3 bg-red-500/10 border-b border-red-500/20 text-[11px] font-mono text-red-400 flex items-center space-x-2">
            <Plus className="w-4 h-4 transform rotate-45 text-red-400" />
            <span>{error}</span>
          </div>
        )}

        {/* Message logs area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-thin">
          {!activeSession ? (
            <div id="ai-empty-state" className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full border border-cyber-green/20 bg-cyber-green/5 flex items-center justify-center shadow-neon">
                <Shield className="w-8 h-8 text-cyber-green text-glow" />
              </div>
              <div className="space-y-2">
                <h4 className="font-display font-bold text-base text-white">Instantiate Threat Analysis</h4>
                <p className="text-xs text-slate-400 font-mono leading-relaxed">
                  Start an encrypted consulting thread with SecurAI, our advanced AI security assistant, for mitigation feedback, virus diagnostics, and threat reports.
                </p>
              </div>
              <button
                id="ai-create-initial-sess"
                onClick={() => handleCreateSession('Primary SecurAI Audit')}
                disabled={loading}
                className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 px-6 py-3 rounded-lg font-display font-bold text-xs tracking-wider transition-all shadow-neon disabled:opacity-50"
              >
                Start Encrypted Session
              </button>
            </div>
          ) : activeSession.messages.length === 0 ? (
            <div id="ai-fresh-session" className="h-full flex flex-col items-center justify-center text-center space-y-6 max-w-lg mx-auto">
              <div className="space-y-1.5">
                <h4 className="font-display font-bold text-sm text-white">What security vectors should we audit today?</h4>
                <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                  Select a preconfigured diagnostic prompt below or ask any direct questions about vulnerabilities or logs.
                </p>
              </div>

              {/* Recommended prompt templates */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full">
                {recommendedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setInputText(p)}
                    className="p-3 bg-slate-900/40 hover:bg-slate-900 border border-slate-800/80 hover:border-cyber-green/40 rounded-lg text-left text-xs font-mono text-slate-400 hover:text-white transition-all duration-200"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {activeSession.messages.map((msg, idx) => {
               const isUser = msg.sender === 'user';
                return (
                  <div key={idx} className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-150`}>
                    <div className={`max-w-xl rounded-xl p-4 text-xs leading-relaxed font-mono ${
                      isUser 
                        ? 'bg-cyber-green/10 border border-cyber-green/20 text-cyber-green text-right' 
                        : 'bg-slate-900/60 border border-slate-800 text-slate-200 text-left'
                    }`}>
                      <div className="flex items-center space-x-1.5 mb-1 opacity-60 text-[9px] uppercase tracking-wider font-bold">
                        <span>{isUser ? 'You' : 'SecurAI Assistant'}</span>
                        <span>•</span>
                        <span>{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              })}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-slate-900/30 border border-slate-800 p-4 rounded-xl flex items-center space-x-2 font-mono text-xs text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-cyber-green" />
                    <span>SecurAI compiling threat intelligence...</span>
                  </div>
                </div>
              )}
              <div ref={scrollRef} />
            </div>
          )}
        </div>

        {/* Chat input controls */}
        {activeSession && (
          <form onSubmit={handleSendMessage} className="p-4 border-t border-cyber-border bg-slate-950/40 flex items-center gap-3">
            <input
              id="ai-chat-input"
              type="text"
              required
              disabled={loading}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask SecurAI cybersecurity advisor..."
              className="flex-1 bg-slate-950/80 border border-slate-800 focus:border-cyber-green text-xs font-mono py-3.5 px-4 rounded-lg focus:outline-none focus:ring-1 focus:ring-cyber-green/20 text-white placeholder-slate-600"
            />
            <button
              id="ai-chat-send-btn"
              type="submit"
              disabled={loading || !inputText}
              className="bg-cyber-green text-cyber-dark hover:bg-cyber-green/90 p-3.5 rounded-lg transition-colors shadow-neon disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}

      </div>

    </div>
  );
}
