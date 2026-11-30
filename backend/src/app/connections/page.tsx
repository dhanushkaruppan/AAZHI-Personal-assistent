'use client';

import React, { useState } from 'react';
import { 
  Layers, 
  Search, 
  CheckCircle2, 
  Plus, 
  ExternalLink, 
  ShieldCheck,
  Zap,
  RefreshCw,
  Mail,
  Calendar,
  HardDrive,
  FileText,
  MessageSquare,
  Github,
  Share2,
  Camera
} from 'lucide-react';
import { POPULAR_INTEGRATIONS } from '@/lib/composio';

const ICON_MAP: Record<string, any> = {
  Mail,
  Calendar,
  HardDrive,
  FileText,
  MessageSquare,
  Github,
  Share2,
  Camera,
};

export default function ConnectionsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [connections, setConnections] = useState<Record<string, boolean>>({
    gmail: true,
    googlecalendar: true,
    notion: true,
    slack: true,
    googledrive: false,
    github: true,
    twitter: false,
    instagram: false,
  });
  const [connectingApp, setConnectingApp] = useState<string | null>(null);

  const categories = ['All', 'Productivity', 'Communication', 'Dev & Storage', 'Social & Media'];

  const filteredApps = POPULAR_INTEGRATIONS.filter((app) => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || app.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const toggleConnection = (appId: string) => {
    setConnectingApp(appId);
    setTimeout(() => {
      setConnections((prev) => ({
        ...prev,
        [appId]: !prev[appId],
      }));
      setConnectingApp(null);
    }, 600);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl md:text-3xl font-bold text-white">150+ App Integrations</h1>
            <span className="text-xs bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded-full font-mono font-semibold">
              COMPOSIO POWERED
            </span>
          </div>
          <p className="text-sm text-slate-400">
            Authorize AAZHI to read data and trigger actions across your external apps using secure OAuth tokens.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>OAuth 2.0 Vault Secure</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-900/50 border border-jarvis-border">
        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search 150+ tools..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* Apps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredApps.map((app) => {
          const isConnected = !!connections[app.app_id];
          const isBusy = connectingApp === app.app_id;
          const IconComponent = ICON_MAP[app.icon] || Layers;

          return (
            <div
              key={app.app_id}
              className={`p-6 rounded-3xl bg-slate-900/40 border transition-all duration-300 flex flex-col justify-between ${
                isConnected
                  ? 'border-cyan-500/40 shadow-[0_0_15px_rgba(0,240,255,0.08)]'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-cyan-400 shadow-inner">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${
                      isConnected
                        ? 'bg-emerald-950/80 text-emerald-400 border-emerald-800/80'
                        : 'bg-slate-800 text-slate-400 border-slate-700'
                    }`}
                  >
                    {isConnected ? 'CONNECTED' : 'STANDBY'}
                  </span>
                </div>

                <h3 className="font-bold text-white text-base mb-1">{app.name}</h3>
                <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
                  {app.description}
                </p>

                {/* Available Actions Tags */}
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {app.actions.map((act) => (
                    <span
                      key={act}
                      className="text-[10px] font-mono bg-slate-950/80 border border-slate-800 text-slate-400 px-2 py-0.5 rounded"
                    >
                      {act.split('_').slice(1).join('_').toLowerCase()}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => toggleConnection(app.app_id)}
                disabled={isBusy}
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                  isConnected
                    ? 'bg-slate-800 hover:bg-red-950 hover:text-red-300 hover:border-red-800 text-slate-300 border border-slate-700'
                    : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-md'
                }`}
              >
                {isBusy ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Synchronizing...</span>
                  </>
                ) : isConnected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Connected (Disconnect)</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Connect Application</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
