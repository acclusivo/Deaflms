'use client';

import React, { useState, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BookOpen,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  Building2,
  ChevronLeft,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

function TeacherLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/teacher/dashboard';
  const { login, isLoading, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in as teacher, redirect directly to teacher dashboard
  useEffect(() => {
    if (user && user.role === 'teacher') {
      router.replace(redirectPath);
    }
  }, [user, redirectPath, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      // Authenticate strictly with 'teacher' role expectation
      const result = await login('teacher', email, password);

      if (result.success) {
        if (result.role !== 'teacher') {
          setErrorMsg('Access Denied: Teacher or educator credentials required to enter Facilitator Studio.');
          setIsSubmitting(false);
          return;
        }
        router.push(redirectPath);
      } else {
        setErrorMsg(result.error || 'Invalid teacher credentials. Please verify your email and password.');
      }
    } catch {
      setErrorMsg('An unexpected error occurred during teacher authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemoTeacher = () => {
    setEmail('teacher@deaflms.org');
    setPassword('teacher123');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#1F2937] flex flex-col justify-between selection:bg-[#065A63] selection:text-white">
      {/* Top Header */}
      <header className="border-b border-[#D8E2ED] bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group interactive-target">
              <span className="text-xl font-black tracking-tight text-[#0F172A]">
                Deaf<span className="text-[#087F8C]">LMS</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-[#E6F4F6] text-[#065A63] border border-[#CCEEF1]">
              Teacher Studio
            </span>
          </div>

          <Link
            href="/"
            className="text-xs font-bold text-[#64748B] hover:text-[#0F172A] transition flex items-center gap-1.5 interactive-target"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-md w-full space-y-6">
          {/* Header Title & Icon */}
          <div className="text-center space-y-2.5">
            <div className="w-16 h-16 rounded-2xl bg-[#E6F4F6] border-2 border-[#CCEEF1] text-[#087F8C] flex items-center justify-center mx-auto shadow-sm">
              <BookOpen className="w-8 h-8" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-[#E6F4F6] text-[#065A63] text-[11px] font-black uppercase tracking-wider border border-[#CCEEF1] inline-block mb-1.5">
                Authorized Educator Access
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#0F172A] tracking-tight">
                Teacher &amp; Facilitator Studio
              </h1>
            </div>
            <p className="text-xs text-[#64748B] font-medium max-w-sm mx-auto leading-relaxed">
              Sign in with your verified educator credentials to access classroom curricula, student progress telemetry, and lesson tools.
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-white border border-[#D8E2ED] p-6 sm:p-8 rounded-3xl shadow-xl shadow-slate-200/50 space-y-5">
            {/* Error Message */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-start gap-2.5 animate-fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-black text-rose-900">Sign In Notice</div>
                  <div className="text-[11px] font-medium leading-relaxed">{errorMsg}</div>
                </div>
              </div>
            )}

            {/* Safeguarding & Institutional Notice */}
            <div className="p-3.5 rounded-2xl bg-[#F0FDF4] border border-[#DCFCE7] text-[11px] text-[#166534] leading-relaxed flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <span>
                <strong>Classroom Safeguarding:</strong> Teacher accounts are issued via school invitations or administrator approval. Public self-registration is disabled to safeguard learners.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Teacher Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2937] block">Educator Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="teacher@school.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-slate-400 focus:border-[#087F8C] focus:bg-white focus:ring-2 focus:ring-[#087F8C]/20 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#1F2937] block">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#F8FAFC] border border-[#CBD5E1] text-sm text-[#0F172A] placeholder-slate-400 focus:border-[#087F8C] focus:bg-white focus:ring-2 focus:ring-[#087F8C]/20 focus:outline-none transition font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-[#64748B] hover:text-[#0F172A] absolute right-3 top-2.5 transition interactive-target cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting || isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-[#087F8C] hover:bg-[#065A63] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 mt-2 cursor-pointer"
              >
                <span>{isSubmitting ? 'Authenticating Educator...' : 'Sign In to Facilitator Studio'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Fill Helper (Accessible for Evaluators/Mentors) */}
            <div className="pt-3 border-t border-[#E2E8F0] text-center space-y-2">
              <button
                type="button"
                onClick={handleFillDemoTeacher}
                className="text-xs font-bold text-[#087F8C] hover:text-[#065A63] underline transition cursor-pointer interactive-target"
              >
                Fill Verified Demo Teacher (teacher@deaflms.org)
              </button>

              <div className="pt-2 text-[11px] text-[#64748B] leading-relaxed">
                Looking to onboard your school or special education centre?{' '}
                <Link
                  href="/pricing"
                  className="font-bold text-[#065A63] underline hover:text-[#0F172A]"
                >
                  Explore School Pilot Licensing
                </Link>
                .
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-[#64748B] border-t border-[#E2E8F0] bg-white/50">
        DeafLMS Facilitator Studio • Classroom Safeguarding &amp; Accredited Educator Access
      </footer>
    </div>
  );
}

export default function TeacherLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center text-slate-600 font-bold text-sm">
          Loading Facilitator Studio Authentication...
        </div>
      }
    >
      <TeacherLoginContent />
    </Suspense>
  );
}
