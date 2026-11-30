/**
 * Supabase identity used by the standalone AAZHI app.
 *
 * The pixel-faithful frontend is a static app with no session of its own, so
 * the backend owns a single demo identity and persists all of its state in
 * Supabase under that user. Row Level Security still applies to real users;
 * the service key is only used on the server.
 */

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const DEMO_EMAIL = process.env.AAZHI_DEMO_EMAIL || '';
const DEMO_PASSWORD = process.env.AAZHI_DEMO_PASSWORD || '';

let cachedId: string | null = null;
let attempted = false;

function headers() {
  return {
    apikey: SERVICE_KEY || '',
    Authorization: `Bearer ${SERVICE_KEY}`,
    'Content-Type': 'application/json',
  };
}

export async function getDemoUserId(): Promise<string | null> {
  if (cachedId) return cachedId;
  if (attempted) return null;
  attempted = true;

  if (!SUPABASE_URL || !SERVICE_KEY || !DEMO_EMAIL || !DEMO_PASSWORD) {
    console.warn('[aazhi] Supabase credentials missing — state stays in browser memory');
    return null;
  }

  try {
    const list = await fetch(`${SUPABASE_URL}/auth/v1/admin/users?per_page=200`, {
      headers: headers(),
      cache: 'no-store',
    });
    if (list.ok) {
      const data = await list.json();
      const found = (data.users || []).find((u: any) => u.email === DEMO_EMAIL);
      if (found?.id) {
        cachedId = found.id;
        return cachedId;
      }
    }

    const created = await fetch(`${SUPABASE_URL}/auth/v1/admin/users`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({
        email: DEMO_EMAIL,
        password: DEMO_PASSWORD,
        email_confirm: true,
        user_metadata: { full_name: 'AAZHI Demo', provider: 'aazhi' },
      }),
    });
    if (created.ok) {
      const data = await created.json();
      cachedId = data.user?.id || null;
      return cachedId;
    }
    const msg = await created.text();
    console.warn('[aazhi] Could not create demo user:', msg.slice(0, 200));
    return null;
  } catch (err: any) {
    console.warn('[aazhi] Supabase unavailable:', err?.message || err);
    return null;
  }
}
