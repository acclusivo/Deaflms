import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';
const unavailable = () => NextResponse.json({ error: 'Public reporting unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return unavailable();
  try {
    const db = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }) },
    });
    const { data, error } = await db.rpc('homepage_traction');
    if (error) return unavailable();
    const headers = { 'Cache-Control': 'public, max-age=300, s-maxage=300' };
    if (data === null) return NextResponse.json({ metrics: null }, { headers });
    const count = (value: unknown): value is number => typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
    const optionalCount = (value: unknown) => value === null || (count(value) && value >= 5);
    const day = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
    if (!data || !count(data.verified_accounts) || data.verified_accounts < 5 || !optionalCount(data.started_learning) || !optionalCount(data.lesson_completions) || !day(data.since) || !day(data.through) || data.through < data.since) return unavailable();
    // Explicit allowlist: never forward unexpected RPC fields to visitors.
    return NextResponse.json({ metrics: {
      verified_accounts: data.verified_accounts,
      started_learning: data.started_learning,
      lesson_completions: data.lesson_completions,
      since: data.since,
      through: data.through,
    } }, { headers });
  } catch { return unavailable(); }
}
