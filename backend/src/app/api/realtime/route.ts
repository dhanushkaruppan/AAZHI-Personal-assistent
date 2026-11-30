import { NextRequest, NextResponse } from 'next/server';

/**
 * Google Gemini Live / Voice Session Endpoint
 * Provides session parameters and credentials for voice interaction with Gemini
 */
export async function POST(req: NextRequest) {
  try {
    const { getAuthUser } = await import('@/lib/auth');
    if (!await getAuthUser(req)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const { voice = 'Puck' } = await req.json().catch(() => ({}));

    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return NextResponse.json({
        simulated: true,
        provider: 'google-gemini',
        message: 'Google Gemini API key not configured in .env.local. Operating in client-side Web Speech engine backed by Gemini Flash.',
        voice,
      });
    }

    return NextResponse.json({
      provider: 'google-gemini',
      model: process.env.GEMINI_MODEL || 'gemini-3.6-flash',
      voice,
      status: 'active',
      websocketEndpoint: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
