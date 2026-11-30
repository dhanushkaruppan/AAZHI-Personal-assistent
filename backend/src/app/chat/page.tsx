'use client';

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Wrench, 
  CheckCircle2, 
  Sparkles, 
  Terminal,
  Paperclip
} from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  executedTools?: Array<{
    name: string;
    arguments: any;
    output: any;
  }>;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: 'Good day, Sir. I am standing by. You can ask me questions, direct me to send emails, manage your calendar, inspect web URLs, or run multi-app workflows.',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');

    const newMessages: ChatMessage[] = [...messages, { role: 'user', content: userText }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.content || 'Action executed successfully.',
          executedTools: data.executedTools || [],
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'I encountered an error connecting to the neural backend: ' + err.message,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col bg-slate-900/60 backdrop-blur-xl rounded-3xl border border-jarvis-border overflow-hidden">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-jarvis-border flex items-center justify-between bg-slate-950/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center">
            <Bot className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">AAZHI Neural Terminal</h2>
            <p className="text-[11px] text-slate-400">Integrated with 150+ App Actions & Cloud Browser</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-emerald-400">READY</span>
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/40 flex-shrink-0 flex items-center justify-center mt-1">
                <Sparkles className="w-4 h-4 text-cyan-400" />
              </div>
            )}

            <div className={`space-y-2 max-w-[80%]`}>
              <div
                className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-none'
                    : 'bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-tl-none shadow-md'
                }`}
              >
                {msg.content}
              </div>

              {/* Tool Execution Cards */}
              {msg.executedTools && msg.executedTools.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {msg.executedTools.map((tool, tIdx) => (
                    <div
                      key={tIdx}
                      className="p-3 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs font-mono space-y-1"
                    >
                      <div className="flex items-center justify-between text-cyan-400">
                        <span className="flex items-center gap-1.5 font-semibold">
                          <Wrench className="w-3.5 h-3.5" />
                          Tool Executed: {tool.name}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          SUCCESS
                        </span>
                      </div>
                      <div className="text-slate-400 text-[11px] truncate">
                        Args: {JSON.stringify(tool.arguments)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-blue-700 flex-shrink-0 flex items-center justify-center mt-1">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs font-mono">
            <div className="w-8 h-8 rounded-full bg-cyan-950 border border-cyan-500/40 flex items-center justify-center animate-spin">
              <Sparkles className="w-4 h-4 text-cyan-400" />
            </div>
            <span>AAZHI is executing actions across neural pipeline...</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSend} className="p-4 border-t border-jarvis-border bg-slate-950/40 flex items-center gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Command AAZHI: e.g. 'Send an email to team@company.com with subject Q4 Review' or 'Search recent AI news'..."
          className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all"
        />
        <button
          type="submit"
          disabled={!input.trim() || isLoading}
          className="p-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-slate-950 font-bold transition-all shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
