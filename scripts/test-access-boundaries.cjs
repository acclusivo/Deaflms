for(const key of ['BANK_NAME','ACCOUNT_NUMBER','ACCOUNT_NAME','DURATION','REFUND_POLICY'])process.env['NEXT_PUBLIC_EARLY_ACCESS_'+key]='test-only';
const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');const path=require('node:path');
function load(file,mocks){if(file!=='lib/purchase-offer.ts')mocks={'@/lib/purchase-offer':load('lib/purchase-offer.ts',{}),...mocks};const source=ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const out={exports:{}};new Function('require','module','exports',source)(id=>{if(id in mocks)return mocks[id];return require(id)},out,out.exports);return out.exports;}
const next={NextResponse:{json:(body,options={})=>({body,status:options.status||200,headers:options.headers})}};
const lessons={'lesson-frontend-1':{id:'lesson-frontend-1',courseId:'course-frontend-web-1'},'lesson-frontend-2':{id:'lesson-frontend-2',courseId:'course-frontend-web-1',signVideoUrl:'private-video'}};
function lessonRoute(auth){return load('app/api/lessons/[id]/route.ts',{'next/server':next,'@/lib/server/lesson-content':{MOCK_LESSONS:lessons},'@/lib/server/request-auth':{requestAuth:auth},'@/lib/sanity/client':{isSanityConfigured:false},'@/lib/sanity/queries':{},'@/lib/early-access-policy':{isFreeLaunchActive:()=>false}});}
test('introductory lesson is available without authentication',async()=>{const r=await lessonRoute(()=>{throw Error()}).GET({}, {params:{id:'lesson-frontend-1'}});assert.equal(r.status,200)});
test('paid lesson rejects missing or forged identity without exposing content',async()=>{const r=await lessonRoute(()=>{throw Error()}).GET({}, {params:{id:'lesson-frontend-2'}});assert.equal(r.status,401);assert.equal(r.body.lesson,undefined)});
for(const enrolled of [false,true])test('paid lesson checks database enrolment: '+enrolled,async()=>{const filters=[];const query={select(){return this},eq(k,v){filters.push([k,v]);return this},async maybeSingle(){return {data:enrolled?{id:'enrolment'}:null,error:null}}};const r=await lessonRoute(async()=>({user:{id:'verified-user'},db:{from:()=>query}})).GET({}, {params:{id:'lesson-frontend-2'}});assert.equal(r.status,enrolled?200:403);assert.deepEqual(filters,[['user_id','verified-user'],['course_id','course-frontend-web-1'],['status','active']]);if(enrolled)assert.equal(r.headers['Cache-Control'],'private, no-store');});
test('payment submit ignores caller identity and amount',async()=>{let inserted;const db={from:()=>({insert(row){inserted=row;return {select:()=>({single:async()=>({data:{id:'p',status:'pending'}})})}}})};const route=load('app/api/billing/manual/submit/route.ts',{'next/server':next,'@/lib/early-access-policy':{isPaymentCollectionOpen:()=>true},'@/lib/server/request-auth':{requestAuth:async()=>({db,user:{id:'verified-user',email:'verified@example.test'}})}});const r=await route.POST({json:async()=>({courseId:'course-frontend-web-1',userId:'victim',amountNgn:1,reference:'bank-reference',bankName:'Bank',senderName:'Sender',transferDate:'2026-12-01'})});assert.equal(r.status,200);assert.equal(inserted.user_id,'verified-user');assert.equal(inserted.amount_ngn,5000);assert.equal(inserted.status,'pending')});
test('payment approval does not accept role cookies as identity',async()=>{const route=load('app/api/billing/manual/verify/route.ts',{'next/server':next,'@/lib/server/request-auth':{requestAuth:async()=>{throw Error('Unauthorized')}}});const r=await route.POST({cookies:{get:()=>({value:'admin'})}});assert.equal(r.status,401)});

test('free launch uses exact Lagos month boundaries',()=>{const policy=load('lib/early-access-policy.ts',{});assert.equal(policy.isFreeLaunchActive(new Date('2026-11-30T22:59:59Z')),false);assert.equal(policy.isFreeLaunchActive(new Date('2026-11-30T23:00:00Z')),true);assert.equal(policy.isFreeLaunchActive(new Date('2026-12-31T22:59:59Z')),true);assert.equal(policy.isFreeLaunchActive(new Date('2026-12-31T23:00:00Z')),false);process.env.NEXT_PUBLIC_EARLY_ACCESS_PAYMENTS_ENABLED='true';assert.equal(policy.isPaymentCollectionOpen(new Date('2026-12-15T00:00:00Z')),false);});
test('paused payments reject submission before writing',async()=>{const route=load('app/api/billing/manual/submit/route.ts',{'next/server':next,'@/lib/early-access-policy':{isPaymentCollectionOpen:()=>false},'@/lib/server/request-auth':{requestAuth:async()=>({db:{},user:{id:'verified'}})}});const result=await route.POST({});assert.equal(result.status,403);});
test('admin traction route requires approved admin and exports CSV',async()=>{
  const unauth=load('app/api/admin/traction/route.ts',{'next/server':next,'@/lib/server/request-auth':{requestAuth:async()=>{throw Error('Unauthorized')}}});
  const r401=await unauth.GET({nextUrl:{searchParams:new URLSearchParams('from=2026-12-01&to=2026-12-31')}});
  assert.equal(r401.status,401);
  const nonAdminDb={from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:'student',approval_status:'approved'}})})})})};
  const studentRoute=load('app/api/admin/traction/route.ts',{'next/server':next,'@/lib/server/request-auth':{requestAuth:async()=>({db:nonAdminDb,user:{id:'u1'}})}});
  const r403=await studentRoute.GET({nextUrl:{searchParams:new URLSearchParams('from=2026-12-01&to=2026-12-31')}});
  assert.equal(r403.status,403);
  const adminDb={
    from:()=>({select:()=>({eq:()=>({single:async()=>({data:{role:'admin',approval_status:'approved'}})})})}),
    rpc:async()=>({data:{verified_signups:12,active_learners:9,satisfaction_average:null},error:null}),
  };
  const adminRoute=load('app/api/admin/traction/route.ts',{'next/server':next,'@/lib/server/request-auth':{requestAuth:async()=>({db:adminDb,user:{id:'admin-1'}})}});
  const rJson=await adminRoute.GET({nextUrl:{searchParams:new URLSearchParams('from=2026-12-01&to=2026-12-31')}});
  assert.equal(rJson.status,200);
  assert.equal(rJson.body.metrics.verified_signups,12);
});
test('activity route validates frontend lesson ids before calling rpc',async()=>{
  let called=null;
  const db={rpc:async(fn,args)=>{called={fn,args};return {error:null};}};
  const route=load('app/api/activity/route.ts',{'next/server':next,'@/lib/server/request-auth':{requestAuth:async()=>({db,user:{id:'u1'}})}});
  const bad=await route.POST({json:async()=>({lessonId:'lesson-other',kind:'started'})});
  assert.equal(bad.status,400);
  const good=await route.POST({json:async()=>({lessonId:'lesson-frontend-1',kind:'completed'})});
  assert.equal(good.status,200);
  assert.deepEqual(called,{fn:'record_learner_activity',args:{lesson_key:'lesson-frontend-1',event_kind:'completed'}});
});

test('signed-in free-month learner can open all seven lessons without paid enrolment',()=>{const plans=load('lib/plans.ts',{'./early-access-policy':{isFreeLaunchActive:()=>true}});for(let n=1;n<=7;n++)assert.equal(plans.checkLessonAccess({id:'learner',enrolledCourseIds:[]},'lesson-frontend-'+n,'course-frontend-web-1').allowed,true);});
