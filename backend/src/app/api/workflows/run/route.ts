import { NextRequest, NextResponse } from 'next/server';
import { executeComposioAction, POPULAR_INTEGRATIONS } from '@/lib/composio';
import { executeBrowserTask } from '@/lib/browserbase';
import { getAuthUser } from '@/lib/auth';
import { allow } from '@/lib/rateLimit';

/** Runs a saved workflow step by step through the real tool clients. */
export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
    if (!allow(`workflow:${user.id}`, 10)) {
      return NextResponse.json({ ok: false, error: 'Too many workflow runs' }, { status: 429 });
    }
    const { workflow } = await req.json();
    // Canvas order is top-to-bottom; keep it even if the saved array is shuffled.
    const actions = [...(workflow?.actions || [])].sort(
      (a: any, b: any) => (a.y ?? 0) - (b.y ?? 0) || (a.x ?? 0) - (b.x ?? 0)
    );
    const results: any[] = [];

    for (const action of actions) {
      const tool = String(action.action_name || '').toUpperCase();
      const app = String(action.app_id || '').toLowerCase();

      if (tool.includes('CLOUD_BROWSER') || app === 'browserbase') {
        const url = action.parameters?.url || 'https://news.ycombinator.com';
        results.push({
          action: tool || app,
          app: 'browserbase',
          result: await executeBrowserTask({ url, action: 'extract_text', query: workflow.description }),
        });
        continue;
      }

      if (app === 'system' || tool === 'VOICE_SYNTHESIS') {
        results.push({ action: tool || 'SYSTEM', app: 'system', result: { success: true, note: 'Handled by the client voice engine' } });
        continue;
      }

      const known = POPULAR_INTEGRATIONS.find((i) => i.app_id === app);
      results.push({
        action: tool,
        app,
        result: await executeComposioAction({
          appName: known?.name || app,
          actionName: tool,
          parameters: action.parameters || {},
        }),
      });
    }

    const succeeded = results.filter((r) => r.result?.success !== false).length;
    return NextResponse.json({
      ok: true,
      workflow: workflow?.name || 'Workflow',
      succeeded,
      total: results.length,
      results,
    });
  } catch (error: any) {
    return NextResponse.json({ ok: false, error: error.message || 'Run failed' }, { status: 500 });
  }
}
