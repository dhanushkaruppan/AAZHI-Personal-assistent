'use client';

import React, { useState, useEffect, useRef } from 'react';
import { JarvisVisualizer } from './JarvisVisualizer';
import { Mic, MicOff, PhoneOff, Volume2, Sparkles, AlertCircle } from 'lucide-react';

interface VoiceCallProps {
  onEndCall?: () => void;
}

export function VoiceCallModal({ onEndCall }: VoiceCallProps) {
  const [state, setState] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [transcripts, setTranscripts] = useState<Array<{ sender: 'user' | 'jarvis'; text: string; time: string }>>([
    {
      sender: 'jarvis',
      text: 'Good day. Systems are primed. How may I assist you across your apps and workflows today?',
      time: 'Just now',
    },
  ]);
  const [audioLevel, setAudioLevel] = useState(0.2);
  const [statusMessage, setStatusMessage] = useState('Voice call connected. Tap microphone or speak naturally.');

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  // Initialize Speech Recognition & Synthesis
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      synthRef.current = window.speechSynthesis;

      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          setState('listening');
          setAudioLevel(0.6);
          setStatusMessage('Listening to your voice command...');
        };

        recognition.onresult = async (event: any) => {
          const transcript = event.results[0][0].transcript;
          if (!transcript.trim()) return;

          // Add user utterance
          const userMsg = {
            sender: 'user' as const,
            text: transcript,
            time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
          setTranscripts((prev) => [...prev, userMsg]);

          // Process with AAZHI AI Engine
          await processVoiceInput(transcript);
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech Recognition notice:', event.error);
          setState('idle');
          setAudioLevel(0.2);
          setStatusMessage('Tap the microphone to speak.');
        };

        recognition.onend = () => {
          if (state === 'listening') {
            setState('idle');
            setAudioLevel(0.2);
          }
        };

        recognitionRef.current = recognition;
      } else {
        setStatusMessage('Browser speech recognition not natively supported. You can still test text commands.');
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Send speech to AAZHI Chat API & speak back
  const processVoiceInput = async (spokenText: string) => {
    setState('thinking');
    setAudioLevel(0.4);
    setStatusMessage('AAZHI is formulating execution plan...');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: spokenText }],
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed with status ${res.status}`);
      }
      const replyText = data.content || "Understood, Sir. Executing requested directives.";

      setTranscripts((prev) => [
        ...prev,
        {
          sender: 'jarvis',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      // Speak aloud
      speakResponse(replyText);
    } catch (err: any) {
      const fallbackText =
        'I encountered an error connecting to my core systems: ' +
        (err?.message || 'unknown anomaly') +
        ' Please try again shortly, Sir.';
      setTranscripts((prev) => [
        ...prev,
        {
          sender: 'jarvis',
          text: fallbackText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      speakResponse(fallbackText);
    }
  };

  const speakResponse = (text: string) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 0.95;

    // Pick best voice if available
    const voices = synthRef.current.getVoices();
    const preferredVoice = voices.find((v) => v.name.includes('Daniel') || v.name.includes('Natural') || v.name.includes('Google UK English Male'));
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => {
      setState('speaking');
      setAudioLevel(0.8);
      setStatusMessage('AAZHI speaking...');
    };

    utterance.onend = () => {
      setState('idle');
      setAudioLevel(0.2);
      setStatusMessage('Awaiting your command. Tap mic to speak.');
    };

    synthRef.current.speak(utterance);
  };

  const toggleMic = () => {
    if (isMuted) {
      setIsMuted(false);
      startListening();
    } else {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsMuted(true);
      setState('idle');
      setAudioLevel(0.1);
      setStatusMessage('Microphone muted.');
    }
  };

  const startListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // Already active
      }
    }
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto items-center justify-between p-4 md:p-6">
      {/* Top Banner Status */}
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          ENCRYPTED WEBRTC VOICE LINK
        </div>
        <p className="text-sm text-slate-300 font-medium">{statusMessage}</p>
      </div>

      {/* Holographic Arc Reactor Visualizer */}
      <div className="cursor-pointer" onClick={startListening} title="Tap to activate microphone">
        <JarvisVisualizer state={state} audioLevel={audioLevel} />
      </div>

      {/* Live Conversation Transcript Feed */}
      <div className="w-full bg-slate-900/60 backdrop-blur-md rounded-2xl border border-jarvis-border p-4 max-h-48 overflow-y-auto space-y-3 mb-6">
        {transcripts.map((t, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${t.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                {t.sender === 'user' ? 'YOU' : 'AAZHI'}
              </span>
              <span className="text-[10px] text-slate-500">{t.time}</span>
            </div>
            <div
              className={`px-4 py-2 rounded-2xl text-sm max-w-[85%] ${
                t.sender === 'user'
                  ? 'bg-blue-600 text-white rounded-tr-none'
                  : 'bg-slate-800 text-cyan-200 border border-cyan-500/20 rounded-tl-none shadow-[0_0_10px_rgba(0,240,255,0.05)]'
              }`}
            >
              {t.text}
            </div>
          </div>
        ))}
      </div>

      {/* Audio Controls Bar */}
      <div className="flex items-center gap-6 pb-4">
        {/* Mute / Unmute Button */}
        <button
          onClick={toggleMic}
          className={`p-4 rounded-full border transition-all duration-200 ${
            isMuted
              ? 'bg-red-950/80 border-red-500 text-red-400'
              : 'bg-slate-900 border-cyan-500/50 text-cyan-300 hover:bg-cyan-950'
          }`}
          title={isMuted ? 'Unmute Microphone' : 'Mute Microphone'}
        >
          {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
        </button>

        {/* Speak / Tap-to-Talk Button */}
        <button
          onClick={startListening}
          className="px-6 py-3.5 rounded-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-sm tracking-wide shadow-[0_0_25px_rgba(0,240,255,0.5)] transition-all flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          <span>TAP TO SPEAK</span>
        </button>

        {/* End Call Button */}
        <button
          onClick={onEndCall}
          className="p-4 rounded-full bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/30 transition-all"
          title="Disconnect Voice Session"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
