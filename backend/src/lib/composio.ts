/**
 * Composio v3 client — 150+ app tools and OAuth connections.
 * Keys, tool slugs and connected accounts all come from the live Composio API.
 */

export interface ComposioActionExecution {
  appName: string;
  actionName: string;
  parameters: Record<string, any>;
  connectedAccountId?: string;
  userId?: string;
}

export const POPULAR_INTEGRATIONS = [
  { app_id: 'gmail', name: 'Gmail', category: 'Communication', description: 'Send emails, read unread threads, search mail, and organise labels.', icon: 'Mail', actions: ['GMAIL_SEND_EMAIL', 'GMAIL_LIST_MESSAGES', 'GMAIL_CREATE_DRAFT', 'GMAIL_GET_MESSAGE'] },
  { app_id: 'googlecalendar', name: 'Google Calendar', category: 'Productivity', description: 'Schedule meetings, check upcoming events, and manage busy slots.', icon: 'Calendar', actions: ['GOOGLECALENDAR_CREATE_EVENT', 'GOOGLECALENDAR_FIND_EVENTS', 'GOOGLECALENDAR_DELETE_EVENT'] },
  { app_id: 'googledrive', name: 'Google Drive', category: 'Dev & Storage', description: 'Search files, upload documents, and retrieve shareable links.', icon: 'HardDrive', actions: ['GOOGLEDRIVE_SEARCH_FILES', 'GOOGLEDRIVE_UPLOAD_FILE', 'GOOGLEDRIVE_GET_FILE'] },
  { app_id: 'notion', name: 'Notion', category: 'Productivity', description: 'Create pages, update databases, manage tasks, and organise notes.', icon: 'FileText', actions: ['NOTION_CREATE_PAGE', 'NOTION_SEARCH', 'NOTION_QUERY_DATABASE'] },
  { app_id: 'slack', name: 'Slack', category: 'Communication', description: 'Send channel messages, direct messages, and read team conversations.', icon: 'MessageSquare', actions: ['SLACK_SEND_MESSAGE', 'SLACK_LIST_CHANNELS', 'SLACK_GET_USER_PRESENCE'] },
  { app_id: 'github', name: 'GitHub', category: 'Dev & Storage', description: 'Check issues, inspect pull requests, create repositories, and star projects.', icon: 'Github', actions: ['GITHUB_CREATE_ISSUE', 'GITHUB_LIST_REPOS', 'GITHUB_GET_USER'] },
  { app_id: 'twitter', name: 'X / Twitter', category: 'Social & Media', description: 'Post tweets, monitor mentions, and schedule social updates.', icon: 'Share2', actions: ['TWITTER_POST_TWEET', 'TWITTER_GET_TIMELINE'] },
  { app_id: 'instagram', name: 'Instagram', category: 'Social & Media', description: 'Publish media, inspect profile metrics, and reply to direct messages.', icon: 'Camera', actions: ['INSTAGRAM_POST_PHOTO', 'INSTAGRAM_GET_USER_MEDIA'] },
];

const API = 'https://backend.composio.dev/api/v3';

function key() {
  return process.env.COMPOSIO_API_KEY || '';
}

function ready() {
  const k = key();
  return !!k && !k.startsWith('comp_your');
}

function headers() {
  return { 'Content-Type': 'application/json', 'x-api-key': key() };
}

export function toolkitSlug(appName: string) {
  const map: Record<string, string> = {
    gmail: 'gmail', 'google calendar': 'googlecalendar', googlecalendar: 'googlecalendar',
    'google drive': 'googledrive', googledrive: 'googledrive',
    'google docs': 'googledocs', googledocs: 'googledocs',
    'google sheets': 'googlesheets', googlesheets: 'googlesheets',
    notion: 'notion', slack: 'slack', github: 'github',
    twitter: 'twitter', x: 'twitter', instagram: 'instagram',
    linkedin: 'linkedin', youtube: 'youtube',
  };
  return map[String(appName || '').toLowerCase()] || String(appName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

export async function listConnectedAccounts(toolkit?: string) {
  if (!ready()) return [];
  try {
    const qs = new URLSearchParams({ limit: '100' });
    if (toolkit) qs.set('toolkit_slugs', toolkitSlug(toolkit));
    const res = await fetch(`${API}/connected_accounts?${qs}`, { headers: headers(), cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return data.items || [];
  } catch {
    return [];
  }
}

export async function listAuthConfigs(toolkit?: string) {
  if (!ready()) return [];
  try {
    const qs = new URLSearchParams({ limit: '100' });
    if (toolkit) qs.set('toolkit_slug', toolkitSlug(toolkit));
    const res = await fetch(`${API}/auth_configs?${qs}`, { headers: headers(), cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.items || []).map((c: any) => ({
      id: c.id,
      name: c.name || c.auth_config?.name || '',
      toolkit: c.toolkit?.slug || c.toolkitSlug || '',
      authScheme: c.authScheme || c.auth_scheme || 'OAUTH2',
      managed: !!(c.is_composio_managed || c.auth_config?.is_composio_managed),
      enabled: c.is_enabled !== false,
      redirectUri: c.redirectUri || c.redirect_url || null,
    }));
  } catch {
    return [];
  }
}

/** Toolkit metadata, including Composio-managed OAuth apps and custom OAuth fields. */
export async function getToolkitInfo(appName: string) {
  if (!ready()) return null;
  try {
    const res = await fetch(`${API}/toolkits/${toolkitSlug(appName)}`, { headers: headers(), cache: 'no-store' });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function createAuthConfig(opts: {
  appName: string;
  mode: 'managed' | 'custom';
  name?: string;
  clientId?: string;
  clientSecret?: string;
  scopes?: string;
}) {
  if (!ready()) return { success: false, error: 'COMPOSIO_API_KEY is not configured.' };
  const slug = toolkitSlug(opts.appName);
  const name = (opts.name || `${slug}-aazhi`).slice(0, 255);

  let authConfig: any;
  if (opts.mode === 'managed') {
    const info = await getToolkitInfo(slug);
    const managed = info?.composio_managed_auth?.find((a: any) => a.is_default) || info?.composio_managed_auth?.[0];
    if (!managed) {
      return { success: false, error: `Composio has no managed OAuth app for ${slug}. Use Custom OAuth with your own client ID and secret.` };
    }
    authConfig = { type: 'use_composio_managed_auth', name, managed_app_id: managed.managed_app_id };
  } else {
    if (!opts.clientId || !opts.clientSecret) {
      return { success: false, error: 'Client ID and client secret are required for custom OAuth.' };
    }
    const credentials: any = { client_id: opts.clientId, client_secret: opts.clientSecret };
    if (opts.scopes) credentials.scopes = opts.scopes.split(/[,\s]+/).map((s) => s.trim()).filter(Boolean);
    authConfig = { type: 'use_custom_auth', authScheme: 'OAUTH2', name, credentials };
  }

  try {
    const res = await fetch(`${API}/auth_configs`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ toolkit: { slug }, auth_config: authConfig }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { success: false, error: data?.error?.message || data?.message || `Composio returned ${res.status}` };
    const created = data.auth_config || data;
    const info = await getToolkitInfo(slug);
    const customFields = info?.auth_config_details?.find((d: any) => d.mode === 'OAUTH2')?.fields?.auth_config_creation?.optional;
    const redirectUri = customFields?.find((f: any) => f.name === 'oauth_redirect_uri')?.default || null;
    return {
      success: true,
      config: {
        id: created.id,
        toolkit: slug,
        name,
        managed: opts.mode === 'managed',
        authScheme: created.auth_scheme || 'OAUTH2',
        redirectUri,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Could not create auth config' };
  }
}

export async function deleteAuthConfig(id: string) {
  if (!ready()) return { success: false, error: 'Composio key missing' };
  try {
    const res = await fetch(`${API}/auth_configs/${encodeURIComponent(id)}`, { method: 'DELETE', headers: headers() });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      return { success: false, error: data?.message || `HTTP ${res.status}` };
    }
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Delete failed' };
  }
}

/** Starts a real Composio OAuth link. Returns the redirect URL the UI can open. */
export async function createConnectionLink(appName: string, userId: string, authConfigId?: string) {
  if (!ready()) {
    return { success: false, error: 'COMPOSIO_API_KEY is not configured on the server.' };
  }
  const slug = toolkitSlug(appName);
  const configs = await listAuthConfigs(slug);
  const chosen = (authConfigId && configs.find((c: any) => c.id === authConfigId)) || configs[0];
  if (!chosen) {
    return {
      success: false,
      requiresAuthConfig: true,
      error: `No Composio auth config exists for ${appName}. Create one in the Composio dashboard (${slug} OAuth) and add its client ID/secret, then retry.`,
    };
  }
  try {
    const res = await fetch(`${API}/connected_accounts/link`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        auth_config_id: chosen.id,
        user_id: userId,
        alias: `${slug}-aazhi-${Date.now()}`,
      }),
    });
    const data = await res.json();
    if (!res.ok) return { success: false, error: data?.error?.message || data?.message || 'Could not start OAuth' };
    return {
      success: true,
      redirectUrl: data.redirect_url || data.url || data.redirectUrl,
      connectionId: data.connected_account_id || data.id,
      linkToken: data.link_token || null,
      expiresAt: data.expires_at || null,
    };
  } catch (error: any) {
    return { success: false, error: error.message || 'Connection failed' };
  }
}

/** Legacy action names used by the Gemini declarations → live v3 tool slugs. */
const TOOL_SLUGS: Record<string, string> = {
  GMAIL_LIST_MESSAGES: 'GMAIL_FETCH_EMAILS',
  GMAIL_SEARCH_MESSAGES: 'GMAIL_FETCH_EMAILS',
  GMAIL_FETCH_EMAILS: 'GMAIL_FETCH_EMAILS',
  GOOGLECALENDAR_FIND_EVENTS: 'GOOGLECALENDAR_EVENTS_LIST',
  GOOGLECALENDAR_LIST_EVENTS: 'GOOGLECALENDAR_EVENTS_LIST',
  GOOGLEDRIVE_SEARCH_FILES: 'GOOGLEDRIVE_FIND_FILE',
  NOTION_CREATE_PAGE: 'NOTION_CREATE_NOTION_PAGE',
};

function mapToolArguments(slug: string, p: Record<string, any>) {
  switch (slug) {
    case 'GMAIL_FETCH_EMAILS':
      return { query: p.query || p.q || 'is:unread', max_results: Number(p.limit || p.max_results || 8) };
    case 'GOOGLECALENDAR_EVENTS_LIST':
      return {
        calendarId: p.calendarId || 'primary',
        timeMin: p.timeMin || new Date().toISOString(),
        ...(p.timeMax ? { timeMax: p.timeMax } : {}),
        maxResults: Number(p.limit || p.maxResults || 10),
      };
    case 'GOOGLEDRIVE_FIND_FILE':
      return { q: p.query || p.q || '', pageSize: Number(p.limit || p.pageSize || 10) };
    case 'GMAIL_SEND_EMAIL':
      return {
        recipient_email: p.recipient || p.recipient_email || p.to,
        subject: p.subject || '',
        body: p.body || '',
        ...(p.cc ? { cc: p.cc } : {}),
      };
    case 'GOOGLECALENDAR_CREATE_EVENT': {
      const start = p.startTime || p.start_datetime || new Date().toISOString();
      const end = p.endTime ? new Date(p.endTime).getTime() : null;
      const startMs = new Date(start).getTime();
      const minutes = end && startMs ? Math.max(15, Math.round((end - startMs) / 60000)) : 60;
      return {
        summary: p.title || p.summary || 'Meeting',
        start_datetime: start,
        event_duration_minutes: minutes,
        description: p.description || '',
        ...(p.attendees ? { attendees: p.attendees } : {}),
      };
    }
    case 'NOTION_CREATE_NOTION_PAGE':
      return { title: p.title || 'Untitled', text: p.content || p.text || '' };
    default:
      return p;
  }
}

export async function executeComposioAction(params: ComposioActionExecution) {
  if (!ready()) {
    return {
      success: false,
      simulated: true,
      message: `[Demo] ${params.actionName} on ${params.appName}: ${JSON.stringify(params.parameters)}`,
      data: { status: 'demo', timestamp: new Date().toISOString() },
    };
  }

  const slug = toolkitSlug(params.appName);
  const accounts = await listConnectedAccounts(slug);
  // Only completed OAuth accounts belong to this identity. Link sessions that
  // are still INITIALIZING must not be used to execute tools.
  const { getDemoUserId } = await import('@/lib/demoUser');
  const ownerId = params.userId || (await getDemoUserId());
  const usable = accounts.filter((a: any) => a.status === 'ACTIVE' && (!ownerId || a.user_id === ownerId));
  const chosenAccount = accounts.find((a: any) => a.id === (params.connectedAccountId || usable[0]?.id || accounts.find((x: any) => x.status === 'ACTIVE')?.id));
  const accountId = chosenAccount?.id;
  // Composio validates that the entity ID matches the account owner.
  const entityId = chosenAccount?.user_id || ownerId;
  if (!accountId) {
    return {
      success: false,
      requiresConnection: true,
      toolkit: slug,
      error: `${params.appName} is not connected. Open Connections and connect it with OAuth first.`,
    };
  }

  try {
    const toolSlug = TOOL_SLUGS[params.actionName] || params.actionName;
    const res = await fetch(`${API}/tools/execute/${encodeURIComponent(toolSlug)}`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        connected_account_id: accountId,
        user_id: entityId || undefined,
        arguments: mapToolArguments(toolSlug, params.parameters || {}),
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        error: data?.error?.message || data?.message || `Composio returned ${res.status}`,
        toolSlug,
      };
    }
    return { success: true, data, toolSlug, connectedAccountId: accountId };
  } catch (error: any) {
    return { success: false, error: error.message || 'Tool execution failed' };
  }
}
