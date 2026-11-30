'use client';

import React, { useState } from 'react';
import { 
  Settings, 
  Mic, 
  Cpu, 
  Key, 
  Save, 
  CheckCircle2, 
  Bot, 
  Volume2
} from 'lucide-react';
import { VoiceId } from '@/types';

export default function SettingsPage() {
  const [assistantName, setAssistantName] = useState('AAZHI');
  const [selectedVoice, setSelectedVoice] = useState<VoiceId>('echo');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [systemPrompt, setSystemPrompt] = useState(
    'You are AAZHI, an autonomous AI personal assistant inspired by Stark Industries. You are capable of executing actions across 150+ connected apps, browsing the web via cloud browser, managing workflows, and communicating naturally via voice and text. Keep responses concise, precise, and proactive.'
  );
  const [isSaved, setIsSaved] = useState(false);

  const voices: Array<{ id: VoiceId; name: string; gender: string; description: string }> = [
    { id: 'echo', name: 'Echo', gender: 'Male', description: 'Deep, crisp, articulate British-leaning tone (AAZHI default)' },
    { id: 'alloy', name: 'Alloy', gender: 'Neutral', description: 'Balanced, energetic, highly expressive' },
    { id: 'onyx', name: 'Onyx', gender: 'Male', description: 'Authoritative, calm, and grounded' },
    { id: 'nova', name: 'Nova', gender: 'Female', description: 'Friendly, warm, quick-paced assistant voice' },
    { id: 'shimmer', name: 'Shimmer', gender: 'Female', description: 'Clear, gentle, and conversational' },
    { id: 'fable', name: 'Fable', gender: 'Neutral', description: 'Warm British storytelling cadence' },
  ];

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
            <Settings className="w-7 h-7 text-cyan-400" />
            System & Assistant Settings
          </h1>
          <p className="text-sm text-slate-400">
            Configure the assistant voice profile, neural model, system behavior, and integration keys.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md transition-all"
        >
          {isSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-950" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'Settings Saved!' : 'Save Configuration'}</span>
        </button>
      </div>

      {/* Voice Selection */}
      <div className="p-6 rounded-3xl bg-slate-900/50 border border-jarvis-border space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-cyan-400" />
          Realtime Spoken Voice Synthesis
        </h2>
        <p className="text-xs text-slate-400">
          Choose the vocal profile AAZHI uses during live voice calls and audio briefings.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
          {voices.map((v) => {
            const isSelected = selectedVoice === v.id;
            return (
              <div
                key={v.id}
                onClick={() => setSelectedVoice(v.id)}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-950/40 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-white">{v.name}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-400">
                    {v.gender}
                  </span>
                </div>
                <p className="text-xs text-slate-400">{v.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Model & Persona Selection */}
      <div className="p-6 rounded-3xl bg-slate-900/50 border border-jarvis-border space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Bot className="w-5 h-5 text-cyan-400" />
          Persona & Neural Model
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
              Assistant Name
            </label>
            <input
              type="text"
              value={assistantName}
              onChange={(e) => setAssistantName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
              LLM Reasoning Model
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400 cursor-pointer"
            >
              <option value="gpt-4o">GPT-4o (Omni multimodal with real-time function calling)</option>
              <option value="gpt-4o-mini">GPT-4o Mini (Ultra fast low-latency)</option>
              <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Advanced code & reasoning)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-slate-400 mb-1.5">
              Core Directives & System Prompt
            </label>
            <textarea
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 focus:outline-none focus:border-cyan-400 leading-relaxed"
            />
          </div>
        </div>
      </div>

      {/* API Credentials Quick Reference */}
      <div className="p-6 rounded-3xl bg-slate-900/50 border border-jarvis-border space-y-4">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Key className="w-5 h-5 text-cyan-400" />
          Active API Configuration
        </h2>
        <p className="text-xs text-slate-400">
          These API keys are configured securely in your root <code className="text-cyan-400 font-mono">.env.local</code> file.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Supabase Auth & DB</span>
            <span className="text-emerald-400">CONFIGURED</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Google Gemini AI (Free Tier)</span>
            <span className="text-emerald-400">CONFIGURED</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Composio 150+ Tools</span>
            <span className="text-emerald-400">CONFIGURED</span>
          </div>
          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 flex justify-between">
            <span className="text-slate-400">Browserbase Cloud Web</span>
            <span className="text-emerald-400">CONFIGURED</span>
          </div>
        </div>
      </div>
    </div>
  );
}
