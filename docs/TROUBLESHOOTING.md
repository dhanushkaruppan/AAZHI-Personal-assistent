# Troubleshooting

**`401` in the browser / page jumps to sign-in** - the access token expired or
was cleared. Sign in again at `/aazhi/#/signin`.

**Chat says "quota exhausted"** - Gemini's free key allows a limited number of
requests per day. The backend switches to the local intent router automatically;
Gmail, Calendar, Drive and Browserbase keep working. Full replies return when
the quota resets.

**Composio tool says "not connected"** - Connections -> OAuth setup: create a
managed auth config (no client ID needed) or a custom one, then **Connect app**
and finish the Google sign-in in the new tab.

**Stale workflows / history** - the demo identity is seeded once in Supabase.
Clearing the `profiles`, `conversations`, `workflows`, `files` and `connections`
rows for that user resets the app to a clean state.

**Port 3000 busy** - `START-AAZHI-PROD.bat` kills the listener before starting.
Or run `netstat -ano | findstr :3000` and stop that PID.

**Health check** - `http://localhost:3000/api/health` reports which provider
keys are configured.
