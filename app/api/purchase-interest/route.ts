import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
import { PURCHASE_OFFER } from '@/lib/purchase-offer';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  try {
    const { db, user } = await requestAuth(req);
    const { data: profile } = await db.from('profiles').select('role,approval_status').eq('id', user.id).single();
    if (!profile || !['student','parent'].includes(profile.role) || profile.approval_status !== 'approved') return NextResponse.json({ eligible: false });
    const { data, error } = await db.from('learner_activity').select('lesson_id').eq('user_id',user.id).eq('lesson_id','lesson-frontend-1').eq('kind','completed').limit(1);
    if(error) return NextResponse.json({error:'Survey unavailable.'},{status:503});
    const { data: answer, error: answerError } = await db.from('purchase_interest').select('choice').eq('user_id',user.id).eq('offer_version',PURCHASE_OFFER.version).maybeSingle();
    if(answerError) return NextResponse.json({error:'Survey unavailable.'},{status:503});
    return NextResponse.json({eligible:!!data?.length,choice:answer?.choice || null,offer:PURCHASE_OFFER},{headers:{'Cache-Control':'private, no-store'}});
  } catch { return NextResponse.json({error:'Sign in to answer.'},{status:401}); }
}
export async function POST(req: NextRequest) {
  try {
    const { db } = await requestAuth(req);
    const body = await req.json();
    if (!['yes','maybe','no'].includes(body.choice) || body.offerVersion !== PURCHASE_OFFER.version || body.consent !== true) return NextResponse.json({error:'Choose an answer and agree to how it is used.'},{status:400});
    const { error } = await db.rpc('save_purchase_interest',{answer:body.choice,version:body.offerVersion});
    if(error) return NextResponse.json({error:'Complete the introductory lesson first, or try again later.'},{status:409});
    return NextResponse.json({saved:true},{headers:{'Cache-Control':'private, no-store'}});
  } catch {return NextResponse.json({error:'Sign in to answer.'},{status:401});}
}
