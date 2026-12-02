import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
export async function POST(req: NextRequest) {
  try {
    const { db } = await requestAuth(req);
    const body = await req.json();
    if (typeof body.paymentId !== 'string' || !['confirm','reject'].includes(body.action) || (body.adminNotes && (typeof body.adminNotes !== 'string' || body.adminNotes.length > 2000))) return NextResponse.json({error:'Invalid verification request'}, {status:400});
    const { data, error } = await db.rpc('review_manual_payment', { payment_key: body.paymentId, decision: body.action, notes: body.adminNotes || '' });
    if (error) return NextResponse.json({error:'Payment could not be reviewed. Check administrator access and payment status.'}, {status:403});
    return NextResponse.json({success:true, payment:data});
  } catch { return NextResponse.json({error:'Verified sign-in required'}, {status:401}); }
}
