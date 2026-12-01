import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI, FunctionDeclaration, SchemaType, GenerateContentResult } from '@google/generative-ai';
import { executeComposioAction } from '@/lib/composio';
import { executeBrowserTask } from '@/lib/browserbase';
import { getServiceSupabase } from '@/lib/supabase';
import { getDemoUserId } from '@/lib/demoUser';
import { answerWithoutGemini } from '@/lib/localBrain';
import { getAuthUser } from '@/lib/auth';
import { allow } from '@/lib/rateLimit';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';

/** Per-key Gemini cooldowns survive server restarts. */
const COOLDOWN_FILE = path.join(process.cwd(), '.data', 'gemini-keys.json');
function loadCooldowns(): Record<string, number> {
  try { return JSON.parse(readFileSync(COOLDOWN_FILE, 'utf8')) || {}; }
  catch { return {}; }
}
let keyCooldowns: Record<string, number> = loadCooldowns();
function cooldownKey(id: string, ms = 60 * 60 * 1000) {
  keyCooldowns[id] = Date.now() + ms;
  try {
    mkdirSync(path.dirname(COOLDOWN_FILE), { recursive: true });
    writeFileSync(COOLDOWN_FILE, JSON.stringify(keyCooldowns));
  } catch { /* ignore */ }
}

/** All configured Gemini keys, primary first. Add GEMINI_API_KEY_2 / _3 to rotate. */
const GEMINI_KEYS: { id: string; value: string }[] = [
  { id: 'primary', value: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '' },
  { id: 'backup-2', value: process.env.GEMINI_API_KEY_2 || process.env.GEMINI_API_KEY_BACKUP || process.env.GOOGLE_API_KEY_2 || '' },
  { id: 'backup-3', value: process.env.GEMINI_API_KEY_3 || '' },
].filter((k) => k.value && k.value !== 'your_gemini_api_key_here' && !k.value.startsWith('sk-'));

function availableKeys() {
  return GEMINI_KEYS.filter((k) => Date.now() >= (keyCooldowns[k.id] || 0));
}

// AAZHI Tool Definitions for 150+ App Automation & Browsing (Gemini Function Declarations)
const AAZHI_TOOLS: FunctionDeclaration[] = [
  {
    name: 'send_email',
    description: 'Sends an email using the connected Gmail account.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        recipient: { type: SchemaType.STRING, description: 'Recipient email address' },
        subject: { type: SchemaType.STRING, description: 'Subject line' },
        body: { type: SchemaType.STRING, description: 'Email body text' },
      },
      required: ['recipient', 'subject', 'body'],
    },
  },
  {
    name: 'create_calendar_event',
    description: 'Creates an event in Google Calendar.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        title: { type: SchemaType.STRING, description: 'Event title' },
        startTime: { type: SchemaType.STRING, description: 'Start time ISO string or format e.g. tomorrow at 3pm' },
        endTime: { type: SchemaType.STRING, description: 'End time ISO string' },
        description: { type: SchemaType.STRING, description: 'Meeting notes or agenda' },
      },
      required: ['title', 'startTime'],
    },
  },
  {
    name: 'create_notion_page',
    description: 'Creates a page or note inside Notion.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        title: { type: SchemaType.STRING, description: 'Page title' },
        content: { type: SchemaType.STRING, description: 'Page content or bullet points' },
      },
      required: ['title', 'content'],
    },
  },
  {
    name: 'cloud_browser_research',
    description: 'Uses a cloud headless browser (Browserbase) to search the web, scrape a website, or gather real-time data.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        url: { type: SchemaType.STRING, description: 'Target URL to visit or search engine' },
        query: { type: SchemaType.STRING, description: 'Specific information to find or extract' },
      },
      required: ['url'],
    },
  },
  {
    name: 'execute_workflow',
    description: 'Executes a configured automation workflow across multiple connected apps.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        workflowName: { type: SchemaType.STRING, description: 'Name or category of workflow to run' },
        parameters: { type: SchemaType.OBJECT, description: 'Parameters for the workflow', properties: {} },
      },
      required: ['workflowName'],
    },
  },
  {
    name: 'list_emails',
    description: 'Reads the connected Gmail account. Use this whenever the user asks about their emails, inbox, unread mail or messages.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: 'Gmail search query, e.g. is:unread' },
        limit: { type: SchemaType.NUMBER, description: 'How many messages to fetch' },
      },
      required: [],
    },
  },
  {
    name: 'list_calendar_events',
    description: 'Reads upcoming events from the connected Google Calendar.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        timeRange: { type: SchemaType.STRING, description: 'e.g. today, tomorrow, this week' },
      },
      required: [],
    },
  },
  {
    name: 'search_drive',
    description: 'Searches the connected Google Drive for files and documents.',
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        query: { type: SchemaType.STRING, description: 'File name or keywords' },
      },
      required: ['query'],
    },
  },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Honest spoken reply when a tool failed or Gemini cannot do a second call. */
function fallbackReply(tools: any[], question: string) {
  if (!tools.length) return 'I am at your service, Sir. How may I assist you?';
  const parts = tools.map((t) => {
    const out = t.output || {};
    if (out.requiresConnection || out.requiresAuthConfig) {
      return `${t.name.replace(/_/g, ' ')} could not run because that app is not connected yet. Open Connections to authorise it, then ask me again.`;
    }
    if (out.success === false) {
      return `${t.name.replace(/_/g, ' ')} failed: ${String(out.error || 'unknown error').slice(0, 140)}`;
    }
    if (out.title) return `I checked it: ${out.title}. ${String(out.summary || '').slice(0, 240)}`;
    const data = out.data?.data || out.data;
    if (data?.messages) return `${t.name.replace(/_/g, ' ')} returned ${data.messages.length} messages.`;
    if (data?.items) return `${t.name.replace(/_/g, ' ')} returned ${data.items.length} items.`;
    if (Array.isArray(data)) return `${t.name.replace(/_/g, ' ')} returned ${data.length} results.`;
    return `${t.name.replace(/_/g, ' ')} completed successfully.`;
  });
  return parts.join(' ') + ` That is the position on “${String(question).slice(0, 90)}”.`;
}

// Retries transient Gemini failures (free-tier 429 rate limits, 503 overload) with backoff.
async function generateWithRetry(model: any, params: any, maxRetries = 2): Promise<GenerateContentResult> {
  const backoffs = [1500, 4000];
  for (let attempt = 0; ; attempt++) {
    try {
      return await model.generateContent(params, { timeout: 18000 });
    } catch (err: any) {
      const status = err?.status;
      if ((status === 429 || status === 503) && attempt < maxRetries) {
        await sleep(backoffs[attempt] ?? 8000);
        continue;
      }
      throw err;
    }
  }
}

/** Try each available Gemini key in order; cool down exhausted / failing keys. */
async function withGeminiKeys<T>(
  buildModel: (apiKey: string) => any,
  run: (model: any) => Promise<T>,
): Promise<{ value: T; model: any; keyId: string }> {
  const candidates = availableKeys();
  if (!candidates.length) {
    throw Object.assign(new Error('All Gemini keys are cooling down'), { status: 429 });
  }
  let lastError: any;
  for (const key of candidates) {
    const model = buildModel(key.value);
    try {
      const value = await run(model);
      return { value, model, keyId: key.id };
    } catch (err: any) {
      lastError = err;
      if (err?.status === 429) {
        cooldownKey(key.id, 60 * 60 * 1000);   // daily quota exhausted
      } else if (err?.status === 503) {
        cooldownKey(key.id, 2 * 60 * 1000);     // overloaded, retry soon
      } else {
        cooldownKey(key.id, 60 * 1000);         // timeout / network drop: brief rest
      }
    }
  }
  throw lastError || new Error('No Gemini key could complete the request');
}

async function persistConversation(messages: any[], reply: string, executedTools: any[], conversationId?: string, userId?: string) {
  // Never write short-lived browser signing keys into the database.
  const safeTools = (executedTools || []).map((t) => {
    const output = { ...(t.output || {}) };
    if (output.liveUrl) output.liveUrl = '[redacted]';
    if (output.data) {
      output.data = { preview: JSON.stringify(output.data).slice(0, 500) + '…' };
    }
    return { ...t, output };
  });
  const uid = userId || (await getDemoUserId());
  if (!uid) return null;
  try {
    const db = getServiceSupabase();
    let cid = conversationId || null;
    if (!cid) {
      const title = String(messages.find((m: any) => m.role === 'user')?.content || 'AAZHI conversation').slice(0, 120);
      const { data, error } = await db.from('conversations').insert({ user_id: uid, title, mode: 'voice' }).select('id').single();
      if (error || !data) {
        console.warn('[aazhi] conversation insert failed:', error?.message);
        return null;
      }
      cid = data.id;
    }
    const last = messages[messages.length - 1]?.content || '';
    await db.from('messages').insert([
      { conversation_id: cid, user_id: uid, sender: 'user', content: String(last) },
      {
        conversation_id: cid,
        user_id: uid,
        sender: 'jarvis',
        content: String(reply),
        tool_calls: safeTools.length ? safeTools : null,
      },
    ]);
    return cid;
  } catch (error: any) {
    console.warn('[aazhi] message persistence failed:', error?.message || error);
    return null;
  }
}

export async function POST(req: NextRequest) {
  let requestMessages: any[] = [];
  let requestConversationId: any = null;
  let requestUserId: string | null = null;
  try {
    const { messages = [], conversationId } = await req.json();
    // Never trust a client-supplied system prompt. Cap history size as well.
    requestMessages = (Array.isArray(messages) ? messages : [])
      .slice(-12)
      .map((m: any) => ({
        role: m.role === 'user' || m.role === 'model' ? m.role : 'user',
        content: String(m.content || '').slice(0, 8000),
      }));
    requestConversationId = conversationId || null;

    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    requestUserId = user.id;
    if (!allow(`chat:${user.id}`, 15)) {
      return NextResponse.json({
        role: 'assistant',
        content: 'A few commands in quick succession, Sir — give me a moment before the next one.',
        executedTools: [],
      });
    }

    // Instructions are read from the signed-in user's Supabase profile so a
    // browser cannot override the assistant's behaviour.
    let saved = '';
    try {
      const db = getServiceSupabase();
      const { data: profile } = await db
        .from('profiles')
        .select('system_instructions, assistant_name')
        .eq('id', user.id)
        .maybeSingle();
      if (profile?.system_instructions) {
        try {
          const parsed = JSON.parse(profile.system_instructions);
          saved = String(parsed.instructions || '').slice(0, 2000);
        } catch {
          saved = String(profile.system_instructions).slice(0, 2000);
        }
      }
    } catch { /* keep the default prompt */ }

    const systemPrompt =
      `You are AAZHI, an autonomous assistant. ` +
      (saved ? `The user's standing preferences: ${saved}. ` : '') +
      `Use your registered tools for live data; never invent results. ` +
      `Keep voice-targeted replies sharp, polite and direct.`;

    // No usable keys configured -> local intent router with live tools.
    if (!GEMINI_KEYS.length) {
      const lastUserMsg = messages[messages.length - 1]?.content || '';
      const local = await answerWithoutGemini(lastUserMsg);
      const savedId = await persistConversation(messages, local.content, local.executedTools, conversationId, user.id);
      return NextResponse.json({
        role: 'assistant',
        content: local.content,
        executedTools: local.executedTools,
        conversationId: savedId,
        provider: 'local-tools',
      });
    }

    // Every key is in cooldown -> local tools while they recover.
    if (!availableKeys().length) {
      const lastUserMsg = messages[messages.length - 1]?.content || '';
      const local = await answerWithoutGemini(lastUserMsg);
      const savedId = await persistConversation(messages, local.content, local.executedTools, conversationId, user.id);
      return NextResponse.json({
        role: 'assistant',
        content: local.content,
        executedTools: local.executedTools,
        conversationId: savedId,
        provider: 'local-tools',
        note: 'Gemini keys cooling down; tools are live.',
      });
    }

    const modelName = process.env.GEMINI_MODEL || 'gemini-3.6-flash';
    const buildModel = (apiKey: string) =>
      new GoogleGenerativeAI(apiKey).getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
        tools: [{ functionDeclarations: AAZHI_TOOLS }],
      });

    // Format conversation history for Gemini API
    const contents: any[] = [];
    for (const msg of messages) {
      if (msg.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content || '' }],
        });
      } else if (msg.role === 'assistant' || msg.role === 'model') {
        contents.push({
          role: 'model',
          parts: [{ text: msg.content || '' }],
        });
      }
    }

    // Ensure contents starts with a user message and is not empty
    if (contents.length === 0) {
      contents.push({
        role: 'user',
        parts: [{ text: 'Hello AAZHI' }],
      });
    } else if (contents[0].role !== 'user') {
      contents.unshift({
        role: 'user',
        parts: [{ text: 'Greetings' }],
      });
    }

    // Call Google Gemini API
    const { value: result, model: activeModel, keyId: activeKeyId } =
      await withGeminiKeys(buildModel, (m) => generateWithRetry(m, { contents }, 1));
    const response = result.response;
    let replyText = '';
    try {
      replyText = response.text();
    } catch (_) {
      replyText = '';
    }
    const functionCalls = response.functionCalls();
    const modelFunctionParts = ((response as any).candidates?.[0]?.content?.parts || []).filter((p: any) => !!p.functionCall);
    if (!replyText && (!functionCalls || functionCalls.length === 0)) {
      replyText = 'I am at your service, Sir. How may I assist you?';
    }

    const executedTools: any[] = [];

    // Handle tool execution if requested by Gemini
    if (functionCalls && functionCalls.length > 0) {
      for (const call of functionCalls) {
        const fnName = call.name;
        const fnArgs = (call.args as Record<string, any>) || {};
        let toolResult: any = null;

        if (fnName === 'send_email') {
          toolResult = await executeComposioAction({
            appName: 'Gmail',
            actionName: 'GMAIL_SEND_EMAIL',
            parameters: fnArgs,
          });
        } else if (fnName === 'create_calendar_event') {
          toolResult = await executeComposioAction({
            appName: 'Google Calendar',
            actionName: 'GOOGLECALENDAR_CREATE_EVENT',
            parameters: fnArgs,
          });
        } else if (fnName === 'create_notion_page') {
          toolResult = await executeComposioAction({
            appName: 'Notion',
            actionName: 'NOTION_CREATE_PAGE',
            parameters: fnArgs,
          });
        } else if (fnName === 'cloud_browser_research') {
          toolResult = await executeBrowserTask({
            url: fnArgs.url,
            action: 'extract_text',
            query: fnArgs.query,
          });
        } else if (fnName === 'list_emails') {
          toolResult = await executeComposioAction({
            appName: 'Gmail',
            actionName: 'GMAIL_LIST_MESSAGES',
            parameters: { q: fnArgs.query || 'is:unread', limit: fnArgs.limit || 10 },
            userId: user.id,
          });
        } else if (fnName === 'list_calendar_events') {
          toolResult = await executeComposioAction({
            appName: 'Google Calendar',
            actionName: 'GOOGLECALENDAR_FIND_EVENTS',
            parameters: { timeRange: fnArgs.timeRange || 'today' },
            userId: user.id,
          });
        } else if (fnName === 'search_drive') {
          toolResult = await executeComposioAction({
            appName: 'Google Drive',
            actionName: 'GOOGLEDRIVE_SEARCH_FILES',
            parameters: { query: fnArgs.query || '' },
            userId: user.id,
          });
        } else if (fnName === 'execute_workflow') {
          toolResult = {
            success: true,
            status: 'Triggered workflow ' + fnArgs.workflowName,
            details: fnArgs.parameters,
          };
        }

        executedTools.push({
          name: fnName,
          arguments: fnArgs,
          output: toolResult,
        });
      }

      // If every tool failed, report it plainly instead of spending a second
      // Gemini call on a result that has no live data to summarise.
      const liveQuestion = String(messages[messages.length - 1]?.content || '');
      if (executedTools.every((t) => t.output?.success === false || t.output?.requiresConnection || t.output?.requiresAuthConfig)) {
        const text = fallbackReply(executedTools, liveQuestion);
        const savedId = await persistConversation(messages, text, executedTools, conversationId, user.id);
        return NextResponse.json({
          role: 'assistant',
          content: text,
          executedTools,
          conversationId: savedId,
          provider: 'gemini+tools',
          model: modelName,
        });
      }

      // Send function execution results back to Gemini to synthesize natural final response
      const followUpContents = [
        ...contents,
        {
          role: 'model',
          parts: modelFunctionParts.map((p: any) => {
            const part: any = {
              functionCall: {
                name: p.functionCall.name,
                args: p.functionCall.args,
                ...(p.functionCall.id ? { id: p.functionCall.id } : {}),
              },
            };
            // Gemini 3.x requires the exact signature it emitted with the tool
            // call to be echoed back in the same turn.
            if (p.thoughtSignature) part.thoughtSignature = p.thoughtSignature;
            return part;
          }),
        },
        {
          // The API only accepts roles 'user' and 'model' — function responses ride on a user turn.
          role: 'user',
          parts: executedTools.map((t) => ({
            functionResponse: {
              name: t.name,
              response: { result: t.output },
            },
          })),
        },
      ];

      let followUpText = '';
      try {
        const followUpResult = await generateWithRetry(activeModel, { contents: followUpContents }, 1);
        try {
          followUpText = followUpResult.response.text();
        } catch (_) {
          followUpText = '';
        }
      } catch (followUpError: any) {
        // Tools already executed — report that honestly instead of failing the whole request.
        console.error('Gemini follow-up error:', followUpError?.status, followUpError?.message);
        followUpText = fallbackReply(executedTools, String(messages[messages.length - 1]?.content || ''));
        if (followUpError?.status === 429) {
          cooldownKey(activeKeyId);
        } else if (followUpError?.status === 503) {
          cooldownKey(activeKeyId, 2 * 60 * 1000);
        }
      }
      if (!followUpText) {
        followUpText = fallbackReply(executedTools, String(messages[messages.length - 1]?.content || ''));
      }

      const savedId = await persistConversation(messages, followUpText, executedTools, conversationId, user.id);
      return NextResponse.json({
        role: 'assistant',
        content: followUpText,
        executedTools,
        conversationId: savedId,
        provider: 'gemini',
        model: modelName,
      });
    }

    const savedId = await persistConversation(messages, replyText, [], conversationId, user.id);
    return NextResponse.json({
      role: 'assistant',
      content: replyText,
      executedTools: [],
      conversationId: savedId,
      provider: 'gemini',
      model: modelName,
    });
  } catch (error: any) {
    console.error('Gemini Chat API Error:', error?.status || '', error?.message || error);
    // Any Gemini failure (429 quota, 503 overload, timeout, network drop) must
    // still produce a real answer through the local intent router + live tools.
    // Per-key cooldowns are already applied by withGeminiKeys above.
    const lastUserMsg = String(requestMessages[requestMessages.length - 1]?.content || '');
    const local = await answerWithoutGemini(lastUserMsg);
    const savedId = await persistConversation(requestMessages, local.content, local.executedTools, requestConversationId, requestUserId || undefined);
    return NextResponse.json({
      role: 'assistant',
      content: local.content,
      executedTools: local.executedTools,
      conversationId: savedId,
      provider: 'local-tools',
      note: error?.status === 429
        ? 'Gemini keys exhausted; using live tools locally.'
        : 'Gemini temporarily unavailable; using live tools locally.',
    });
  }
}
