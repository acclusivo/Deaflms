import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import ws from 'ws';

global.WebSocket = ws;

// Parse .env.local
const envPath = path.resolve('C:/Users/Antigravity/DeafLMS/.env.local');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
for (const line of envContent.split('\n')) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) continue;
  const eqIdx = trimmed.indexOf('=');
  if (eqIdx !== -1) {
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    env[key] = val;
  }
}

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('Testing Supabase Connection:');
console.log('URL:', supabaseUrl);
console.log('Key prefix:', supabaseKey ? supabaseKey.slice(0, 15) + '...' : 'NONE');

if (!supabaseUrl || !supabaseKey) {
  console.error('ERROR: Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runTests() {
  const results = {};

  // 1. Test basic auth service reachable
  try {
    const { data, error } = await supabase.auth.getSession();
    results.auth = error ? `Error: ${error.message}` : 'Auth service reachable (No active session)';
  } catch (err) {
    results.auth = `Network/SDK exception: ${err.message}`;
  }

  // 2. Test tables
  const tables = ['profiles', 'student_progress', 'courses', 'lessons', 'worksheets', 'payments'];
  for (const table of tables) {
    try {
      const { data, error, count } = await supabase.from(table).select('*', { count: 'exact', head: false }).limit(20);
      if (error) {
        results[table] = `Error (${error.code || 'unknown'}): ${error.message}`;
      } else {
        results[table] = `Accessible! Found ${data ? data.length : 0} sample rows (Total count: ${count ?? data?.length})`;
        if (table === 'profiles' && data) {
          console.log('\n--- ALL REGISTERED PROFILES IN SUPABASE ---');
          data.forEach((p, idx) => {
            console.log(`${idx + 1}. ${p.display_name} (${p.email}) - Role: ${p.role} - Created: ${p.created_at}`);
          });
        }
      }
    } catch (err) {
      results[table] = `Exception: ${err.message}`;
    }
  }

  console.log('\n--- SUPABASE TEST SUMMARY ---');
  for (const [key, status] of Object.entries(results)) {
    console.log(`${key.padEnd(20)}: ${status}`);
  }
}

runTests();
