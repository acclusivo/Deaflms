import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft, Lock, Eye, HeartHandshake, CheckCircle2, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/common/Navbar';

export const metadata = {
  title: 'Privacy Policy | DeafLMS',
  description: 'Child-safe, visual-first privacy standards for deaf learners and families.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-teal-700 selection:text-white">
      {/* Shared Navigation Header */}
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        <section className="rounded-2xl border border-slate-300 bg-white p-6 space-y-3" aria-labelledby="learning-data-heading"><h2 id="learning-data-heading" className="text-xl font-bold">Learning activity and feedback</h2><p>For signed-in learners, we record Module 1 lesson opens, learner-reported completions and dates to understand participation and improve learning. Optional feedback records ratings about registration, navigation and lesson clarity.</p><p>Administrators can review participation totals. Investor exports contain aggregate statistics, not your name, contact details, account identifier or a public testimonial. Feedback averages are withheld for groups smaller than five responses. Learning records are linked to your account and deleted when that account is deleted.</p></section>
        {/* Header Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Child-Safe &amp; DHH Family Protected</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
            Deaf LMS Privacy Policy
          </h1>
          <p className="text-sm text-slate-600 font-medium leading-relaxed">
            We believe accessible education requires unconditional privacy. This policy explains how Deaf LMS protects deaf learners, hearing parents, and educators under COPPA, NDPR, and international child data protection standards.
          </p>
        </div>

        {/* Highlight Banner: Zero Medical Collection */}
        <div className="p-5 rounded-3xl bg-indigo-50 border-2 border-indigo-200 text-indigo-950 flex items-start gap-4 shadow-sm">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-0.5">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-black text-indigo-900">Zero Collection of Medical or Audiological Records</h2>
            <p className="text-xs text-indigo-800 font-medium leading-relaxed">
              We never request, collect, or store audiological decibel tests, medical diagnoses, hearing aid/cochlear implant status, or clinical records during registration or curriculum learning. Your child’s medical privacy is absolute.
            </p>
          </div>
        </div>

        {/* Section Breakdown */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-8 text-slate-700 text-sm leading-relaxed">
          
          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold">1</span>
              Information We Collect &amp; Why
            </h2>
            <p>We practice strict data minimization and collect only what is necessary to personalize visual sign learning:</p>
            <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm font-medium text-slate-600">
              <li><strong>Account Credentials:</strong> Display name and email address for login verification and password recovery.</li>
              <li><strong>Parent/Guardian Verification:</strong> For learners under 13, registration is owned and verified by a parent, legal guardian, or certified school facilitator.</li>
              <li><strong>Learning Preferences:</strong> Selected sign language dialect (e.g. Nigerian Sign Language) and daily pace goal.</li>
              <li><strong>Curriculum Progress:</strong> Completed lesson markers, worksheet star scores, and touch-typing accuracy to resume learning safely.</li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold">2</span>
              Webcam &amp; Video Privacy
            </h2>
            <p>
              Our interactive typing games and computer literacy lessons teach video call etiquette and camera positioning for clear signing space.
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Local Browser Execution Only
              </div>
              <p>
                Any webcam preview used during student signing practice runs locally within the student&apos;s browser memory. Raw camera video is never transmitted to our servers or saved to databases.
              </p>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold">3</span>
              Zero Advertising &amp; Commercial Data Sales
            </h2>
            <p>
              Deaf LMS is an ad-free educational platform. We do not sell, rent, or monetize student or family profile information to third-party data brokers, ad networks, or behavioral targeting platforms.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-indigo-100 text-indigo-700 text-xs flex items-center justify-center font-bold">4</span>
              Data Retention &amp; Right to Erasure
            </h2>
            <p>
              Parents, guardians, and educators can inspect, export, or permanently delete student account data at any time by contacting our privacy coordinator or via the account settings panel. All records are purged within 30 business days upon request.
            </p>
          </section>

          <section className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-indigo-600" />
              Contact Our Accessibility &amp; Privacy Officer
            </h2>
            <p className="text-xs text-slate-600">
              If you have questions regarding student privacy, school institutional data agreements, or accessibility compliance:
            </p>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 space-y-1">
              <div>Email: <a href="mailto:privacy@acclusivo.com" className="text-teal-700 hover:underline">privacy@acclusivo.com</a></div>
              <div>Acclusivo • Tech Inclusion Enterprise Ltd, Abuja, Nigeria</div>
            </div>
          </section>

        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 px-4 text-center text-xs font-medium text-slate-500 space-y-2">
        <p className="text-slate-600 font-semibold">
          DeafLMS is a product of Acclusivo, owned by Tech Inclusion Enterprise Ltd, Abuja, Nigeria.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 text-slate-500">
          <span>&copy; 2026 Tech Inclusion Enterprise Ltd. All rights reserved.</span>
          <span>•</span>
          <Link href="/privacy" className="hover:text-teal-700 transition">Privacy Policy</Link>
          <span>•</span>
          <Link href="/terms" className="hover:text-teal-700 transition">Terms of Service</Link>
          <span>•</span>
          <Link href="/accessibility" className="hover:text-teal-700 transition">Accessibility</Link>
        </div>
      </footer>
    </div>
  );
}
