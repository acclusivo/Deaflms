import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
async function administrator(req: NextRequest) {
  const auth = await requestAuth(req);
  const { data } = await auth.db.from('profiles').select('role,approval_status').eq('id', auth.user.id).single();
  if (data?.role !== 'admin' || data?.approval_status !== 'approved') throw new Error('Forbidden');
  return auth;
}
export async function GET(req: NextRequest) {
  let auth; try { auth = await administrator(req); } catch { return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers }); }
  const { data, error } = await auth.db.rpc('admin_assessment_report');
  if (error) return NextResponse.json({ error: 'Assessment reporting unavailable. Check migration deployment.' }, { status: 503, headers });
  if (req.nextUrl.searchParams.get('format') === 'csv') {
    const quote = (value: unknown) => '"' + String(value).replace(/^[=+@-]/, "'" + String(value).charAt(0)).replace(/"/g, '""') + '"';
    const rows = [['assessment','version','participants','attempts','passed_learners','first_attempt_passes'], ...(data || []).map((row: any) => [row.definition.id,row.definition.version,row.participants,row.attempts,row.passedLearners,row.firstAttemptPasses])];
    return new NextResponse(rows.map(row => row.map(quote).join(',')).join('\r\n'), { headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="assessment-totals.csv"' } });
  }
  return NextResponse.json({ assessments: data }, { headers });
}
export async function POST(req: NextRequest) {
  let auth; try { auth = await administrator(req); } catch { return NextResponse.json({ error: 'Administrator access required.' }, { status: 403, headers }); }
  let definition; try { const raw = await req.text(); if (raw.length > 64000) throw new Error(); definition = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Enter a valid assessment definition under 64 KB.' }, { status: 400, headers }); }
  const { error } = await auth.db.rpc('admin_assessment_save', { definition });
  if (error) return NextResponse.json({ error: 'Could not save. Check the course, questions, answer key and version. Existing content needs a new ID and version.' }, { status: 400, headers });
  return NextResponse.json({ saved: true }, { headers });
}
