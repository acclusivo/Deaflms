'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ShieldCheck,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  KeyRound,
  ChevronLeft,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/admin/dashboard';
  const { login, isLoading, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // If already logged in as administrator, automatically redirect
  React.useEffect(() => {
    if (user && user.role === 'admin') {
      router.replace(redirectPath);
    }
  }, [user, redirectPath, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsSubmitting(true);

    try {
      // Authenticate strictly with 'admin' role expectation
      const result = await login('admin', email, password);

      if (result.success) {
        // Double check user role is admin
        if (result.role !== 'admin') {
          setErrorMsg('Access Denied: Platform administrator credentials required.');
          setIsSubmitting(false);
          return;
        }
        router.push(redirectPath);
      } else {
        setErrorMsg(result.error || 'Invalid administrator credentials. Access denied.');
      }
    } catch {
      setErrorMsg('An unexpected error occurred during administrative authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemoAdmin = () => {
    setEmail('admin@deaflms.org');
    setPassword('admin123');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col justify-between selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navigation Bar */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group interactive-target">
              <span className="text-xl font-black tracking-tight text-white">
                Deaf<span className="text-amber-400">LMS</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
              Admin Portal
            </span>
          </div>

          <Link
            href="/"
            className="text-xs font-bold text-slate-400 hover:text-white transition flex items-center gap-1.5 interactive-target"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </header>

      {/* Main Authentication Card */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-md w-full space-y-6">
          {/* Header Title & Security Cue */}
          <div className="text-center space-y-2.5">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border-2 border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-950/40">
              <KeyRound className="w-8 h-8" />
            </div>
            <div>
              <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 text-[11px] font-black uppercase tracking-wider border border-amber-500/30 inline-block mb-1.5">
                Restricted Access
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                Institutional Administration
              </h1>
            </div>
            <p className="text-xs text-slate-400 font-medium max-w-sm mx-auto leading-relaxed">
              Sign in with authorized administrator credentials to manage platform telemetry, accredited educators, and curriculum audits.
            </p>
          </div>

          {/* Login Card */}
          <div className="bg-slate-900 border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-2xl shadow-black/50 space-y-5">
            {/* Error Message */}
            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-700/60 text-rose-200 text-xs font-bold flex items-start gap-2.5 animate-fade-in"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <div className="font-black text-rose-300">Access Denied</div>
                  <div className="text-[11px] font-medium leading-relaxed">{errorMsg}</div>
                </div>
              </div>
            )}

            {/* Security Warning Notice */}
            <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-[11px] text-amber-200/90 leading-relaxed flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>
                <strong>Zero-Trust Protocol:</strong> Only verified administrator accounts may access this portal. All sign-in attempts are monitored.
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Admin Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Administrator Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@deaflms.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 focus:outline-none transition"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 focus:outline-none transition font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-slate-500 hover:text-slate-300 absolute right-3 top-2.5 transition interactive-target"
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
                className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 mt-2 cursor-pointer"
              >
                <span>{isSubmitting ? 'Verifying Administrator...' : 'Authenticate Administrator'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Quick Demo Fill Helper (Accessible for Evaluators/Mentors) */}
            <div className="pt-3 border-t border-slate-800 text-center space-y-2">
              <button
                type="button"
                onClick={handleFillDemoAdmin}
                className="text-xs font-bold text-amber-400/90 hover:text-amber-300 underline transition cursor-pointer interactive-target"
              >
                Fill Verified Demo Admin Credentials (admin@deaflms.org)
              </button>
              <p className="text-[11px] text-slate-500 font-medium">
                Public self-registration is permanently disabled for administrative accounts.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-slate-500 border-t border-slate-900">
        DeafLMS Institutional Console • Strict Portal Isolation &amp; Zero-Trust RBAC
      </footer>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0F172A] flex items-center justify-center text-slate-400 font-bold text-sm">
          Loading Administrative Authentication...
        </div>
      }
    >
      <AdminLoginContent />
    </Suspense>
  );
}
