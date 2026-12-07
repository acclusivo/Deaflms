'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Code, Sliders, Video, ChevronDown } from 'lucide-react';
import { SignyAITutorModal } from '@/components/student/SignyAITutorModal';
import { HomeNavigation, LaunchHero, LaunchCourse, LaunchAccess } from '@/components/home/LaunchHomepage';
import { PartnersSection } from '@/components/home/PartnersSection';


const FAQS = [
  {
    q: 'Do I need previous coding experience?',
    a: 'No. The Frontend Web Development course starts from absolute basics. Every concept is explained visually in Nigerian Sign Language with live code examples.',
  },
  {
    q: 'What can I learn for free?',
    a: 'Create an account to access the seven introductory Frontend Web Development lessons during the December 2026 free period. No payment is required.',
  },
  {
    q: 'Do I need to pay now?',
    a: 'Payments are paused. Create an account and start Frontend Web Development Module 1. All seven lessons are free through 31 December 2026.',
  },
  {
    q: 'Which sign language is used?',
    a: 'The available Frontend Web Development lessons use Nigerian Sign Language (NSL).',
  },
];

export default function LandingPage() {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const coursesRef = useRef<HTMLDivElement>(null);

  const scrollToCourses = () => {
    coursesRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 antialiased selection:bg-teal-700 selection:text-white">

      {/* 1. Shared Navigation Header */}
      <HomeNavigation />

      <main id="home-main" className="flex-1">

        <LaunchHero />

        {/* 3. Three Core Pillars (Clean & Human) */}
        <section id="how-it-works" className="py-16 border-b border-[#E5EAF3] bg-[#F5F7FC]">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
                Built specifically for visual learners.
              </h2>
              <p className="text-xs sm:text-sm text-[#64748B]">
                Most platforms simply put delayed captions over spoken video. DeafLMS is built around visual comprehension.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              <div className="bg-white p-6 rounded-2xl border border-[#E5EAF3] shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F0F4FA] text-[#1B4EA7] flex items-center justify-center font-bold">
                  <Video className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937]">Native Sign Instruction</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Every lesson is delivered by certified Deaf instructors in Nigerian Sign Language, with fingerspelled technical terms shown clearly on screen.
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#E5EAF3] shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F0F4FA] text-[#1B4EA7] flex items-center justify-center font-bold">
                  <Sliders className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937]">Motion Speed Controls</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Slow down any video to 0.5x or 0.75x to study rapid handshapes and technical signs without audio pitch distortion.
                </p>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-[#E5EAF3] shadow-xs space-y-3">
                <div className="w-10 h-10 rounded-xl bg-[#F0F4FA] text-[#1B4EA7] flex items-center justify-center font-bold">
                  <Code className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#1F2937]">In-Browser Code Lab</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  Write HTML and CSS in a split-screen editor right beside the signing instructor. No complex software installation required.
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* 4. Institutional Partners & Collaborators */}
        <PartnersSection />

        <div ref={coursesRef}><LaunchCourse /></div>
        <LaunchAccess />

        {/* 7. FAQs (Concise & Clear) */}
        <section className="py-12 max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-bold text-[#00177D]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-2.5">
            {FAQS.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div key={idx} className="bg-white rounded-xl border border-[#E5EAF3] overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`home-faq-${idx}`}
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="w-full p-4 text-left font-semibold text-xs sm:text-sm text-[#1F2937] flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F5F7FC]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div id={`home-faq-${idx}`} className="px-4 pb-4 text-sm text-[#64748B] leading-relaxed border-t border-[#E5EAF3] pt-2">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Safe AI Clarification Modal */}
        <SignyAITutorModal />

      </main>

      {/* 8. Clean Corporate Footer */}
      <footer className="bg-white border-t border-[#E5EAF3] py-10 text-xs text-[#64748B]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {/* <div className="w-6 h-6 rounded bg-[#00177D] text-white flex items-center justify-center font-bold text-xs">
                DL
              </div> */}
              <span className="font-bold text-[#1F2937] text-sm">Deaf<span className="text-[#1B4EA7]">LMS</span></span>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <button onClick={scrollToCourses} className="hover:text-[#1B4EA7] cursor-pointer">
                Courses
              </button>
              <a href="#partners" className="hover:text-[#1B4EA7] cursor-pointer">
                Partners
              </a>
              <Link href="/keyboard-trainer" className="hover:text-[#1B4EA7]">
                Keyboard Trainer
              </Link>
              <Link href="/login" className="hover:text-[#1B4EA7]">
                Sign In
              </Link>
            </div>
          </div>

          <div className="border-t border-[#E5EAF3] pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B] text-center sm:text-left">
            <p>&copy; {new Date().getFullYear()} Acclusivo DeafLMS. All rights reserved.</p>
            {/* <p>100% visual instruction in Nigerian Sign Language (NSL).</p> */}
          </div>
        </div>
      </footer>

    </div>
  );
}
