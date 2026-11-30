import { NextRequest, NextResponse } from 'next/server';
import { getServiceSupabase } from '@/lib/supabase';
import { getAuthUser } from '@/lib/auth';

const defaults = [
  {
    name: 'Daily Morning Executive Briefing',
    description: 'Checks Google Calendar for meetings, fetches unread VIP Gmails, summarizes them, and speaks aloud.',
    trigger_type: 'voice_command',
    trigger_phrase: 'AAZHI, morning briefing',
    actions: [
      { id: 'a1', app_id: 'googlecalendar', action_name: 'GOOGLECALENDAR_FIND_EVENTS', description: 'Fetch today events', parameters: {} },
      { id: 'a2', app_id: 'gmail', action_name: 'GMAIL_LIST_MESSAGES', description: 'Retrieve unread urgent emails', parameters: { q: 'is:unread' } },
      { id: 'a3', app_id: 'system', action_name: 'VOICE_SYNTHESIS', description: 'Speak summarized audio brief', parameters: {} },
    ],
    status: 'active',
    execution_count: 14,
  },
  {
    name: 'Meeting Notes to Notion & Slack Sync',
    description: 'Captures voice transcripts from meetings, formats action items into Notion, and notifies Slack.',
    trigger_type: 'voice_command',
    trigger_phrase: 'AAZHI, log meeting notes',
    actions: [
      { id: 'b1', app_id: 'notion', action_name: 'NOTION_CREATE_PAGE', description: 'Write structured notes & tasks', parameters: {} },
      { id: 'b2', app_id: 'slack', action_name: 'SLACK_SEND_MESSAGE', description: 'Notify team with summary link', parameters: {} },
    ],
    status: 'active',
    execution_count: 8,
  },
  {
    name: 'Automated Competitor Web Spy',
    description: 'Dispatches cloud browser to check target announcements and emails a digest.',
    trigger_type: 'scheduled',
    trigger_phrase: 'Every weekday at 09:00',
    actions: [
      { id: 'c1', app_id: 'browserbase', action_name: 'CLOUD_BROWSER_RESEARCH', description: 'Inspect tech news headlines', parameters: {} },
      { id: 'c2', app_id: 'gmail', action_name: 'GMAIL_SEND_EMAIL', description: 'Email digest report to user', parameters: {} },
    ],
    status: 'active',
    execution_count: 5,
  },
];

export async function GET(req: NextRequest) {
  const user = await getAuthUser(req);
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const userId = user.id;

  const db = getServiceSupabase();
  const { data, error } = await db
    .from('workflows')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error || !data?.length) {
    return NextResponse.json({ workflows: defaults, persisted: false, seeded: !error });
  }

  const workflows = data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description || '',
    trigger_type: row.trigger_type,
    trigger_phrase: row.trigger_config?.trigger_phrase || '',
    actions: row.actions || [],
    status: row.status,
    execution_count: row.execution_count || 0,
    last_run: row.last_run,
  }));
  return NextResponse.json({ workflows, persisted: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const workflow = body.workflow || body;
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = user.id;

    const db = getServiceSupabase();
    const row = {
      user_id: userId,
      name: workflow.name || 'Untitled workflow',
      description: workflow.description || '',
      trigger_type: workflow.trigger_type || 'voice_command',
      trigger_config: { trigger_phrase: workflow.trigger_phrase || '' },
      actions: workflow.actions || [],
      status: workflow.status || 'active',
      execution_count: workflow.execution_count || 0,
      ...(workflow.id ? { id: workflow.id } : {}),
    };
    const { data, error } = await db.from('workflows').upsert(row, { onConflict: 'id' }).select().single();
    if (error) throw error;

    return NextResponse.json({ success: true, persisted: true, workflow: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Write failed' }, { status: 500 });
  }
}
