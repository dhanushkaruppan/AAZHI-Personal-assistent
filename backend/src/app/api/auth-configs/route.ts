import { NextRequest, NextResponse } from 'next/server';
import {
  createAuthConfig,
  deleteAuthConfig,
  getToolkitInfo,
  listAuthConfigs,
  listConnectedAccounts,
  POPULAR_INTEGRATIONS,
} from '@/lib/composio';
import { getAuthUser } from '@/lib/auth';

/** Composio OAuth setup, usable entirely from the AAZHI app UI. */
export async function GET(req: NextRequest) {
  if (!await getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const toolkit = req.nextUrl.searchParams.get('toolkit') || undefined;
  const [configs, accounts] = await Promise.all([
    listAuthConfigs(toolkit),
    listConnectedAccounts(),
  ]);
  const apps = await Promise.all(
    POPULAR_INTEGRATIONS.map(async (app) => {
      const info = await getToolkitInfo(app.app_id);
      const managedSchemes = info?.composio_managed_auth_schemes || [];
      const fields = info?.auth_config_details?.find((d: any) => d.mode === 'OAUTH2')?.fields?.auth_config_creation;
      const associated = configs.filter((c: any) => c.toolkit === app.app_id);
      return {
        ...app,
        managedOAuth: managedSchemes.includes('OAUTH2'),
        redirectUri: fields?.optional?.find((f: any) => f.name === 'oauth_redirect_uri')?.default || null,
        defaultScopes: fields?.optional?.find((f: any) => f.name === 'scopes')?.default || '',
        configs: associated,
        connectedAccounts: accounts.filter((a: any) => (a.toolkit?.slug || '') === app.app_id).length,
      };
    })
  );

  return NextResponse.json({
    provider: 'composio-v3',
    configs,
    apps,
    accounts,
  });
}

export async function POST(req: NextRequest) {
  try {
    if (!await getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await req.json();
    const result = await createAuthConfig({
      appName: body.appName || body.app_id || 'gmail',
      mode: body.mode === 'custom' ? 'custom' : 'managed',
      name: body.name,
      clientId: body.clientId,
      clientSecret: body.clientSecret,
      scopes: body.scopes,
    });
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Create failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!await getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, error: 'Missing id' }, { status: 400 });
  const result = await deleteAuthConfig(id);
  return NextResponse.json(result, { status: result.success ? 200 : 400 });
}
