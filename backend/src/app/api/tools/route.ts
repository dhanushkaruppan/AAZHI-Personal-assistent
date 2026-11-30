import { NextRequest, NextResponse } from 'next/server';
import {
  executeComposioAction,
  listConnectedAccounts,
  createConnectionLink,
  POPULAR_INTEGRATIONS,
  toolkitSlug,
} from '@/lib/composio';
import { getAuthUser } from '@/lib/auth';
import { allow } from '@/lib/rateLimit';

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const accounts = await listConnectedAccounts();
  const connected = new Set(accounts.map((a: any) => toolkitSlug(a.toolkit?.slug || a.appName || '')));
  const integrations = POPULAR_INTEGRATIONS.map((app) => ({
    ...app,
    status: connected.has(app.app_id) ? 'connected' : 'disconnected',
    connected_account: accounts.find((a: any) => toolkitSlug(a.toolkit?.slug || '') === app.app_id)?.status || null,
  }));

  return NextResponse.json({
    totalSupported: 150,
    provider: 'composio-v3',
    accounts,
    popular: integrations,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { action, appName, actionName, parameters, authConfigId } = await req.json();
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!allow(`tools:${user.id}:${action}`, 30)) {
      return NextResponse.json({ error: 'Too many tool calls — slow down a moment' }, { status: 429 });
    }

    if (action === 'execute') {
      const result = await executeComposioAction({ appName, actionName, parameters: parameters || {} });
      return NextResponse.json(result);
    }

    if (action === 'connect') {
      const result = await createConnectionLink(appName || 'gmail', user.id, authConfigId);
      return NextResponse.json(result);
    }

    if (action === 'disconnect' || action === 'accounts') {
      const accounts = await listConnectedAccounts(appName);
      return NextResponse.json({ accounts });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
