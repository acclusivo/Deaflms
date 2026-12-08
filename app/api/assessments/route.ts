import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
export const dynamic = 'force-dynamic';
const headers = { 'Cache-Control': 'private, no-store' };
export async function GET(req: NextRequest) {
  let auth;
  try { auth = await requestAuth(req); } catch { return NextResponse.json({ error: 'Sign in to practise and save your results.' }, { status: 401, headers }); }
  const lesson = req.nextUrl.searchParams.get('lesson');
  if (!lesson || lesson.length > 200) return NextResponse.json({ error: 'Choose a lesson.' }, { status: 400, headers });
  const { data, error } = await auth.db.rpc('get_lesson_assessment', { lesson_key: lesson });
  if (error) return NextResponse.json({ error: 'Assessment unavailable. Check lesson access or try again shortly.' }, { status: 503, headers });
  return NextResponse.json({ assessment: data }, { headers });
}
export async function POST(req: NextRequest) {
  let auth;
  try { auth = await requestAuth(req); } catch { return NextResponse.json({ error: 'Sign in to save your assessment.' }, { status: 401, headers }); }
  let body;
  try { const raw = await req.text(); if (raw.length > 26000) throw new Error(); body = JSON.parse(raw); } catch { return NextResponse.json({ error: 'Invalid answers.' }, { status: 400, headers }); }
  if (!body || typeof body !== 'object' || Array.isArray(body) || typeof body.assessmentId !== 'string' || body.assessmentId.length > 200 || typeof body.requestId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId) || !body.answers || typeof body.answers !== 'object' || Array.isArray(body.answers)) return NextResponse.json({ error: 'Complete the assessment before submitting.' }, { status: 400, headers });
  const { data, error } = await auth.db.rpc('submit_lesson_assessment', { assessment_key: body.assessmentId, request_id: body.requestId, responses: body.answers });
  if (error) return NextResponse.json({ error: 'Answers were not saved. Complete every question, check lesson access, then retry after a few seconds.' }, { status: 409, headers });
  return NextResponse.json({ result: data }, { headers });
}
