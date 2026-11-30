'use client';

import React from 'react';
import Link from 'next/link';
import { Mic, Activity, Globe, ShieldCheck, Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="h-16 border-b border-jarvis-border bg-jarvis-dark/60 backdrop-blur-md px-6 flex items-center justify-between z-30">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>STARK_SYS_V4.2</span>
          <span className="text-slate-600">|</span>
          <span className="text-emerald-400">LATENCY: 18ms</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Cloud Status Badges */}
        <div className="hidden md:flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1.5">
            <Globe className="w-3 h-3 text-cyan-400" />
            Browserbase Active
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-700 text-slate-300 flex items-center gap-1.5">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Supabase Protected
          </span>
        </div>

        {/* Quick Launch Voice Call Button */}
        <Link
          href="/voice"
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-semibold text-xs transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)] hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] cursor-pointer"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Call AAZHI</span>
        </Link>
      </div>
    </header>
  );
}
