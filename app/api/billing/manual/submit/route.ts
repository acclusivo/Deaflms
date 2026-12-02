import {isPaymentCollectionOpen} from '@/lib/early-access-policy';
import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
export async function POST(req: NextRequest) {
  try {
    const { db, user } = await requestAuth(req);
    if (!isPaymentCollectionOpen()) return NextResponse.json({error:'Payments are paused. All seven Module 1 lessons are free for signed-in learners through 31 December 2026.'},{status:403});
    if (!['BANK_NAME','ACCOUNT_NUMBER','ACCOUNT_NAME','DURATION','REFUND_POLICY'].every(key=>process.env['NEXT_PUBLIC_EARLY_ACCESS_'+key])) return NextResponse.json({error:'Payment collection is not open yet'},{status:503});
    const b = await req.json();
    if (b.courseId !== 'course-frontend-web-1' || !['reference','bankName','senderName'].every(k => typeof b[k] === 'string' && b[k].trim().length > 0 && b[k].length <= 200) || !b.transferDate || !Number.isFinite(Date.parse(b.transferDate))) return NextResponse.json({error:'Valid course, bank, sender, reference and transfer date required'}, {status:400});
    const {data,error} = await db.from('payments').insert({id:crypto.randomUUID(),user_id:user.id,user_email:user.email,user_name:b.senderName.trim(),course_id:b.courseId,course_title:'Frontend Web Development — Module 1',amount_ngn:5000,method:'manual_bank_transfer',reference:b.reference.trim(),bank_name:b.bankName.trim(),sender_name:b.senderName.trim(),transfer_date:new Date(b.transferDate).toISOString(),status:'pending'}).select('id,status').single();
    if(error) return NextResponse.json({error:'Unable to submit. Check whether this reference was already submitted.'},{status:409});
    return NextResponse.json({success:true,payment:data,message:'Transfer submitted for bank reconciliation. Access remains locked until administrator approval.'});
  } catch {return NextResponse.json({error:'Verified sign-in required'},{status:401});}
}
