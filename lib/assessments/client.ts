import { supabase } from '@/lib/supabase/client';
export async function assessmentRequest(url: string, body?: unknown) {
  const { data } = await supabase!.auth.getSession();
  const response = await fetch(url, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { ...(data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Please try again.');
  return result;
}

