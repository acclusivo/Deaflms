import { createClient } from '@supabase/supabase-js';
import { NextRequest } from 'next/server';
export async function requestAuth(req: NextRequest) {
  const token = req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1] || req.cookies?.get('deaflms_session')?.value;
  if (!token) throw new Error('Unauthorized');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Unavailable');
  const db = createClient(url, key, {
    global: {
      headers: { Authorization: 'Bearer ' + token },
      // Authentication and admin records must always reflect the current database.
      fetch: (input, init) => fetch(input, { ...init, cache: 'no-store' }),
    },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) throw new Error('Unauthorized');
  return { db, user: data.user };
}
