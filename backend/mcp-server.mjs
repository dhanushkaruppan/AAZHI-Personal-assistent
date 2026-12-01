#!/usr/bin/env node
/**
 * AAZHI MCP Server
 * Exposes the AAZHI repo as a coding-agent toolkit plus the live AAZHI backend
 * capabilities (chat, workflows, connections) to OpenCode and Antigravity IDE.
 * Transport: stdio. All file/shell access is confined to this repository.
 */
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const runFile = promisify(execFile);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const API_BASE = process.env.AAZHI_API_BASE || 'http://localhost:3000';
const ENV_FILE = path.join(ROOT, 'backend', '.env.local');

let tokenCache = { token: '', expires: 0 };

function ok(payload) {
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
  return { content: [{ type: 'text', text }] };
}
function fail(message) {
  return { content: [{ type: 'text', text: `ERROR: ${message}` }], isError: true };
}

function resolveSafe(input) {
  const abs = path.resolve(ROOT, String(input || '.'));
  const rel = path.relative(ROOT, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('Path escapes the workspace root');
  return abs;
}

function readLocalEnv() {
  const out = {};
  try {
    for (const line of fs.readFileSync(ENV_FILE, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)=(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '').trim();
    }
  } catch { /* env file is optional for repo-only tools */ }
  return out;
}

async function apiToken() {
  if (tokenCache.token && tokenCache.expires > Date.now() + 30_000) return tokenCache.token;
  const env = readLocalEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const email = env.AAZHI_DEMO_EMAIL;
  const password = env.AAZHI_DEMO_PASSWORD;
  if (!url || !key || !email || !password) {
    throw new Error('Backend auth is not configured. Ensure backend/.env.local has Supabase URL/key and AAZHI_DEMO_EMAIL/PASSWORD.');
  }
  const r = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await r.json();
  if (!r.ok || !data.access_token) throw new Error(`Supabase sign-in failed: ${data.msg || data.error_description || r.status}`);
  tokenCache = {
    token: data.access_token,
    expires: Date.now() + (Number(data.expires_in) || 3600) * 1000,
  };
  return tokenCache.token;
}

async function api(method, route, body) {
  const token = await apiToken();
  const r = await fetch(`${API_BASE}${route}`, {
    method,
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  if (!r.ok) throw new Error(`${route} -> ${r.status}: ${typeof data === 'string' ? data.slice(0, 300) : JSON.stringify(data).slice(0, 300)}`);
  return data;
}

const server = new McpServer({
  name: 'aazhi-coding-agent',
  version: '1.0.0',
  instructions: [
    'You are working inside the AAZHI repository. Prefer repo_* tools for code changes.',
    'Always read a file before overwriting it. Keep changes scoped and run `npm run typecheck` in backend/ after TypeScript edits.',
    'Use aazhi_chat for assistant reasoning, aazhi_workflows_list / aazhi_workflow_run for automations, and aazhi_status before relying on the backend.',
    'Never write secrets into tracked files; .env.local is gitignored.',
  ].join(' '),
});

/* ---------------------------------------------------- repository coding tools */

server.tool('repo_read_file', 'Read a UTF-8 text file from the AAZHI repository.', {
  path: z.string().describe('Repo-relative path, e.g. backend/src/app/api/chat/route.ts'),
}, async ({ path: p }) => {
  try {
    const abs = resolveSafe(p);
    if (!fs.existsSync(abs)) return fail(`File not found: ${p}`);
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) return fail(`${p} is a directory; use repo_list_files`);
    if (stat.size > 2 * 1024 * 1024) return fail('File is larger than 2 MB; use repo_search instead');
    return ok({ path: p, content: fs.readFileSync(abs, 'utf8') });
  } catch (e) { return fail(e.message); }
});

server.tool('repo_write_file', 'Create or overwrite a text file inside the AAZHI repository.', {
  path: z.string().describe('Repo-relative path'),
  content: z.string().describe('Full new file content'),
}, async ({ path: p, content }) => {
  try {
    const abs = resolveSafe(p);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, content, 'utf8');
    return ok({ written: p, bytes: Buffer.byteLength(content, 'utf8') });
  } catch (e) { return fail(e.message); }
});

server.tool('repo_list_files', 'List files and directories in the repository.', {
  path: z.string().default('.').describe('Repo-relative directory'),
  max: z.number().int().min(1).max(500).default(150).describe('Maximum entries'),
}, async ({ path: p, max }) => {
  try {
    const abs = resolveSafe(p);
    const items = fs.readdirSync(abs, { withFileTypes: true })
      .filter((d) => !['node_modules', '.git', '.next', '.data'].includes(d.name))
      .slice(0, max)
      .map((d) => ({ name: d.name, type: d.isDirectory() ? 'dir' : 'file' }));
    return ok({ path: p, items });
  } catch (e) { return fail(e.message); }
});

server.tool('repo_search', 'Search text across source files (like grep).', {
  query: z.string().describe('Literal text or regular expression'),
  path: z.string().default('.').describe('Repo-relative root to search'),
  regex: z.boolean().default(false).describe('Treat query as a regular expression'),
  limit: z.number().int().min(1).max(300).default(80).describe('Maximum matches'),
}, async ({ query, path: p, regex, limit }) => {
  try {
    const root = resolveSafe(p);
    const pattern = regex ? new RegExp(query, 'i') : null;
    const needle = query.toLowerCase();
    const results = [];
    const skip = new Set(['node_modules', '.git', '.next', '.data', 'public']);
    function walk(dir) {
      if (results.length >= limit) return;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (results.length >= limit) return;
        if (skip.has(entry.name)) continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) { walk(full); continue; }
        if (entry.isSymbolicLink()) continue;
        let text;
        try { text = fs.readFileSync(full, 'utf8'); } catch { continue; }
        text.split(/\r?\n/).forEach((line, i) => {
          if (results.length >= limit) return;
          const hit = pattern ? pattern.test(line) : line.toLowerCase().includes(needle);
          if (hit) results.push({ file: path.relative(ROOT, full).replace(/\\/g, '/'), line: i + 1, text: line.trim().slice(0, 240) });
        });
      }
    }
    walk(root);
    return ok({ query, matches: results.length, results });
  } catch (e) { return fail(e.message); }
});

server.tool('repo_run_command', 'Run an allowlisted, read-only-or-build command in the repository (no shell).', {
  command: z.string().describe('Command line, e.g. "npm run typecheck" or "git status --short"'),
}, async ({ command }) => {
  try {
    const parts = command.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return fail('Empty command');
    if (/[;&|<>$\n`]/.test(command)) return fail('Shell metacharacters are not allowed');
    const [bin, ...args] = parts;
    const allowed = new Set(['npm', 'npx', 'node', 'git', 'dir', 'ls', 'type', 'cat', 'findstr', 'rg', 'echo', 'python', 'python3']);
    if (!allowed.has(bin)) return fail(`Command "${bin}" is not allowed. Allowed: ${[...allowed].join(', ')}`);
    if (bin === 'git') {
      const sub = args[0];
      const safe = new Set(['status', 'log', 'diff', 'branch', 'show', 'ls-files', 'remote', 'rev-parse']);
      if (!safe.has(sub)) return fail(`git ${sub || ''} is not allowed (read-only git subcommands only)`);
    }
    const { stdout, stderr } = await runFile(bin, args, {
      cwd: path.join(ROOT, 'backend'),
      timeout: 180_000,
      maxBuffer: 2 * 1024 * 1024,
      env: { ...process.env },
    });
    return ok({ command, exit: 0, stdout: stdout.slice(0, 100_000), stderr: stderr.slice(0, 20_000) });
  } catch (e) {
    return ok({ command, exit: e.code ?? 1, stdout: String(e.stdout || '').slice(0, 100_000), stderr: String(e.stderr || e.message).slice(0, 20_000) });
  }
});

server.tool('repo_project_info', 'Get an overview of the AAZHI project structure and available npm scripts.', {}, async () => {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
    const backendPkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend', 'package.json'), 'utf8'));
    return ok({
      root: ROOT.replace(/\\/g, '/'),
      description: pkg.description,
      scripts: pkg.scripts,
      backendScripts: backendPkg.scripts,
      docs: ['README.md', 'docs/INTEGRATION.md', 'docs/ARCHITECTURE.md', 'docs/TROUBLESHOOTING.md'],
    });
  } catch (e) { return fail(e.message); }
});

/* --------------------------------------------------------------- AAZHI tools */

server.tool('aazhi_status', 'Check whether the local AAZHI backend is healthy and configured.', {}, async () => {
  try {
    const r = await fetch(`${API_BASE}/api/health`);
    return ok({ status: r.status, body: await r.json() });
  } catch (e) { return fail(`Backend unreachable at ${API_BASE}. Start it with: cd backend && npm start. (${e.message})`); }
});

server.tool('aazhi_chat', 'Ask AAZHI anything. Uses Gemini rotation with live tools and local fallback.', {
  message: z.string().describe('The question or task'),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })).default([]).describe('Prior messages'),
}, async ({ message, history }) => {
  try {
    const data = await api('POST', '/api/chat', {
      messages: [...history, { role: 'user', content: message }],
      conversationId: null,
    });
    return ok({ content: data.content, provider: data.provider, note: data.note || '', executedTools: data.executedTools || [] });
  } catch (e) { return fail(e.message); }
});

server.tool('aazhi_workflows_list', 'List saved AAZHI workflows.', {}, async () => {
  try {
    const data = await api('GET', '/api/workflows');
    return ok(data);
  } catch (e) { return fail(e.message); }
});

server.tool('aazhi_workflow_run', 'Execute a saved AAZHI workflow through its real tools.', {
  workflow: z.record(z.any()).describe('Full workflow object from aazhi_workflows_list'),
}, async ({ workflow }) => {
  try {
    const data = await api('POST', '/api/workflows/run', { workflow });
    return ok(data);
  } catch (e) { return fail(e.message); }
});

server.tool('aazhi_connections', 'List connected apps and Composio auth configs.', {}, async () => {
  try {
    const [tools, configs] = await Promise.all([api('GET', '/api/tools'), api('GET', '/api/auth-configs')]);
    return ok({ tools, configs });
  } catch (e) { return fail(e.message); }
});

const transport = new StdioServerTransport();
await server.connect(transport);
