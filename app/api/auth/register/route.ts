import {NextRequest,NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';
export async function POST(req:NextRequest){try{
 const b=await req.json();if(!['student','parent'].includes(b.role||'student')||typeof b.email!=='string'||typeof b.password!=='string'||b.password.length<8||typeof b.displayName!=='string')return NextResponse.json({success:false,error:'Invalid registration'},{status:400});
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)return NextResponse.json({success:false,error:'Registration unavailable'},{status:503});
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});const {data,error}=await db.auth.signUp({email:b.email,password:b.password,options:{data:{display_name:b.displayName,role:b.role||'student'}}});
 if(error)return NextResponse.json({success:false,error:'Unable to register. Try signing in or resetting your password.'},{status:400});return NextResponse.json({success:true,needsEmailConfirmation:!data.session});
 }catch{return NextResponse.json({success:false,error:'Registration unavailable'},{status:400});}}
