const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export function getSupabase() {
  if (!isSupabaseConfigured) return null;
  try {
    if (typeof window === 'undefined' && typeof (global as any).WebSocket === 'undefined') {
      try {
        (global as any).WebSocket = require('ws');
      } catch {}
    }
    const { createClient } = require('@supabase/supabase-js');
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: typeof window !== 'undefined',
        autoRefreshToken: typeof window !== 'undefined',
      },
    });
  } catch (e) {
    console.warn('Failed to initialize Supabase client:', e);
    return null;
  }
}

export const supabase = getSupabase();
