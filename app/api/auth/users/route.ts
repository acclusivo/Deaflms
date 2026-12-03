import { NextRequest, NextResponse } from 'next/server';
import { requestAuth } from '@/lib/server/request-auth';
export const dynamic = 'force-dynamic';
export async function GET(req: NextRequest) {
  try {
    const {db,user}=await requestAuth(req);
    const {data:profile}=await db.from('profiles').select('role,approval_status').eq('id',user.id).single();
    if(profile?.role!=='admin'||profile?.approval_status!=='approved') return NextResponse.json({error:'Administrator access required'},{status:403});
    const {data,error}=await db.from('profiles').select('*').order('created_at',{ascending:false});
    if(error || !Array.isArray(data)) return NextResponse.json({error:'Account records are unavailable. Please retry.'},{status:503});
    const users=data.map(p=>({id:p.id,email:p.email,displayName:p.display_name,role:p.role,approvalStatus:p.approval_status,schoolOrOrganization:p.school_organization,gradeLevel:p.grade_level,ageSegment:p.age_segment,customAge:p.custom_age,educationStage:p.education_stage,interfaceMode:p.interface_mode,signLanguage:p.sign_language,avatarUrl:p.avatar_url,totalStars:p.total_stars,enrolledCourseIds:p.enrolled_course_ids || [],createdAt:p.created_at,updatedAt:p.updated_at,onboardingCompleted:Boolean(p.education_stage && p.interface_mode && p.sign_language)}));
    return NextResponse.json({success:true,users,count:users.length},{headers:{'Cache-Control':'private, no-store'}});
  } catch {return NextResponse.json({error:'Sign-in required'},{status:401});}
}
