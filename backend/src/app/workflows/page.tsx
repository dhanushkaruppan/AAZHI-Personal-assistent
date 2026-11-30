'use client';

import React, { useState } from 'react';
import { 
  Workflow, 
  Play, 
  Plus, 
  Clock, 
  Mic, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Zap
} from 'lucide-react';

interface WorkflowItem {
  id: string;
  name: string;
  description: string;
  trigger_phrase: string;
  trigger_type: string;
  steps: string[];
  last_run: string;
  status: 'active' | 'paused';
}

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<WorkflowItem[]>([
    {
      id: 'wf-1',
      name: 'Daily Morning Executive Briefing',
      description: 'Reads Google Calendar events, retrieves urgent unread emails from Gmail, summarizes tasks, and narrates aloud.',
      trigger_phrase: 'AAZHI, morning briefing',
      trigger_type: 'Voice Command',
      steps: ['Fetch Google Calendar', 'Filter Gmail Unread', 'Synthesize Voice Briefing'],
      last_run: 'Today at 08:30 AM',
      status: 'active',
    },
    {
      id: 'wf-2',
      name: 'Meeting Action Items to Notion & Slack',
      description: 'Listens to recorded meeting voice transcripts, extracts key deliverables, creates a Notion page, and posts an alert to the Slack channel.',
      trigger_phrase: 'AAZHI, log meeting notes',
      trigger_type: 'Voice Command',
      steps: ['Process Audio Transcript', 'Create Notion Page', 'Notify Slack #general'],
      last_run: 'Yesterday at 04:15 PM',
      status: 'active',
    },
    {
      id: 'wf-3',
      name: 'Automated Competitor Web Spy (Browserbase)',
      description: 'Launches cloud browser, visits designated tech product release pages, captures snapshots, and compiles changes into an email.',
      trigger_phrase: 'Every weekday at 09:00 AM',
      trigger_type: 'Scheduled Cron',
      steps: ['Launch Browserbase Session', 'Extract Page Diff & Screenshots', 'Email Summary via Gmail'],
      last_run: '2 days ago',
      status: 'active',
    },
  ]);

  const [executingWf, setExecutingWf] = useState<string | null>(null);

  const runWorkflowNow = (id: string) => {
    setExecutingWf(id);
    setTimeout(() => {
      setExecutingWf(null);
      alert('Workflow executed successfully across your connected tools!');
    }, 1500);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
            <Workflow className="w-7 h-7 text-cyan-400" />
            Automated Workflows
          </h1>
          <p className="text-sm text-slate-400">
            Chain multiple applications together and execute them with a single voice command or on a recurring schedule.
          </p>
        </div>

        <button
          onClick={() => alert('Workflow Builder: You can add custom triggers and sequential app actions.')}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Workflow</span>
        </button>
      </div>

      {/* Workflows List */}
      <div className="space-y-4">
        {workflows.map((wf) => {
          const isBusy = executingWf === wf.id;

          return (
            <div
              key={wf.id}
              className="p-6 rounded-3xl bg-slate-900/50 border border-jarvis-border hover:border-cyan-500/30 transition-all space-y-4"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <h3 className="font-bold text-white text-lg">{wf.name}</h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-800">
                      {wf.trigger_type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{wf.description}</p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => runWorkflowNow(wf.id)}
                    disabled={isBusy}
                    className="px-4 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-600/40 text-xs font-semibold flex items-center gap-2 transition-all"
                  >
                    {isBusy ? (
                      <span className="animate-spin w-3.5 h-3.5 border-2 border-cyan-400 border-t-transparent rounded-full" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-cyan-400 text-cyan-400" />
                    )}
                    <span>{isBusy ? 'Running...' : 'Run Now'}</span>
                  </button>
                </div>
              </div>

              {/* Execution Steps Sequence */}
              <div className="pt-2">
                <p className="text-[11px] font-mono uppercase text-slate-500 mb-2">Automated Steps</p>
                <div className="flex flex-wrap items-center gap-2">
                  {wf.steps.map((step, sIdx) => (
                    <React.Fragment key={sIdx}>
                      <div className="px-3 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300 font-medium flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full bg-cyan-950 text-cyan-400 text-[10px] flex items-center justify-center font-bold">
                          {sIdx + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                      {sIdx < wf.steps.length - 1 && (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-600" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Footer info */}
              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5 font-mono text-cyan-400">
                  <Mic className="w-3.5 h-3.5" />
                  Voice Trigger: &quot;{wf.trigger_phrase}&quot;
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  Last run: {wf.last_run}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
