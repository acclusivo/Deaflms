'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Play, Code2, Check, ChevronDown } from 'lucide-react';
import { SignyAITutorModal } from '@/components/student/SignyAITutorModal';
import { HomeNavigation, LaunchHero, LaunchCourse, LaunchAccess } from '@/components/home/LaunchHomepage';
import { FREE_ACCESS_END, isFreeLaunchActive } from '@/lib/early-access-policy';
import { PartnersSection } from '@/components/home/PartnersSection';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]';
const steps = [
  { title: 'Watch', icon: Play, detail: 'See HTML explained in Nigerian Sign Language. Pause and replay when you need to.', example: 'Learn one idea at a time' },
  { title: 'Practise', icon: Code2, detail: 'Try the HTML from your lesson. Start with a heading, then add your own words.', example: '<h1>My first website</h1>' },
  { title: 'Achieve', icon: Check, detail: 'Finish a lesson, save your progress and move to the next one.', example: 'Build your skills, lesson by lesson' },
];

export default function LandingPage() {
  const [free, setFree] = useState(false);
  useEffect(() => { setFree(isFreeLaunchActive()); }, []);
  const deadline = new Date(Date.parse(FREE_ACCESS_END) - 1).toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'long', year: 'numeric' });
  const faqs = [
    { q: 'Do I need coding experience?', a: 'No. Start with the introductory HTML lesson and work through the lessons in order.' },
    { q: 'Which sign language will I see?', a: 'The seven available Frontend Web Development lessons use Nigerian Sign Language (NSL).' },
    { q: 'What can I learn for free?', a: free ? `All seven introductory lessons are free until ${deadline}, Nigeria time. Create an account to save your progress. No payment is required during this period.` : 'You can preview the introductory lesson. Check the course page for current access options before you enrol.' },
    { q: 'How do I get help?', a: <>Use the AI Tutor for a word explanation, or visit <Link href="/support" className={`underline underline-offset-4 ${focus}`}>Help</Link> for support with your account or lessons.</> },
  ];
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-[#00177D] selection:text-white">
      <HomeNavigation />
      <main id="home-main">
        <LaunchHero />
        <section id="how-it-works" aria-labelledby="learning-title" className="scroll-mt-24 border-y border-slate-200 bg-[#F5F7FC] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <p className="mb-3 text-sm font-semibold text-[#1B4EA7]">How you learn</p>
            <h2 id="learning-title" className="max-w-xl text-3xl font-bold tracking-tight text-[#00177D] sm:text-4xl">Watch. Practise. Make progress.</h2>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {steps.map(({ title, icon: Icon, detail, example }, index) => (
                <li key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_4px_rgba(0,23,125,0.03),0_12px_32px_rgba(0,23,125,0.04)]">
                  <div className="mb-8 flex items-center justify-between"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#1B4EA7]"><Icon aria-hidden="true" size={24} /></span><span aria-hidden="true" className="text-sm font-medium tabular-nums text-slate-500">0{index + 1}</span></div>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-3 leading-relaxed text-slate-600">{detail}</p>
                  <p className={`mt-6 border-t border-slate-100 pt-5 text-sm text-[#00177D] ${index === 1 ? 'font-mono' : 'font-medium'}`}>{example}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <LaunchCourse />
        <LaunchAccess />
        <PartnersSection />
        <section aria-labelledby="faq-title" className="mx-auto grid max-w-6xl gap-8 px-5 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1fr_2fr]">
          <div><p className="mb-3 text-sm font-semibold text-[#1B4EA7]">Before you start</p><h2 id="faq-title" className="text-3xl font-bold tracking-tight text-[#00177D]">Your questions</h2></div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map(({ q, a }) => (
              <details key={q} className="group">
                <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-5 text-base font-semibold [&::-webkit-details-marker]:hidden ${focus}`}>{q}<ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-[#1B4EA7] transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" /></summary>
                <div className="max-w-2xl pb-6 pr-6 leading-relaxed text-slate-600">{a}</div>
              </details>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 bg-slate-50 pb-28 pt-12">
        <div className="mx-auto max-w-6xl px-5 sm:px-6">
          <div className="grid gap-8 sm:grid-cols-2">
            <div><Link href="/" className={`inline-flex min-h-11 items-center text-xl font-bold ${focus}`}>Deaf<span className="text-[#1B4EA7]">LMS</span></Link><p className="mt-2 max-w-sm leading-relaxed text-slate-600">Learn technology in Nigerian Sign Language.</p></div>
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6">
              {[['Courses', '/#courses'], ['Help', '/support'], ['Accessibility', '/accessibility'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Sign In', '/login']].map(([label, href]) => <Link key={label} href={href} className={`flex min-h-11 items-center text-sm text-slate-700 transition-colors duration-200 hover:text-[#00177D] hover:underline ${focus}`}>{label}</Link>)}
            </nav>
          </div>
          <p className="mt-8 border-t border-slate-200 pt-6 text-sm text-slate-600">&copy; {new Date().getFullYear()} Acclusivo DeafLMS. All rights reserved.</p>
        </div>
      </footer>
      <SignyAITutorModal />
    </div>
  );
}
