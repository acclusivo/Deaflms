const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const path = require('node:path');
const source = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../app/api/traction/public/route.ts'), 'utf8'), { compilerOptions: { module: 1, target: 9 } }).outputText;
class Response { static json(body, options = {}) { return { body, status: options.status || 200, headers: options.headers }; } }
async function request(data, error = null) {
  const out = { exports: {} };
  const env = { NEXT_PUBLIC_SUPABASE_URL: 'https://example.test', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'public-test-key' };
  new Function('require', 'module', 'exports', 'process', source)(name => name === 'next/server' ? { NextResponse: Response } : { createClient: () => ({ rpc: async name => { assert.equal(name, 'homepage_traction'); return { data, error }; } }) }, out, out.exports, { env });
  return out.exports.GET();
}
const totals = { verified_accounts: 20, started_learning: 12, lesson_completions: 18, since: '2026-12-01', through: '2026-12-07' };
test('public response excludes all unapproved fields', async () => {
  const result = await request({ ...totals, emails: ['private@example.test'], user_id: 'private-id', revenue: 5000 });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body.metrics, totals);
  assert.doesNotMatch(JSON.stringify(result.body), /private|revenue|emails/);
});
test('unavailable database never produces fake zero metrics', async () => {
  const result = await request(null, { message: 'private database detail' });
  assert.equal(result.status, 503);
  assert.equal(result.body.metrics, undefined);
  assert.doesNotMatch(JSON.stringify(result.body), /private database/);
  assert.equal(result.headers['Cache-Control'], 'no-store');
});
test('suppressed cohort stays hidden and suppressed activity stays null', async () => {
  assert.deepEqual((await request(null)).body, { metrics: null });
  assert.equal((await request({ ...totals, started_learning: null, lesson_completions: null })).body.metrics.started_learning, null);
});
test('invalid or unsuppressed small counts fail closed', async () => {
  for (const bad of [{ verified_accounts: 2 }, { started_learning: 1 }, { lesson_completions: -1 }, { through: '2026-02-30' }]) {
    assert.equal((await request({ ...totals, ...bad })).status, 503);
  }
});
