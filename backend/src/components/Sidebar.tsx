'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Bot, 
  Mic, 
  MessageSquare, 
  Layers, 
  Workflow, 
  FolderKanban, 
  Settings, 
  Sparkles,
  Zap
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/', icon: Bot },
  { name: 'Live Voice Call', href: '/voice', icon: Mic, highlight: true },
  { name: 'Chat Console', href: '/chat', icon: MessageSquare },
  { name: '150+ App Integrations', href: '/connections', icon: Layers },
  { name: 'Automated Workflows', href: '/workflows', icon: Workflow },
  { name: 'Knowledge & Files', href: '/files', icon: FolderKanban },
  { name: 'System Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-jarvis-border bg-jarvis-dark/80 backdrop-blur-xl flex flex-col justify-between p-4 z-40">
      <div>
        {/* Logo and Brand */}
        <Link href="/" className="flex items-center gap-3 px-2 py-4 mb-6 group">
          <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-blue-500 p-0.5 shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Zap className="w-5 h-5 text-jarvis-cyan animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg tracking-wider text-white">AAZHI</span>
              <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800/80 px-1.5 py-0.5 rounded font-mono font-semibold">AI OS</span>
            </div>
            <p className="text-[11px] text-slate-400">Autonomous Assistant</p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/40 text-jarvis-cyan border border-cyan-500/30 shadow-[0_0_15px_rgba(0,240,255,0.15)]'
                    : 'text-slate-300 hover:text-white hover:bg-slate-900/60'
                } ${item.highlight ? 'relative overflow-hidden' : ''}`}
              >
                {item.highlight && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                )}
                <Icon className={`w-4 h-4 ${isActive ? 'text-jarvis-cyan' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Hardware / Engine Status Widget */}
      <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs">
        <div className="flex items-center justify-between text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Realtime Core
          </span>
          <span className="text-[10px] text-cyan-400 font-mono">ONLINE</span>
        </div>
        <div className="space-y-1 text-[11px] text-slate-400">
          <div className="flex justify-between">
            <span>LLM Engine</span>
            <span className="text-slate-200">GPT-4o</span>
          </div>
          <div className="flex justify-between">
            <span>Voice Voiceprint</span>
            <span className="text-cyan-300">Echo</span>
          </div>
          <div className="flex justify-between">
            <span>Connected Apps</span>
            <span className="text-cyan-300">150+ Tools</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
