import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'aazhi-backend',
    time: new Date().toISOString(),
    geminiConfigured: !!(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY),
    supabaseConfigured: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    composioConfigured: !!process.env.COMPOSIO_API_KEY,
    browserbaseConfigured: !!process.env.BROWSERBASE_API_KEY,
  });
}
