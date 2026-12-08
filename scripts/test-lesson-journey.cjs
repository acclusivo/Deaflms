const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const ts=require('typescript');
const {JSDOM}=require('jsdom');const React=require('react');const {act}=React;const {createRoot}=require('react-dom/client');
const dom=new JSDOM('<!doctype html><div id="root"></div>',{url:'https://example.test'});
global.window=dom.window;global.document=dom.window.document;global.navigator=dom.window.navigator;global.sessionStorage=dom.window.sessionStorage;global.IS_REACT_ACT_ENVIRONMENT=true;dom.window.HTMLElement.prototype.scrollIntoView=function(){};
const h=React.createElement;
function load(file,mocks={}){const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;const out={exports:{}};new Function('require','module','exports',source)(id=>id in mocks?mocks[id]:require(id),out,out.exports);return out.exports;}
const {LessonJourney}=load('components/student/LessonJourney.tsx',{
 'next/link':{__esModule:true,default:({children,...props})=>h('a',props,children)},
 '@/components/common/AccessibleSignVideoPlayer':{AccessibleSignVideoPlayer:({onEnded})=>h('button',{onClick:onEnded,'data-testid':'video'},'End real video')},
 './LessonAssessment':{LessonAssessment:({onPassed})=>h('button',{onClick:onPassed,'data-testid':'quiz'},'Return server pass')},
});
function visible(element){return element&&!element.closest('[hidden]')}
function button(text){return [...document.querySelectorAll('button')].find(el=>visible(el)&&el.textContent.includes(text))}
async function click(element){assert.ok(element,'Expected control');assert.equal(element.disabled,false);await act(async()=>element.dispatchEvent(new dom.window.MouseEvent('click',{bubbles:true})))}
const props={lessonId:'lesson-frontend-1',learnerId:'learner-test',title:'Test lesson',video:{},courseHref:'/course',recordStart:async()=>{},renderLab:passed=>h('button',{onClick:()=>passed(true),'data-testid':'lab'},'Run valid changed code'),feedback:h('div',{'data-testid':'feedback'},'Optional feedback'),survey:h('div',{'data-testid':'survey'},'Optional survey')};
test('guided lesson isolates stages, gates reward on successful save, and keeps surveys separate',async()=>{
 sessionStorage.clear();const root=createRoot(document.getElementById('root'));let saves=0;
 await act(async()=>root.render(h(LessonJourney,{...props,saveCompletion:async()=>{saves++;if(saves===1)throw Error('Connection failed');}})));
 assert.ok(visible(document.querySelector('[data-testid="video"]')));assert.equal(document.querySelector('[data-testid="quiz"]'),null);assert.equal(button('Create').disabled,true);
 await click(button('End real video'));assert.equal(document.querySelector('[data-testid="video"]'),null);assert.ok(visible(document.querySelector('[data-testid="quiz"]')));assert.equal(button('Continue to the code lab'),undefined);
 await click(button('Return server pass'));await click(button('Continue to the code lab'));assert.equal(visible(document.querySelector('[data-testid="quiz"]')),false);assert.ok(visible(document.querySelector('[data-testid="lab"]')));assert.equal(button('Finish and reveal').disabled,true);
 await click(button('Run valid changed code'));await click(button('Finish and reveal'));assert.ok(document.querySelector('[role="alert"]').textContent.includes('Connection failed'));assert.ok(!document.body.textContent.includes('Builder stamp earned'));
 await click(button('Finish and reveal'));assert.equal(saves,2);assert.ok(document.body.textContent.includes('Builder stamp earned'));assert.equal(visible(document.querySelector('[data-testid="lab"]')),false);assert.equal(document.querySelector('[data-testid="feedback"]'),null);
 await click(button('Give feedback'));assert.ok(visible(document.querySelector('[data-testid="feedback"]')));assert.ok(!document.body.textContent.includes('Builder stamp earned'));assert.equal(document.querySelector('[data-testid="survey"]'),null);
 await click(button('Back to my stamp'));await click(button('Future access survey'));assert.ok(visible(document.querySelector('[data-testid="survey"]')));assert.equal(document.querySelector('[data-testid="feedback"]'),null);
 await act(async()=>root.unmount());
});
test('automatic video transition can be disabled without trapping the learner',async()=>{
 sessionStorage.clear();const root=createRoot(document.getElementById('root'));await act(async()=>root.render(h(LessonJourney,{...props,saveCompletion:async()=>{}})));
 await click(document.querySelector('input[type="checkbox"]'));await click(button('End real video'));assert.ok(visible(document.querySelector('[data-testid="video"]')));assert.equal(visible(document.querySelector('[data-testid="quiz"]')),false);await click(button("I'm ready"));assert.ok(visible(document.querySelector('[data-testid="quiz"]')));await act(async()=>root.unmount());
});
test('browser resume cannot claim a passed quiz or saved reward',async()=>{
 sessionStorage.setItem('deaflms:journey:v1:learner-test:lesson-frontend-1','2');const root=createRoot(document.getElementById('root'));await act(async()=>root.render(h(LessonJourney,{...props,saveCompletion:async()=>{}})));assert.ok(visible(document.querySelector('[data-testid="quiz"]')));assert.equal(button('Continue to the code lab'),undefined);assert.equal(button('Create').disabled,true);assert.ok(!document.body.textContent.includes('Builder stamp earned'));await act(async()=>root.unmount());
});
const {VisualCodeLab}=load('components/student/VisualCodeLab.tsx');
const {Simulate}=require('react-dom/test-utils');
test('code lab requires an edit, reports validation, and isolates the reward preview',async()=>{
 const root=createRoot(document.getElementById('root'));const outcomes=[];
 await act(async()=>root.render(h(VisualCodeLab,{initialExerciseIndex:0,hideExerciseSelector:true,requireEdit:true,onValidated:(...args)=>outcomes.push(args)})));
 await click(button('Run Code'));assert.equal(outcomes.at(-1)[0],false);
 const editor=document.querySelector('textarea[aria-label="HTML code"]');
 await act(async()=>Simulate.change(editor,{target:{value:editor.value.replace('Hello Deaf Tech World!','My own first website')}}));
 await click(button('Run Code'));assert.equal(outcomes.at(-1)[0],true);assert.ok(outcomes.at(-1)[1].includes('My own first website'));assert.ok(outcomes.at(-1)[1].includes("default-src 'none'"));assert.equal(document.querySelector('iframe').getAttribute('sandbox'),'');
 await act(async()=>Simulate.change(editor,{target:{value:'Broken structure'}}));assert.equal(outcomes.at(-1)[0],false);await click(button('Run Code'));assert.equal(outcomes.at(-1)[0],false);await act(async()=>root.unmount());
});
