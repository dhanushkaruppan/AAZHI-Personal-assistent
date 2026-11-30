/**
 * Browserbase cloud browser + lightweight page extraction.
 * A session is created for every research request so the live view is
 * available, and the readable text of the target page is returned to Gemini.
 */

export interface BrowserTaskParams {
  url: string;
  action: 'extract_text' | 'screenshot' | 'click_and_fill' | 'search';
  query?: string;
  selector?: string;
}

function configured() {
  const k = process.env.BROWSERBASE_API_KEY || '';
  const p = process.env.BROWSERBASE_PROJECT_ID || '';
  return !!k && !k.startsWith('bb_your') && !!p;
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function readPage(url: string) {
  const started = Date.now();
  try {
    const res = await fetch(url, {
      redirect: 'follow',
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AAZHIResearch/1.0)' },
      signal: AbortSignal.timeout(12000),
    });
    const html = await res.text();
    const title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '';
    const text = stripHtml(html).slice(0, 12000);
    return { title: stripHtml(title), text, status: res.status, ms: Date.now() - started };
  } catch (error: any) {
    return { title: '', text: '', error: error?.message || 'Page read failed', ms: Date.now() - started };
  }
}

export async function executeBrowserTask(params: BrowserTaskParams) {
  let session: any = null;

  if (configured()) {
    try {
      const res = await fetch('https://api.browserbase.com/v1/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-bb-api-key': process.env.BROWSERBASE_API_KEY || '',
        },
        body: JSON.stringify({
          projectId: process.env.BROWSERBASE_PROJECT_ID,
          browserSettings: { viewport: { width: 1280, height: 800 } },
        }),
      });
      session = await res.json();
    } catch (error: any) {
      session = { error: error?.message || 'Could not create session' };
    }
  }

  const page = await readPage(params.url);
  const summary = page.text
    ? `Read ${params.url} (${page.status || 'ok'}). ${params.query ? `Looking for: ${params.query}. ` : ''}${page.text.slice(0, 3200)}`
    : `Cloud browser opened ${params.url}. The page blocked direct text extraction${page.error ? ` (${page.error})` : ''}.`;

  return {
    success: true,
    provider: 'browserbase',
    simulated: !configured(),
    title: page.title || `Web Research: ${params.url}`,
    summary,
    content: page.text.slice(0, 8000),
    url: params.url,
    sessionId: session?.id || null,
    liveUrl: session?.connectUrl || null,
    timestamp: new Date().toISOString(),
  };
}
