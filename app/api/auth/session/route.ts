import {NextRequest,NextResponse} from 'next/server';
import {requestAuth} from '@/lib/server/request-auth';
export async function POST(req:NextRequest){
 try{await requestAuth(req);const token=req.headers.get('authorization')!.slice(7);const res=NextResponse.json({success:true});res.cookies.set('deaflms_session',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'lax',path:'/',maxAge:3600});return res;}catch{return NextResponse.json({error:'Invalid session'},{status:401});}
}
export async function DELETE(){const res=NextResponse.json({success:true});res.cookies.set('deaflms_session','',{httpOnly:true,path:'/',maxAge:0});return res;}
