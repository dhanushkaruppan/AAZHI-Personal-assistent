/**
 * Deterministic intent router used when Gemini is unavailable or out of quota.
 * It still executes real Composio / Browserbase tools, so the assistant keeps
 * working against the user's live accounts instead of falling back to fiction.
 */
import { executeComposioAction } from './composio';
import { executeBrowserTask } from './browserbase';

export async function answerWithoutGemini(text: string) {
  const t = String(text || '').toLowerCase();
  const tools: any[] = [];

  if (/email|gmail|inbox|unread|mail|message/.test(t)) {
    const output = await executeComposioAction({
      appName: 'Gmail',
      actionName: 'GMAIL_FETCH_EMAILS',
      parameters: { query: 'is:unread', limit: 5 },
    });
    tools.push({ name: 'list_emails', arguments: { query: 'is:unread' }, output });
    if (!output.success) {
      return { content: `I couldn't reach Gmail just now: ${output.error || 'unknown error'}.`, executedTools: tools };
    }
    const messages = output.data?.data?.messages || [];
    if (!messages.length) {
      return { content: 'Your unread inbox is clear, Sir. Nothing needs your attention.', executedTools: tools };
    }
    const lines = messages.slice(0, 3).map((m: any, i: number) => `${i + 1}. ${m.subject || 'No subject'} from ${m.sender || 'an unknown sender'}`);
    return {
      content: `You have ${messages.length} unread emails. ${lines.join(' ')} Want me to open or draft a reply to any of them?`,
      executedTools: tools,
    };
  }

  if (/calendar|meeting|schedule|event|appointment|agenda|today|tomorrow/.test(t)) {
    const output = await executeComposioAction({
      appName: 'Google Calendar',
      actionName: 'GOOGLECALENDAR_EVENTS_LIST',
      parameters: { limit: 5 },
    });
    tools.push({ name: 'list_calendar_events', arguments: { limit: 5 }, output });
    if (!output.success) {
      return { content: `I couldn't read your calendar: ${output.error || 'unknown error'}.`, executedTools: tools };
    }
    const events = output.data?.data?.items || [];
    if (!events.length) {
      return { content: 'Your calendar is clear — nothing scheduled in the near term, Sir.', executedTools: tools };
    }
    const lines = events.slice(0, 3).map((e: any) => {
      const when = e.start?.dateTime || e.start?.date || 'a time not specified';
      return `${e.summary || 'Untitled event'} at ${String(when).slice(0, 16).replace('T', ' ')}`;
    });
    return { content: `Here's what's on your calendar: ${lines.join('; ')}.`, executedTools: tools };
  }

  if (/drive|file|document|spreadsheet|sheet|pdf/.test(t)) {
    const query = (t.match(/(?:about|find|search|for)\s+(.+?)[\s?.]*$/) || [])[1] || '';
    const output = await executeComposioAction({
      appName: 'Google Drive',
      actionName: 'GOOGLEDRIVE_FIND_FILE',
      parameters: { query: query.trim() || 'report', limit: 5 },
    });
    tools.push({ name: 'search_drive', arguments: { query }, output });
    if (!output.success) {
      return { content: `I couldn't search Drive: ${output.error || 'unknown error'}.`, executedTools: tools };
    }
    const files = output.data?.data?.files || output.data?.data?.items || [];
    if (!files.length) return { content: 'I found no matching files in Drive, Sir.', executedTools: tools };
    return { content: `I found ${files.length} files in Drive: ${files.slice(0, 3).map((f: any) => f.name).join(', ')}.`, executedTools: tools };
  }

  if (/https?:\/\/|website|webpage|inspect|scrape|browse|research|headlines/.test(t)) {
    const url = (text.match(/https?:\/\/\S+/) || [])[0] || 'https://news.ycombinator.com';
    const output = await executeBrowserTask({ url, action: 'extract_text', query: text });
    tools.push({ name: 'cloud_browser_research', arguments: { url }, output });
    return {
      content: `I opened ${url}. ${output.title ? `Title: ${output.title}. ` : ''}${String(output.summary || '').slice(0, 420)}`,
      executedTools: tools,
    };
  }

  if (/what('| i)s your name|who are you|what do (they|people) call you|your name\?/.test(t)) {
    return { content: "I'm AAZHI, your personal AI assistant. I work across voice, chat and your connected apps - Gmail, Calendar, Drive, the web and more. What would you like me to do?", executedTools: tools };
  }

  if (/^(hi|hey|hello|yo|hadi|good morning|good evening|morning)\b/.test(t)) {
    return { content: 'Good day, Sir. I am operating on local intelligence right now - my Gemini quota is resting - but Gmail, Calendar, Drive and the web are still live. What would you like me to check?', executedTools: tools };
  }
  if (/thank/.test(t)) {
    return { content: 'Anytime, Sir. Shall I check your inbox or calendar while we are here?', executedTools: tools };
  }
  if (/what can you do|capabilit|help/.test(t)) {
    return { content: 'Right now I can read your Gmail, calendar and Drive, research any web page in a live cloud browser, run workflows and manage files — all through your real connections. Ask me for your unread emails or today\'s schedule.', executedTools: tools };
  }

  return {
    content: 'I can still act on your connected apps, Sir — ask me for unread emails, today\'s meetings, a file in Drive, or give me a URL to inspect. Full language generation returns when the Gemini quota resets.',
    executedTools: tools,
  };
}
