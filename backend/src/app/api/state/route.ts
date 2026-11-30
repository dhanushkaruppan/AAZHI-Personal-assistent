import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getAuthUser } from '@/lib/auth';

/**
 * Persistence bridge for the standalone AAZHI app.
 * Sections: conversations, workflows, files, connections, profile
 *
 * GET  /api/state?section=workflows
 * POST /api/state  { section, data }   // data = array (replace) or object (patch)
 */
const SECTIONS = ['conversations', 'workflows', 'files', 'connections', 'profile'];

function sizeToBytes(s: string) {
  const m = String(s || '').match(/([\d.,]+)\s*(MB|KB|GB|B)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1].replace(/,/g, '')) || 0;
  const unit = (m[2] || 'B').toUpperCase();
  return Math.round(n * (unit === 'GB' ? 1e9 : unit === 'MB' ? 1e6 : unit === 'KB' ? 1e3 : 1));
}

function bytesToSize(n: number) {
  if (!n) return '0 KB';
  if (n >= 1e9) return (n / 1e9).toFixed(1) + ' GB';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + ' MB';
  if (n >= 1e3) return Math.round(n / 1e3) + ' KB';
  return n + ' B';
}

function fromRow(section: string, row: any) {
  switch (section) {
    case 'conversations':
      return { t: row.title, w: row.created_at || row.updated_at || 'saved', q: row.summary || row.title || '' };
    case 'workflows':
      return {
        name: row.name,
        description: row.description || '',
        trigger_type: row.trigger_type || 'voice_command',
        trigger_phrase: row.trigger_config?.trigger_phrase || '',
        actions: row.actions || [],
        status: row.status || 'active',
        execution_count: row.execution_count || 0,
        last_run: row.last_run || null,
      };
    case 'files':
      try {
        return JSON.parse(row.extracted_summary || '{}');
      } catch {
        return { n: row.name, t: row.mime_type, size: bytesToSize(row.size), when: '', tag: row.status };
      }
    case 'connections':
      try {
        return JSON.parse(row.auth_metadata || '{}');
      } catch {
        return { app_id: row.app_id, app_name: row.app_name, status: row.status };
      }
    case 'profile':
      try {
        return JSON.parse(row.system_instructions || '{}');
      } catch {
        return {};
      }
    default:
      return row;
  }
}

function toRow(section: string, item: any, userId: string) {
  switch (section) {
    case 'conversations':
      return {
        user_id: userId,
        title: String(item.t || item.title || 'New interaction').slice(0, 200),
        summary: String(item.q || item.summary || item.t || ''),
        mode: item.mode || 'voice',
        updated_at: new Date().toISOString(),
      };
    case 'workflows':
      return {
        user_id: userId,
        name: String(item.name || 'Untitled workflow'),
        description: item.description || '',
        trigger_type: item.trigger_type || 'voice_command',
        trigger_config: { trigger_phrase: item.trigger_phrase || '' },
        actions: item.actions || [],
        status: item.status || 'active',
        execution_count: item.execution_count || 0,
        last_run: item.last_run || null,
        updated_at: new Date().toISOString(),
      };
    case 'files':
      return {
        user_id: userId,
        name: item.n || item.name || 'untitled',
        size: item.size_bytes || sizeToBytes(item.size),
        mime_type: item.t || item.mime_type || 'application/octet-stream',
        extracted_summary: JSON.stringify(item),
        status: item.tag === 'Processing' ? 'processing' : item.status || 'ready',
      };
    case 'connections':
      return {
        user_id: userId,
        app_id: item.app_id || item.k || 'unknown',
        app_name: item.app_name || item.name || item.app_id || 'Unknown',
        category: item.category || 'Productivity',
        status: item.status || 'connected',
        connected_account: item.connected_account || null,
        auth_metadata: JSON.stringify(item),
        updated_at: new Date().toISOString(),
      };
    case 'profile':
      return {
        id: userId,
        full_name: item.name || item.full_name || String(item.email || 'AAZHI User').split('@')[0],
        assistant_name: /^jarvis$/i.test(String(item.assistantName || '')) ? 'AAZHI' : (item.assistantName || 'AAZHI'),
        assistant_voice: item.voice || 'echo',
        assistant_model: item.model || 'gemini-3.6-flash',
        system_instructions: JSON.stringify(item),
        updated_at: new Date().toISOString(),
      };
    default:
      return null;
  }
}

export async function GET(req: NextRequest) {
  const section = req.nextUrl.searchParams.get('section') || 'all';
  const sections = section === 'all' ? SECTIONS : [section];
  if (sections.some((s) => !SECTIONS.includes(s))) {
    return NextResponse.json({ error: 'Unknown section' }, { status: 400 });
  }

  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = user.id;

  const db = getServiceSupabase();
  const data: Record<string, any> = {};
  const tableFor = (s: string) => (s === 'profile' ? 'profiles' : s);
  await Promise.all(
    sections.map(async (s) => {
      let query = db.from(tableFor(s)).select('*');
      query = s === 'profile' ? query.eq('id', userId) : query.eq('user_id', userId);
      const { data: rows, error } = await query.order('created_at', { ascending: false });
      if (error) {
        console.warn('[aazhi] state read failed', s, error.message);
        data[s] = null;
      } else {
        data[s] = (rows || []).map((r) => fromRow(s, r));
      }
    })
  );

  return NextResponse.json({ persisted: true, userId, data });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const section = body.section;
    if (!SECTIONS.includes(section)) {
      return NextResponse.json({ error: 'Unknown section' }, { status: 400 });
    }
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = user.id;

    const db = getServiceSupabase();
    const incoming = Array.isArray(body.data) ? body.data : [body.data];

    if (section === 'profile') {
      const { error } = await db.from('profiles').upsert(toRow('profile', incoming[0], userId) as any, { onConflict: 'id' });
      if (error) throw error;
    } else {
      // Replace the user's snapshot for this section with the clone's state.
      const { error: delError } = await db.from(section).delete().eq('user_id', userId);
      if (delError) throw delError;
      const rows = incoming.map((item: any) => toRow(section, item, userId)).filter(Boolean);
      if (rows.length) {
        const { error } = await db.from(section).insert(rows);
        if (error) throw error;
      }
    }

    return NextResponse.json({ persisted: true, ok: true, count: incoming.length });
  } catch (error: any) {
    console.error('[aazhi] state write failed:', error?.message || error);
    return NextResponse.json({ error: error.message || 'Write failed' }, { status: 500 });
  }
}
