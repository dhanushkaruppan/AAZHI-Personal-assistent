# Architecture

```
Browser  ── static app ──>  Next.js (port 3000)
            /aazhi/*        /api/*

frontend/                  backend/
  index.html                 src/app/api/
  app.js    (SPA)              auth           Supabase Auth (bearer token)
  api.js    (API client)       chat           Gemini 3 + function calling
  network.js(Three.js)         state          Supabase tables
  styles.css                  tools          Composio v3
  vendor/                      auth-configs   Composio OAuth setup
                               workflows     workflow CRUD + run
                               files         upload / list / download / delete
                               realtime      voice session info
                               health        readiness probe
```

`npm run build` copies `frontend/` into `backend/public/aazhi/`, so UI and API
share one origin in production. The copy is generated and gitignored.

## Auth flow

1. `/api/auth` signs in/up against Supabase Auth and returns an access token.
2. `api.js` stores the token in `sessionStorage` and sends it on every request.
3. Middleware checks CORS; route handlers call `getAuthUser()` and return 401
   if the token is missing or invalid.
4. Supabase service-key access is server-only, scoped to the authenticated
   user's ID (RLS-friendly).

## Fallback

If Gemini is unavailable or its free daily quota is exhausted, `localBrain.ts`
routes intents (email / calendar / drive / URL) to the same live Composio and
Browserbase tools, so voice and chat still produce real results.
