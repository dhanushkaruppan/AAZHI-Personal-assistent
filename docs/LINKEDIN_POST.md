Most AI assistant projects stop at "it can chat."

I wanted to find out what it actually takes to ship one that keeps working when things break.

So I built **AAZHI** — end to end, as a production-style system.

**What it does**
• Real voice loop: speech → reasoning → spoken reply, with barge-in and live transcription
• 150+ app actions via Composio (Gmail, Calendar, Drive, Sheets, Notion) plus cloud browsing through Browserbase
• Drag-and-drop workflow builder with approval gates, schedules and persisted run history
• A custom Three.js neural network that animates every real tool call

**The parts I'm proudest of aren't the happy path**
→ Gemini free-tier keys hit 429s, 503s and timeouts. I built multi-key rotation with per-key cooldowns and a deterministic fallback that still calls the same live tools. The assistant degrades instead of dying.
→ Every API route is authenticated, Supabase RLS scopes the data, and the system prompt is read server-side so the browser cannot override it.
→ Uploads are size-limited, sanitised and executable-blocked; security headers are hardened; destructive calls are rate-limited.

**Scope:** 11 REST routes, one origin, clean TypeScript check, zero browser console errors.

**Stack:** Next.js 14 · TypeScript · React · Three.js · Supabase · Composio · Browserbase · Gemini

I like owning the whole loop — product thinking, UI craft, backend design, security and resilience — not just one layer. If you're building agentic systems or hiring engineers who work across the stack, I'd love to connect.

🔗 Code, architecture and screenshots: https://github.com/dhanushkaruppan/AAZHI-Personal-assistent

#SoftwareEngineering #FullStack #AI #LLM #NextJS #TypeScript #Supabase #OpenSource #Hiring #TechRecruiter
