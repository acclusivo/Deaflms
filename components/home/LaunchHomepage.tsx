'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X, Check, Menu } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { FREE_ACCESS_END, isFreeLaunchActive } from '@/lib/early-access-policy';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]';
const action = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors duration-200 ${focus}`;
const signup = '/signup?course=course-frontend-web-1';
const deadline = new Date(Date.parse(FREE_ACCESS_END) - 1).toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'long', year: 'numeric' });

export function HomeNavigation() {
  const { user } = useAuth();
  const [open,setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [free, setFree] = useState(false);
  useEffect(() => setFree(isFreeLaunchActive()), []);
  const links = [['Home','/'],['Courses','#courses'],['How to Learn','#how-it-works'],['Help','/support']];
  return <header className="sticky top-3 z-30 mx-3 rounded-2xl border border-slate-200 bg-white/95 shadow-sm backdrop-blur-sm sm:mx-6">
    <a href="#home-main" className={`sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4 ${focus}`}>Skip to content</a>
    <div className="mx-auto flex min-h-20 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6">
      <Link href="/" aria-label="DeafLMS home" className={`inline-flex min-h-12 items-center text-xl font-black tracking-tight text-slate-900 ${focus}`}>Deaf<span className="text-[#1B4EA7]">LMS</span></Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">{links.map(([label,href])=><Link key={label} href={href} className={`${action} px-3 text-sm text-slate-700 hover:bg-blue-50`}>{label}</Link>)}</nav>
      <div className="hidden items-center gap-2 lg:flex"><Link href={user?'/student/courses/course-frontend-web-1':'/login'} className={`${action} text-[#00177D]`}>{user?'Continue Learning':'Sign In'}</Link><Link href={user?'/student/courses/course-frontend-web-1':signup} className={`${action} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>{free?'Start Learning Free':'Start Learning'}</Link></div>
      <button ref={menuButton} aria-label={open?'Close navigation':'Open navigation'} aria-expanded={open} aria-controls="home-menu" className={`${action} border border-slate-300 lg:hidden`} onClick={()=>setOpen(!open)}>{open?<X aria-hidden="true"/>:<Menu aria-hidden="true"/>}</button>
    </div>
    {open&&<nav id="home-menu" aria-label="Mobile navigation" className="grid gap-1 border-t border-slate-200 px-5 pb-5 lg:hidden" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);menuButton.current?.focus();}}}>{links.map(([label,href])=><Link onClick={()=>setOpen(false)} className={`${action} justify-start text-slate-800`} href={href} key={label}>{label}</Link>)}<Link href={user?'/student/courses/course-frontend-web-1':'/login'} className={`${action} justify-start`}>{user?'Continue Learning':'Sign In'}</Link><Link href={user?'/student/courses/course-frontend-web-1':signup} className={`${action} bg-[#00177D] text-white`}>{free?'Start Learning Free':'Start Learning'}</Link></nav>}
  </header>;
}

export function LaunchAccess() {
  const [free,setFree]=useState(false);useEffect(()=>setFree(isFreeLaunchActive()),[]);
  return <section id="pricing" className="mx-auto max-w-6xl px-5 pb-16 sm:px-6"><div className="rounded-3xl bg-[#00177D] p-7 text-white sm:p-10"><div className="flex flex-col justify-between gap-6 md:flex-row md:items-center"><div><h2 className="text-2xl font-bold sm:text-3xl">{free?'Seven lessons. Free this December.':'Start with the introductory lesson.'}</h2><p className="mt-4 max-w-xl text-base leading-7 text-blue-100">{free?`Create an account and learn through ${deadline}, Nigerian time. This is a fixed free period, not one month from signup.`:'Check the course page for current access. Payment collection is not offered on this page.'}</p><p className="mt-4 flex items-center gap-2 text-sm"><Check className="h-5 w-5" aria-hidden="true"/>{free?'No payment required':'Free introductory lesson'}</p></div><Link href={signup} className={`${action} shrink-0 bg-white text-[#00177D] hover:bg-blue-50 focus-visible:outline-white`}>{free?'Start Learning Free':'Create an Account'}</Link></div></div></section>;
}
