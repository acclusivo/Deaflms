import {isFreeLaunchActive} from '@/lib/early-access-policy';
import { getPreviewClient, isSanityConfigured } from '@/lib/sanity/client';
import { LESSON_BY_ID_QUERY } from '@/lib/sanity/queries';
import { NextRequest, NextResponse } from 'next/server';
import { MOCK_LESSONS } from '@/lib/server/lesson-content';
import { requestAuth } from '@/lib/server/request-auth';
export const dynamic = 'force-dynamic';
export async function GET(req:NextRequest,{params}:{params:{id:string}}){
 const lesson=MOCK_LESSONS[params.id];
 if(!lesson)return NextResponse.json({error:'Lesson not found'},{status:404});
 if(lesson.courseId==='course-frontend-web-1' && lesson.id!=='lesson-frontend-1'){
  try{
   const {db,user}=await requestAuth(req);
   const {data,error}=await db.from('course_enrollments').select('id').eq('user_id',user.id).eq('course_id',lesson.courseId).eq('status','active').maybeSingle();
   if(!isFreeLaunchActive() && (error || !data))return NextResponse.json({error:'Verified Module 1 access required'},{status:403});
  }catch{return NextResponse.json({error:'Sign in to access this lesson'},{status:401});}
 }
 let content=lesson;
 if(isSanityConfigured){try{const cms=await getPreviewClient().fetch(LESSON_BY_ID_QUERY,{id:params.id});if(cms)content={...lesson,...cms,id:lesson.id,courseId:lesson.courseId};}catch{return NextResponse.json({error:'Lesson content temporarily unavailable'},{status:503});}}
 return NextResponse.json({lesson:content},{headers:{'Cache-Control':'private, no-store'}});
}
