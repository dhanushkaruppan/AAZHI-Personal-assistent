# AAZHI — frontend ↔ backend integration

The clone keeps its original UI/UX. All intelligence and data come from the
Next.js backend that now lives inside this project:

```
AAZHI/backend
```

## Run it (recommended: production)

Double-click `START-AAZHI-PROD.bat`. It syncs this folder into the backend's
`public/aazhi/`, runs `npm run build`, and starts `next start` on port 3000.
Open <http://localhost:3000/aazhi/#/signin>. Health: `/api/health`.

The older two-server dev setup is still available:

Double-click `START-AAZHI-DEV.bat`, or start the two servers manually:

```
cd AAZHI\backend
npm run dev                                      # http://localhost:3000

cd AAZHI\frontend
python -m http.server 4174 --bind 127.0.0.1      # http://127.0.0.1:4174/#/network
```

If the backend lives elsewhere, set `localStorage.setItem('jarvis_api_base', 'http://host:port')`
in the browser console and reload.

## What is wired

| UI area | Backend | Notes |
| --- | --- | --- |
| Sign in / sign up / sign out | `/api/auth` | Real Supabase Auth; all API routes require a bearer token; 401 sends you to sign-in |
| Network chat, Talk, Ask AAZHI | `POST /api/chat` | Real Gemini `gemini-3.6-flash`, function calling, streamed into the same bubbles |
| Voice orb (tap mic or orb) | Web Speech → `/api/chat` → speechSynthesis | Live mic, thinking/speaking states, barge-in, mute |
| Live activity | `executedTools` from Gemini | Shows real GMAIL/CALENDAR/DRIVE/WEB tool runs and failures |
| Workflows | `GET/POST /api/workflows`, `POST /api/workflows/run` | Templates, schedules, full builder with drag-and-drop reordering, click-to-add palette, step property editing; saved in Supabase and executed in canvas order |
| Files | `GET/POST/DELETE /api/files`, `GET /api/files/download` | Uploads persist in Supabase, first 4 KB of text is read for context and downloadable |
| Connections | `GET/POST /api/tools`, `GET/POST/DELETE /api/auth-configs` | OAuth setup panel: create managed or custom Composio auth configs, list/delete them, then start a real OAuth link |
| Assistant settings | `POST /api/state?section=profile` | Custom instructions change the Gemini system prompt |
| Conversations/history | `/api/state?section=conversations` | Persisted to Supabase `conversations`/`messages` |

The backend uses a dedicated demo identity created through the Supabase admin
API so the static frontend can persist. Its email and password live only in
`backend/.env.local` (gitignored). All provider keys stay server-side; CORS is
an allowlist, every route requires a bearer token, and destructive calls are
rate-limited. Custom instructions are read from the signed-in user's Supabase
profile — a browser cannot override the system prompt.

## Credentials status (verified)

- **Gemini**: live, answering with tool calls. Add `GEMINI_API_KEY_2` (and `_3`) in
  `backend/.env.local` for automatic rotation; an exhausted or failing key is cooled
  down and the next key is used, with local tools as the final fallback.
- **Browserbase**: live session created for web research; page text is read server-side.
- **Supabase**: live; demo user plus conversations/messages/workflows/files/connections/profile persist.
- **Composio**: v3 API key works. The **Connections → OAuth setup** panel in the clone
  can create Composio-managed OAuth configs for Gmail/Calendar/Drive/Notion/etc.
  in one click (no client ID needed), or custom OAuth configs using your own
  Google client ID/secret and the redirect URI shown in the form. Configs can be
  listed and deleted there. **Gmail and Google Calendar are now really connected**
  — live `GMAIL_FETCH_EMAILS` and `GOOGLECALENDAR_EVENTS_LIST` calls return real
  mailbox and calendar data. The legacy action names are mapped to current v3
  tool slugs, and the connected account's owner ID is sent as Composio requires.

## Fallback

If the backend is stopped or times out, the UI falls back to the original
local scripted replies so the prototype never appears broken.

## Gemini quota / local brain

The free tier allows **20 Gemini requests per day**. When it is exhausted the
backend sets a one-hour cooldown and switches to a deterministic intent router
(`src/lib/localBrain.ts`) that still calls the real Composio and Browserbase
tools. So "how many unread emails?" / "what's on my calendar?" / a URL to
inspect continue to return live data and appear in Live activity even while
Gemini is resting. Once the quota resets, normal Gemini replies resume
automatically — no restart needed.
