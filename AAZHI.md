# AAZHI coding-agent instructions

You are working in the **AAZHI** repository — a full-stack personal AI assistant.
An MCP server named `aazhi` is attached; it gives you both repository tools and
live AAZHI backend tools.

## How to work here

1. Start with `aazhi_status` to confirm the backend is running at `localhost:3000`.
   If it is not, tell the user to run `npm start` in `backend/`.
2. Use `repo_project_info`, `repo_list_files` and `repo_search` to understand the
   codebase before editing. Always `repo_read_file` a file before overwriting it.
3. Make scoped changes with `repo_write_file`. After TypeScript edits, run
   `repo_run_command` with `npm run typecheck` (cwd is `backend/`).
4. Use `aazhi_chat` for assistant reasoning, identity questions and web research.
   It routes through Gemini with multi-key rotation and a live-tool fallback.
5. Use `aazhi_workflows_list` and `aazhi_workflow_run` to inspect and execute
   saved automations. Use `aazhi_connections` to check OAuth configs and accounts.
6. Do not commit secrets. `backend/.env.local` is gitignored and must stay that
   way. Never write API keys into tracked source or docs.
7. Keep changes consistent with the existing structure: `frontend/` is the
   vanilla-JS SPA source; `backend/public/aazhi/` is generated and must not be
   edited directly. Change `frontend/` and run `npm run build` to sync.

## Safety

`repo_*` paths are confined to this repository. `repo_run_command` uses an
allowlist and no shell — dangerous commands are refused by the MCP server.
