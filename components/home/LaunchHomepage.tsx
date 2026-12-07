'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play, X, Code2, Check, Menu } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getLearnerCourses } from '@/lib/api';
import { Course } from '@/lib/types';
import { FREE_ACCESS_END, isFreeLaunchActive } from '@/lib/early-access-policy';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]';
const action = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors duration-200 ${focus}`;
const signup = '/signup?course=course-frontend-web-1';
const deadline = new Date(Date.parse(FREE_ACCESS_END) - 1).toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'long', year: 'numeric' });

export function HomeNavigation() {
  const { user } = useAuth();
  const [open,setOpen] = useState(false);
  const links = [['Home','/'],['Courses','#courses'],['How to Learn','#how-it-works'],['Help','/support']];
  return <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
    <a href="#home-main" className={`sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4 ${focus}`}>Skip to content</a>
    <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
      <Link href="/" aria-label="DeafLMS home" className={`inline-flex min-h-12 items-center text-xl font-black tracking-tight text-slate-900 ${focus}`}>Deaf<span className="text-[#1B4EA7]">LMS</span></Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">{links.map(([label,href])=><Link key={label} href={href} className={`${action} px-3 text-sm text-slate-700 hover:bg-blue-50`}>{label}</Link>)}</nav>
      <div className="hidden items-center gap-2 lg:flex"><Link href={user?'/student/courses/course-frontend-web-1':'/login'} className={`${action} text-[#00177D]`}>{user?'Continue Learning':'Sign In'}</Link><Link href={user?'/student/courses/course-frontend-web-1':signup} className={`${action} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>Start Learning Free</Link></div>
      <button aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="home-menu" className={`${action} border border-slate-300 lg:hidden`} onClick={()=>setOpen(!open)}>{open?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}</button>
    </div>
    {open&&<nav id="home-menu" aria-label="Mobile navigation" className="grid gap-1 border-t border-slate-200 px-5 pb-5 lg:hidden" onKeyDown={e=>{if(e.key==='Escape')setOpen(false);}}>{links.map(([label,href])=><Link onClick={()=>setOpen(false)} className={`${action} justify-start text-slate-800`} href={href} key={label}>{label}</Link>)}<Link href="/login" className={`${action} justify-start`}>Sign In</Link><Link href={signup} className={`${action} bg-[#00177D] text-white`}>Start Learning Free</Link></nav>}
  </header>;
}

function WebsiteExample() {
  return <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-sm" aria-label="Example of a simple webpage you can build">
    <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3"><span className="h-2 w-2 rounded-full bg-slate-400" aria-hidden="true"/><span className="text-xs text-slate-600">Example project · My first webpage</span></div>
    <div className="space-y-4 p-6 sm:p-8"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1B4EA7]"><Code2 aria-hidden="true"/></div><p className="text-2xl font-bold text-[#00177D]">Hello, world.</p><p className="text-base leading-7 text-slate-600">This is my first website.<br/>I made it with HTML.</p><span className="inline-flex rounded-lg bg-[#00177D] px-4 py-2 text-sm font-semibold text-white">About me</span></div>
    <div className="border-t border-blue-100 bg-blue-50 px-6 py-4"><code className="break-words text-sm text-blue-900">&lt;h1&gt;Hello, world.&lt;/h1&gt;</code></div>
  </div>;
}

export function LaunchHero() {
  const {user}=useAuth();
  const [loading,setLoading]=useState(false),[error,setError]=useState(''),[playback,setPlayback]=useState('');
  const [free,setFree]=useState(false);
  useEffect(()=>setFree(isFreeLaunchActive()),[]);
  async function preview() {
    setLoading(true);setError('');
    try {
      const response=await fetch('/api/lessons/lesson-frontend-1',{cache:'no-store'});
      if(!response.ok)throw new Error('The preview could not load. Please try again.');
      const {lesson}=await response.json();
      const id=lesson?.muxPlaybackId || lesson?.heroSignVideo?.muxPlaybackId;
      if(!id || !/^[a-zA-Z0-9_-]+$/.test(id))throw new Error('Open the introductory lesson to watch its available video.');
      setPlayback(id);
    } catch(e){setError(e instanceof Error?e.message:'Preview unavailable.');} finally{setLoading(false);}
  }
  return <section className="border-b border-slate-200 bg-white py-12 sm:py-20">
    <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-6 lg:grid-cols-2 lg:gap-14">
      <div><p className="mb-5 text-sm font-semibold tracking-wide text-[#1B4EA7]">ACCLUSIVO · DEAF LMS</p><h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-[#00177D] sm:text-5xl lg:text-6xl">Learn Technology in Sign Language</h1><p className="mt-6 max-w-lg text-lg leading-8 text-slate-700">Watch Nigerian Sign Language lessons. Practise HTML. Build your first webpage.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row"><Link href={user?'/student/courses/course-frontend-web-1':signup} className={`${action} bg-[#00177D] text-white shadow-sm hover:bg-[#1B4EA7]`}>{free?'Start Learning Free':'Explore the Course'}<ArrowRight className="h-5 w-5" aria-hidden="true"/></Link><a href="#lesson-preview" className={`${action} border border-slate-300 text-[#00177D] hover:bg-blue-50`}>Watch a Preview</a></div>
        <p className="mt-4 text-sm leading-6 text-slate-600">{free?`All 7 lessons free until ${deadline} · Nigerian time. No payment required.`:'See current access details before you start.'}</p>
      </div>
      <div id="lesson-preview" className="scroll-mt-24 overflow-hidden rounded-3xl border border-blue-200 bg-[#F5F7FC] shadow-[0_12px_40px_rgba(0,23,125,0.08)]">
        <div className="flex items-center justify-between gap-3 border-b border-blue-100 px-5 py-4"><span className="font-semibold text-[#00177D]">See how a lesson works</span><span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-blue-900">NSL</span></div>
        {playback?<div><iframe title="Introduction to HTML in Nigerian Sign Language" src={`https://player.mux.com/${encodeURIComponent(playback)}?autoplay=false`} className="aspect-video w-full bg-slate-950" allow="fullscreen; picture-in-picture" allowFullScreen/><button onClick={()=>setPlayback('')} className={`${action} m-3 text-blue-900`}><X className="h-4 w-4" aria-hidden="true"/>Close preview</button></div>:<div className="p-5 sm:p-7"><WebsiteExample/><button disabled={loading} onClick={preview} className={`${action} mt-5 w-full bg-[#1B4EA7] text-white hover:bg-[#00177D] disabled:opacity-60`}><Play className="h-5 w-5" aria-hidden="true"/>{loading?'Loading lesson…':'Watch the NSL lesson'}</button><p className="mt-3 text-center text-sm text-slate-600">Video loads only when you choose to watch.</p></div>}
        {error&&<p role="alert" className="px-5 pb-5 text-sm text-red-800">{error} <Link href="/student/lessons/lesson-frontend-1" className="underline">Open Lesson 1</Link></p>}
      </div>
    </div>
  </section>;
}

export function LaunchCourse() {
  const [course,setCourse]=useState<Course|null>(null),[loaded,setLoaded]=useState(false);
  useEffect(()=>{let current=true;getLearnerCourses().then(rows=>{if(current)setCourse(rows[0]||null);}).catch(()=>{if(current)setCourse(null);}).finally(()=>{if(current)setLoaded(true);});return()=>{current=false;};},[]);
  return <section id="courses" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-14 sm:px-6 sm:py-20"><p className="text-sm font-semibold text-[#1B4EA7]">YOUR FIRST PROJECT</p><h2 className="mt-3 text-3xl font-bold tracking-tight text-[#00177D]">Build Your First Website</h2>
    {!loaded?<p role="status" className="mt-6">Loading course…</p>:!course?<p className="mt-6">Course details are temporarily unavailable. Please try again.</p>:<div className="mt-8 grid items-center gap-8 rounded-3xl border border-blue-100 bg-white p-6 shadow-sm sm:p-10 md:grid-cols-2"><WebsiteExample/><div><p className="text-sm font-semibold text-[#1B4EA7]">Frontend Web Development · Module 1</p><h3 className="mt-3 text-2xl font-semibold text-slate-900">Turn your ideas into a webpage.</h3><p className="mt-4 text-base leading-7 text-slate-600">Learn to add headings, paragraphs, links and images with HTML. Watch each explanation in Nigerian Sign Language, then practise.</p><ul className="mt-5 flex flex-wrap gap-3 text-sm text-slate-700">{[`${course.lessonsCount} lessons`,'Nigerian Sign Language','Introductory HTML'].map(label=><li key={label} className="rounded-lg bg-blue-50 px-3 py-2">{label}</li>)}</ul><p className="mt-5 text-base font-semibold text-[#00177D]">{isFreeLaunchActive()?`Free until ${deadline}`:'Check course access details'}</p><Link href={`/student/courses/${course.id}`} className={`${action} mt-5 bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>Explore the Lessons<ArrowRight className="h-5 w-5" aria-hidden="true"/></Link></div></div>}
  </section>;
}

export function LaunchAccess() {
  const [free,setFree]=useState(false);useEffect(()=>setFree(isFreeLaunchActive()),[]);
  return <section id="pricing" className="mx-auto max-w-6xl px-5 pb-16 sm:px-6"><div className="rounded-3xl bg-[#00177D] p-7 text-white sm:p-10"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-center"><div><h2 className="text-2xl font-bold sm:text-3xl">{free?'Seven lessons. Free this December.':'Start with the introductory lesson.'}</h2><p className="mt-4 max-w-xl text-base leading-7 text-blue-100">{free?`Create an account and learn through ${deadline}, Nigerian time. This is a fixed free period, not one month from signup.`:'Check the course page for current access. Payment collection is not offered on this page.'}</p><p className="mt-4 flex items-center gap-2 text-sm"><Check className="h-5 w-5" aria-hidden="true"/>{free?'No payment required':'Free introductory lesson'}</p></div><Link href={signup} className={`${action} shrink-0 bg-white text-[#00177D] hover:bg-blue-50 focus-visible:outline-white`}>{free?'Start Learning Free':'Create an Account'}</Link></div></div></section>;
}
