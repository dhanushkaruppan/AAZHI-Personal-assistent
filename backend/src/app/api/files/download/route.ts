import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getAuthUser } from '@/lib/auth';

/** Downloads the text AAZHI captured from a small uploaded file. */
export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const name = req.nextUrl.searchParams.get('name');
  if (!name) return NextResponse.json({ error: 'Missing name' }, { status: 400 });

  const db = getServiceSupabase();
  const { data, error } = await db
    .from('files')
    .select('extracted_summary,name')
    .eq('user_id', user.id)
    .eq('name', name)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return NextResponse.json({ error: 'File not found' }, { status: 404 });

  let text = '';
  try {
    const parsed = JSON.parse(data.extracted_summary || '{}');
    text = parsed.snippet || parsed.content || '';
  } catch { /* ignore */ }

  if (!text) {
    return NextResponse.json({
      error: 'Only small text files are stored in readable form. Binary files stay in the connected Drive/account.',
    }, { status: 404 });
  }

  return new NextResponse(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${encodeURIComponent(data.name)}.txt"`,
    },
  });
}
