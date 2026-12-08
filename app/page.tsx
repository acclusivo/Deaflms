'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { SignyAITutorModal } from '@/components/student/SignyAITutorModal';
import { HomeNavigation, LaunchAccess } from '@/components/home/LaunchHomepage';
import { CinematicHero, LearningJourney, InteractiveCourse, LearningBento, CinematicFooter } from '@/components/home/CinematicHomepage';
import { FREE_ACCESS_END, isFreeLaunchActive } from '@/lib/early-access-policy';
import { PartnersSection } from '@/components/home/PartnersSection';
import { PublicTraction } from '@/components/home/PublicTraction';

const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]';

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
        <CinematicHero />
        <LearningJourney />
        <InteractiveCourse />
        <LearningBento />
        <LaunchAccess />
        <PublicTraction />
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
      <CinematicFooter />
      <SignyAITutorModal />
    </div>
  );
}
