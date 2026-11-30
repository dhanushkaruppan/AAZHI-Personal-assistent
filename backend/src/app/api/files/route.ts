import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getAuthUser } from '@/lib/auth';

function toUi(row: any) {
  try {
    const parsed = JSON.parse(row.extracted_summary || '{}');
    if (parsed.n) return parsed;
  } catch { /* fall through */ }
  return {
    n: row.name,
    t: row.mime_type || 'FILE',
    size: row.size ? Math.round(row.size / 1024) + ' KB' : '0 KB',
    when: new Date(row.created_at).toLocaleDateString(),
    tag: row.status === 'processing' ? 'Processing' : 'Indexed',
  };
}

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = user.id;

  const db = getServiceSupabase();
  const { data, error } = await db
    .from('files')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ files: [], persisted: false, error: error.message });
  return NextResponse.json({ files: (data || []).map(toUi), persisted: true });
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = user.id;
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    const MAX_BYTES = 50 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'Files must be 50 MB or smaller' }, { status: 413 });
    }
    const safeName = String(file.name || 'untitled')
      .replace(/[^\w.\- ]+/g, '_')
      .replace(/^\.+/, '')
      .slice(0, 180) || 'untitled';
    if (/\.(exe|bat|cmd|sh|ps1|msi|scr|dll|so)$/i.test(safeName)) {
      return NextResponse.json({ error: 'Executable files are not allowed' }, { status: 415 });
    }

    const record: any = {
      n: safeName,
      t: (file.type || 'application/octet-stream').split('/').pop()?.toUpperCase() || 'FILE',
      size: file.size >= 1e6 ? (file.size / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(file.size / 1e3)) + ' KB',
      when: 'just now',
      tag: 'Indexed',
      size_bytes: file.size,
      mime_type: file.type || 'application/octet-stream',
    };

    // Reading the first bytes lets Gemini answer questions about small text files
    // and lets the UI offer a real download of the captured text.
    let snippet = '';
    if (file.size < 400000 && (file.type.startsWith('text/') || /\.(csv|md|json|txt|js|ts|py)$/i.test(file.name))) {
      snippet = (await file.text()).slice(0, 4000);
    }
    record.snippet = snippet;

    if (userId) {
      const db = getServiceSupabase();
      const { error } = await db.from('files').insert({
        user_id: userId,
        name: safeName,
        size: file.size,
        mime_type: file.type || 'application/octet-stream',
        extracted_summary: JSON.stringify(record),
        status: 'ready',
      });
      if (error) console.warn('[aazhi] file insert failed:', error.message);
    }

    return NextResponse.json({ success: true, persisted: !!userId, file: record });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Upload failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const name = req.nextUrl.searchParams.get('name');
    const user = await getAuthUser(req);
    if (!user || !name) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = user.id;
    const db = getServiceSupabase();
    const { error } = await db.from('files').delete().eq('user_id', userId).eq('name', name);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
