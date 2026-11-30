'use client';

import React from 'react';

interface JarvisVisualizerProps {
  state: 'idle' | 'listening' | 'thinking' | 'speaking';
  audioLevel?: number;
}

export function JarvisVisualizer({ state = 'idle', audioLevel = 0.3 }: JarvisVisualizerProps) {
  const isListening = state === 'listening';
  const isSpeaking = state === 'speaking';
  const isThinking = state === 'thinking';

  // Dynamic glow and color accents based on current AI state
  const stateColors = {
    idle: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    listening: 'from-emerald-500/30 via-cyan-500/20 to-transparent',
    thinking: 'from-purple-500/30 via-blue-500/20 to-transparent',
    speaking: 'from-cyan-400/40 via-blue-400/30 to-transparent',
  };

  const ringSpeed = isSpeaking ? 'animate-spin' : isThinking ? 'animate-spin-slow' : 'animate-reverse-spin';

  return (
    <div className="relative flex items-center justify-center w-72 h-72 md:w-88 md:h-88 my-4 select-none">
      {/* Outer ambient glow */}
      <div
        className={`absolute inset-0 rounded-full bg-gradient-to-tr ${stateColors[state]} blur-3xl transition-all duration-700 pointer-events-none`}
        style={{ transform: `scale(${1 + audioLevel * 0.4})` }}
      />

      {/* Layer 1: Outermost dashed holographic ring */}
      <div 
        className={`absolute w-full h-full rounded-full border border-dashed border-cyan-500/30 ${ringSpeed} transition-all duration-1000`} 
      />

      {/* Layer 2: Segmented geometric marks */}
      <div className="absolute w-[85%] h-[85%] rounded-full border border-cyan-400/20 animate-spin-slow">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_#00f0ff]" />
      </div>

      {/* Layer 3: Secondary counter-rotating inner circuit */}
      <div className="absolute w-[70%] h-[70%] rounded-full border border-blue-400/40 border-t-cyan-400 animate-reverse-spin" />

      {/* Layer 4: High-frequency pulsing energy ring */}
      <div
        className={`absolute w-[55%] h-[55%] rounded-full border-2 ${
          isListening ? 'border-emerald-400' : isSpeaking ? 'border-cyan-300' : 'border-cyan-500'
        } shadow-[0_0_20px_rgba(0,240,255,0.4)] transition-all duration-200`}
        style={{
          transform: `scale(${1 + (isSpeaking || isListening ? audioLevel * 0.25 : 0)})`,
        }}
      />

      {/* Core Arc Reactor Orb */}
      <div className="relative w-[36%] h-[36%] rounded-full bg-gradient-to-b from-cyan-400 via-blue-600 to-slate-950 flex flex-col items-center justify-center p-1 shadow-[0_0_35px_rgba(0,240,255,0.7)]">
        <div className="w-full h-full rounded-full bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center border border-cyan-300/60">
          <span className="text-[10px] font-mono tracking-widest text-cyan-300 uppercase">
            {state}
          </span>
          <div className="flex items-center gap-0.5 mt-1">
            {[1, 2, 3, 4, 3, 2, 1].map((val, idx) => (
              <span
                key={idx}
                className={`w-0.5 bg-cyan-400 rounded-full transition-all duration-150 ${
                  isSpeaking || isListening ? 'animate-pulse' : 'h-1.5'
                }`}
                style={{
                  height: isSpeaking || isListening ? `${Math.max(4, val * 4 * (1 + audioLevel * 2))}px` : '4px',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
