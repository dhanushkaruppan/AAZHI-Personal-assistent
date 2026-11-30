/* ==========================================================================
   Backend bridge — connects the pixel-faithful clone to the Next.js AAZHI API.
   When the UI is served by the backend at /aazhi, calls are same-origin.
   For local dev on :4174, set localStorage.jarvis_api_base to override.
   ========================================================================== */

export const API_BASE = (() => {
  try {
    const override = localStorage.getItem('jarvis_api_base');
    if (override) return override;
  } catch { /* ignore */ }
  return location.port === '3000' ? '' : 'http://localhost:3000';
})();

const TOKEN_KEY = 'jarvis_access_token';
const USER_KEY = 'jarvis_user';
let authToken = null;
try { authToken = sessionStorage.getItem(TOKEN_KEY); } catch { /* ignore */ }

let authUser = null;
try { authUser = JSON.parse(sessionStorage.getItem(USER_KEY) || 'null'); } catch { /* ignore */ }

function storeUser(user) {
  authUser = user || null;
  try {
    if (user) sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(USER_KEY);
  } catch { /* ignore */ }
}

export function setToken(token) {
  authToken = token || null;
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
  if (!token) storeUser(null);
}

export function setUser(user) { storeUser(user); }
export function currentUser() { return authUser; }
export function token() { return authToken; }
export function isSignedIn() { return !!authToken; }

function unauthorized() {
  setToken(null);
  if (location.hash !== '#/signin') {
    location.hash = '#/signin';
    setTimeout(() => location.reload(), 60);
  }
}

async function request(path, options = {}, timeout = 45000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(API_BASE + path, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        ...(options.headers || {}),
      },
    });
    if (res.status === 401) { unauthorized(); throw new Error('Sign in required'); }
    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: error?.name === 'AbortError' ? 'Backend timed out' : (error?.message || 'Backend unreachable') };
  } finally {
    clearTimeout(timer);
  }
}

export async function signIn(email, password, action = 'signin') {
  const res = await request('/api/auth', {
    method: 'POST',
    body: JSON.stringify({ action, email, password }),
  });
  if (res.ok && res.data?.accessToken) {
    setToken(res.data.accessToken);
    storeUser(res.data.user);
  }
  return res;
}

export async function me() {
  const res = await request('/api/auth');
  if (res.ok && res.data?.user) storeUser(res.data.user);
  return res;
}
export async function health() { return request('/api/health'); }

export async function ask(messages, profile = {}, conversationId = null) {
  return request('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ messages, userProfile: profile, conversationId }),
  }, 60000);
}

export async function loadState() { return request('/api/state?section=all', {}, 20000); }

export async function saveState(section, data) {
  return request('/api/state', { method: 'POST', body: JSON.stringify({ section, data }) }, 20000);
}

export async function loadWorkflows() { return request('/api/workflows', {}, 20000); }

export async function saveWorkflow(workflow) {
  return request('/api/workflows', { method: 'POST', body: JSON.stringify({ workflow }) }, 20000);
}

export async function runWorkflow(workflow) {
  return request('/api/workflows/run', { method: 'POST', body: JSON.stringify({ workflow }) }, 60000);
}

export async function loadFiles() { return request('/api/files', {}, 20000); }

export async function uploadFile(file) {
  const form = new FormData();
  form.append('file', file);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const res = await fetch(API_BASE + '/api/files', {
      method: 'POST',
      body: form,
      signal: controller.signal,
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
    if (res.status === 401) { unauthorized(); throw new Error('Sign in required'); }
    const text = await res.text();
    const data = text ? JSON.parse(text) : {};
    return res.ok ? { ok: true, data } : { ok: false, error: data.error || `HTTP ${res.status}` };
  } catch (error) {
    return { ok: false, error: error?.name === 'AbortError' ? 'Upload timed out' : error.message };
  } finally {
    clearTimeout(timer);
  }
}

export async function downloadFile(name) {
  try {
    const res = await fetch(`${API_BASE}/api/files/download?name=${encodeURIComponent(name)}`, {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { ok: false, error: data.error || `HTTP ${res.status}` };
    }
    const text = await res.text();
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = name.replace(/[^\w.\-]+/g, '_') + '.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message || 'Download failed' };
  }
}

export async function deleteAccount() {
  return request('/api/auth', { method: 'DELETE' }, 30000);
}

export async function deleteFile(name) {
  return request('/api/files?name=' + encodeURIComponent(name), { method: 'DELETE' }, 20000);
}

export async function loadTools() { return request('/api/tools', {}, 25000); }

export async function connectApp(appName, authConfigId = null) {
  return request('/api/tools', {
    method: 'POST',
    body: JSON.stringify({ action: 'connect', appName, authConfigId }),
  }, 30000);
}

export async function executeTool(appName, actionName, parameters = {}) {
  return request('/api/tools', {
    method: 'POST',
    body: JSON.stringify({ action: 'execute', appName, actionName, parameters }),
  }, 45000);
}

export async function loadAuthConfigs() { return request('/api/auth-configs', {}, 30000); }

export async function createAuthConfig(payload) {
  return request('/api/auth-configs', { method: 'POST', body: JSON.stringify(payload) }, 30000);
}

export async function deleteAuthConfig(id) {
  return request('/api/auth-configs?id=' + encodeURIComponent(id), { method: 'DELETE' }, 20000);
}

export async function realtimeStatus(voice = 'Puck') {
  return request('/api/realtime', { method: 'POST', body: JSON.stringify({ voice }) }, 20000);
}
