<div align="center">

<img src="docs/screenshots/02-network.png" alt="AAZHI neural network" width="100%" />

# AAZHI

### **Your AI assistant, that gets work done.**

A production-grade, full-stack personal AI assistant with a live neural-network visualizer, real voice conversations, 150+ app integrations, and a drag-and-drop workflow builder.

[![Next.js](https://img.shields.io/badge/Next.js-14.2-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Gemini](https://img.shields.io/badge/Gemini-3.6%20Flash-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3FCF8E?logo=supabase&logoColor=black)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[Quick start](#-quick-start) · [Features](#-what-it-does) · [Architecture](#-architecture) · [Screenshots](#-screenshots) · [API](#-api-reference) · [Security](#-security)**

</div>

---

## Why AAZHI?

Most "AI assistant" demos are a chat box wrapped around an API key. AAZHI is built like a real product:

- **It acts, not just chats.** Real Gmail, Calendar, Drive, Sheets, Notion and Browserbase calls — with live activity shown step by step.
- **It survives provider outages.** Gemini 503s, quota exhaustion, and network drops automatically fall back to a deterministic intent router that still executes real tools. Multiple API keys rotate with per-key cooldowns.
- **It is secure by design.** Bearer-token auth on every route, Supabase RLS, server-only secrets, CORS allowlist, rate limiting, hardened headers, and a system prompt that cannot be overridden from the browser.
- **It is visually distinctive.** A hand-built Three.js energy core with two-layer orbital app topology and workflow-aware connection animation, wrapped in a crisp light blue-white UI.

---

## Screenshots

<p align="center">
  <img src="docs/screenshots/01-landing.png" alt="Landing page" width="48%" />
  <img src="docs/screenshots/02-network.png" alt="Neural network" width="48%" />
</p>

<p align="center">
  <img src="docs/screenshots/03-dashboard.png" alt="Dashboard" width="48%" />
  <img src="docs/screenshots/04-talk.png" alt="Talk" width="48%" />
</p>

<p align="center">
  <img src="docs/screenshots/05-workflows.png" alt="Workflow builder" width="48%" />
  <img src="docs/screenshots/06-connections.png" alt="Connections" width="48%" />
</p>

---

## What it does

| Surface | Capability |
| --- | --- |
| **Neural Network** | Live 3D core with 17 nodes in a two-layer radial topology. Connection ribbons animate per action (core → app on request, app → core on data), and the core pulses while speaking. **LIVE** enters a full-screen core-only focus mode; `Esc` exits. |
| **Voice** | Web Speech recognition → Gemini or local intent router → spoken reply via `speechSynthesis`. Barge-in, mute, live transcription, and a type-while-you-talk composer. |
| **Chat / Talk** | Markdown-free clean bubbles, persisted conversations, tool calls surfaced as activity cards. |
| **Workflows** | Templates, schedules, and a real drag-and-drop builder: palette → canvas, step reordering, property editing, approval gates, save / schedule / run. Executions persist with run counts. |
| **Files** | Upload (≤ 50 MB), list, download, delete. First 4 KB of text is extracted for in-context "Ask AAZHI" answers. |
| **Connections** | Composio v3 managed + custom OAuth config creation, connect links, connected-account inventory. Gmail, Calendar, Drive, Sheets, Notion, and more. |
| **Assistant & Account** | Per-user system instructions, voice/model preferences, analytics, profile editing, and account deletion. |

---

## Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI[Frontend SPA<br/>hash router + Three.js]
    API[api.js<br/>bearer token client]
  end

  subgraph NextJS["Next.js 14 (single origin)"]
    MW["Middleware<br/>CORS + security headers"]
    CHAT["/api/chat"]
    STATE["/api/state"]
    AUTH["/api/auth"]
    TOOLS["/api/tools + /api/auth-configs"]
    WF["/api/workflows + /run"]
    FILES["/api/files + /download"]
  end

  subgraph Providers
    GEM["Gemini 3.6 Flash<br/>multi-key rotation"]
    COMP["Composio v3<br/>150+ apps"]
    BB["Browserbase<br/>cloud browser"]
    SUP[("Supabase<br/>Auth + Postgres + RLS")]
  end

  UI --> API --> MW
  MW --> AUTH --> SUP
  MW --> CHAT
  MW --> STATE --> SUP
  MW --> TOOLS --> COMP
  MW --> WF --> SUP
  MW --> FILES --> SUP
  CHAT --> GEM
  CHAT --> COMP
  CHAT --> BB
  CHAT -. fallback .-> LOCAL["Local intent router"]
  LOCAL --> COMP
  LOCAL --> BB
```

**Single origin in production:** `npm run build` copies `frontend/` into `backend/public/aazhi/`, so `/aazhi/*` serves the UI and `/api/*` serves the API from the same Next.js server — no CORS hacks, no second process.

**Auth flow:** `/api/auth` signs in/up through Supabase Auth and returns a bearer token. `api.js` stores it in `sessionStorage`; every route handler calls `getAuthUser()` and returns `401` without a valid token. The system prompt is read server-side from the signed-in user's profile — client input is ignored.

---

## Quick start

```bash
git clone <your-repo-url> AAZHI
cd AAZHI/backend
npm install
cp .env.example .env.local      # fill in your keys
npm run build
npm start
```

Open **<http://localhost:3000/>** — the root redirects to the app. Health check: `/api/health`.

On Windows you can simply double-click **`START-AAZHI-PROD.bat`** from the project root: it clears port 3000, syncs the frontend, builds, and starts production.

> **Note:** the repository contains no credentials. All provider keys and the local demo identity live only in the gitignored `backend/.env.local`.

---

## Run AAZHI like a desktop app (Windows)

No browser tabs, no visible terminal — AAZHI opens in its own window with a taskbar icon.

1. Double-click **`desktop/AAZHI Install.bat`** once. This adds **AAZHI** shortcuts to your Desktop and Start Menu.
2. Double-click the **AAZHI** desktop icon from then on. The launcher starts the backend silently if needed and opens the app in an Edge/Chrome app window.
3. Optional, fully reversible:
   - **`desktop/AAZHI Enable Autostart.bat`** — start AAZHI automatically when you sign into Windows.
   - **`desktop/AAZHI Disable Autostart.bat`** — remove that auto-start entry.
   - **`desktop/AAZHI Stop.bat`** — stop the local backend when you are done.

**Install from the browser instead:** open <http://localhost:3000/> in Edge/Chrome and use **… → Apps → Install AAZHI** (or the install icon in the address bar). The PWA manifest, icons and service worker are served from `/aazhi/`. Auto-start is still available via the scripts above.

> The backend must be running for chat, voice, workflows and connected apps. The launcher handles it automatically; if it fails, check `backend/.data/desktop-launcher.log`.

---

## Connect OpenCode / Antigravity IDE (AAZHI as coding agent)

The repo ships an **MCP server** that turns AAZHI into a coding-agent toolkit for
both OpenCode and Google Antigravity IDE. It exposes 11 tools:

| Group | Tools |
| --- | --- |
| Repository | `repo_read_file`, `repo_write_file`, `repo_list_files`, `repo_search`, `repo_run_command`, `repo_project_info` |
| AAZHI backend | `aazhi_status`, `aazhi_chat`, `aazhi_workflows_list`, `aazhi_workflow_run`, `aazhi_connections` |

All `repo_*` paths are confined to this repository; `repo_run_command` uses an
allowlist with no shell, so destructive commands are refused.

**Setup (one time):**
```bash
cd AAZHI/backend && npm install
# start the backend so the aazhi_* tools can reach it
npm start
```

**OpenCode** — project config is already in `opencode.json`. From this folder run:
```bash
opencode mcp list      # should show: ✓ aazhi  connected
opencode               # tools are available as tools.aazhi_* / repo_*
```
If it shows `needs authentication`, open OpenCode and run `/mcps` → select `aazhi`.
Config changes reload automatically; use `/reload` to force a refresh.

**Antigravity IDE** — workspace config is already in `.agents/mcp_config.json`.
Open this folder as your workspace, then: editor agent panel → **… → MCP Servers →
Manage MCP Servers → Refresh**. `aazhi` appears with its tools enabled.

Agent guidance lives in `AAZHI.md` (OpenCode `instructions`) so the agent knows to
read before writing, run `npm run typecheck` after TS edits, and never commit secrets.

---

## Configuration

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Auth, persistence and RLS-friendly server access |
| `GEMINI_API_KEY` | Primary Gemini key |
| `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` | Optional backup keys — automatic rotation on quota/outage |
| `GEMINI_MODEL` | Model name (default `gemini-3.6-flash`) |
| `COMPOSIO_API_KEY` | Tool execution + OAuth configs |
| `BROWSERBASE_API_KEY`, `BROWSERBASE_PROJECT_ID` | Cloud browsing |
| `AAZHI_DEMO_EMAIL`, `AAZHI_DEMO_PASSWORD` | Server-side demo identity used to persist the static SPA's state |
| `AAZHI_ALLOWED_ORIGINS` | Optional extra CORS origins for local dev |
| `AAZHI_FRONTEND_DIR` | Optional override for the frontend source path during build |

---

## API reference

All routes except `/api/health` require `Authorization: Bearer <token>`.

| Route | Method | Description |
| --- | --- | --- |
| `/api/auth` | POST | Supabase sign-in / sign-up |
| `/api/chat` | POST | Gemini or local-router reply with real tool execution |
| `/api/state` | GET / POST | Sectioned profile / conversations / workflows / files / connections persistence |
| `/api/tools` | GET | Connected accounts and Composio toolkits |
| `/api/auth-configs` | GET / POST / DELETE | Managed/custom OAuth config lifecycle |
| `/api/workflows` | GET / POST | Workflow CRUD |
| `/api/workflows/run` | POST | Execute a workflow's steps in order |
| `/api/files` | GET / POST / DELETE | File metadata + upload |
| `/api/files/download` | GET | Download extracted text |
| `/api/realtime` | GET | Voice session info |
| `/api/health` | GET | Provider configuration readiness probe |

---

## Reliability engineering

- **Multi-key rotation (up to 3 keys).** `429` → 1-hour cooldown; `503` → 2-minute cooldown; timeouts/network drops rotate instantly. State persists in `.data/gemini-keys.json`.
- **Deterministic fallback.** `localBrain.ts` routes email / calendar / drive / web intents to the **same live Composio and Browserbase tools**, so the assistant stays useful during Gemini outages.
- **No silent failure.** Tool errors are reported honestly in the chat and Live activity, never fabricated.
- **Retry with backoff.** Transient 429/503 responses are retried before rotating keys.
- **Bounded history.** Chat history is capped and sanitised server-side; uploads are size-limited and executables rejected.

---

## Security

- Bearer-token authentication on every API route; `401` on missing/invalid tokens.
- Supabase Row Level Security with service-key access scoped to the authenticated user.
- Server-only secrets; none shipped to the browser.
- System prompt read from the signed-in profile — browser-supplied prompts are ignored.
- CORS allowlist, in-process rate limiting on chat and destructive calls.
- Hardened response headers: CSP, HSTS, `X-Frame-Options: DENY`, `Permissions-Policy`, `Referrer-Policy: no-referrer`.
- Sanitised upload filenames, executable rejection, and redaction of short-lived browser keys before persistence.
- `.env.local`, generated static copies, and build output are gitignored.

---

## Project structure

```
AAZHI/
├── frontend/                       Vanilla-JS SPA source
│   ├── index.html                  Shell, fonts, cache-busted assets
│   ├── app.js                      Router, views, voice, workflow builder
│   ├── api.js                      Authenticated API client
│   ├── network.js                  Three.js core, links, focus mode, packets
│   ├── styles.css                  Design system (dark stage + light UI)
│   ├── manifest.webmanifest        PWA manifest (install as app)
│   ├── sw.js                       Minimal network-first service worker
│   ├── icons/                      PWA + Windows shortcut icons
│   └── vendor/three.module.js
├── backend/                        Next.js 14 server
│   ├── src/app/api/                11 REST route handlers
│   ├── src/lib/                    supabase, auth, composio, browserbase,
│   │                               demoUser, localBrain, rateLimit
│   ├── src/middleware.ts           CORS + security headers
│   ├── scripts/sync-frontend.mjs   Production static sync
│   ├── supabase/schema.sql         Tables, RLS policies, triggers
│   └── .env.local                  Secrets (gitignored)
├── docs/
│   ├── screenshots/                Real product screenshots
│   ├── INTEGRATION.md              Wiring map, caveats, feature matrix
│   ├── ARCHITECTURE.md             Request/auth flow
│   └── TROUBLESHOOTING.md          Common fixes
├── desktop/                        Windows desktop launcher + shortcuts
│   ├── AAZHI Desktop.vbs           Silent backend start + app window
│   ├── AAZHI Install.bat           Create Desktop/Start Menu shortcuts
│   ├── AAZHI Enable Autostart.bat
│   ├── AAZHI Disable Autostart.bat
│   └── AAZHI Stop.bat
├── START-AAZHI-PROD.bat             One-click production
├── START-AAZHI-DEV.bat              Legacy two-server dev
└── README.md
```

---

## Verified end to end

- Sign in / sign up / sign out / account deletion against real Supabase Auth; `401` without a token.
- Health check and all 11 API routes.
- Gemini chat replies with function calling; real Gmail unread emails with core → Gmail → core workflow animation.
- Voice loop: mic → intent → spoken reply, barge-in and mute.
- Created a workflow in the builder, ran its Gmail step through Composio, and confirmed persistence in Supabase.
- File upload / download / delete, OAuth config create / delete.
- Production build + clean TypeScript check; zero browser console errors.

---

## Roadmap

- Multi-user workspaces and shared workflows
- Streaming responses in the chat UI
- Webhook and schedule triggers for workflows
- Redis-backed rate limiting for multi-instance deployments
- Expanded Browserbase session recording in Live activity

---

## Contributing

Contributions are welcome. Fork the repo, create a feature branch, and open a PR with a short description and screenshots for UI changes. Run `npm run typecheck` in `backend/` before submitting. Never commit `.env.local` or generated build output.

---

## License

Released under the [MIT License](LICENSE). Built with Gemini, Composio, Browserbase, Supabase and Three.js.

<div align="center">

**AAZHI** — *Your AI assistant, that gets work done.*

</div>
