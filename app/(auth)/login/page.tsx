'use client';

import React, { useState, Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getDashboardUrlForRole } from '@/lib/role-utils';
import { ChildLearnerVisualHero } from '@/components/auth/ChildLearnerVisualHero';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect');
  const roleParam = searchParams.get('role');

  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // If URL explicitly requests teacher role, redirect to dedicated teacher login portal
  useEffect(() => {
    if (roleParam === 'teacher') {
      router.replace('/teacher/login');
    }
  }, [roleParam, router]);

  const validateEmail = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Please enter your email address.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return '';
  };

  const validatePassword = (val: string): string => {
    if (!val) {
      return 'Please enter your password.';
    }
    return '';
  };

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (touched.email) {
      setErrors((prev) => ({ ...prev, email: validateEmail(val) }));
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(val) }));
    }
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({ email: true, password: true });

    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password);

    if (emailErr || pwdErr) {
      setErrors({ email: emailErr, password: pwdErr });
      if (emailErr) {
        emailRef.current?.focus();
      } else if (pwdErr) {
        passwordRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const result = await login('student', email.trim(), password);
      if (result.success) {
        const targetPath = redirectPath || getDashboardUrlForRole(result.role || 'student');
        router.push(targetPath);
      } else {
        setErrors({
          form:
            result.error && result.error.includes('pending administrator approval')
              ? result.error
              : 'Your email or password is incorrect. Please check your details and try again.',
        });
        passwordRef.current?.focus();
      }
    } catch {
      setErrors({
        form: 'Your email or password is incorrect. Please check your details and try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between text-[#1F2937]">
      {/* Top Simple Bar */}
      <header className="bg-white border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-2 interactive-target"
            aria-label="DeafLMS Home"
          >
            <span className="text-xl font-black tracking-tight text-[#00177D]">
              Deaf<span className="text-[#1B4EA7]">LMS</span>
            </span>
          </Link>

          <Link
            href="/"
            className="text-xs font-semibold text-[#64748B] hover:text-[#1F2937] transition"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Two-Column Experience */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-5xl bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px]">
          
          {/* LEFT SIDE: Single Clean Illustration */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <ChildLearnerVisualHero />
          </div>

          {/* RIGHT SIDE: Clean & Focused Sign-In Form */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-sm w-full mx-auto space-y-6">
              
              {/* Form Title & Short Subtitle */}
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">
                  Welcome back!
                </h2>
                <p className="text-sm text-[#64748B]">
                  Ready to keep learning?
                </p>
              </div>

              {/* Error Alert Banner */}
              {errors.form && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-xs font-medium flex items-start gap-2"
                >
                  <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                  <span>{errors.form}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                {/* Email Address */}
                <div className="space-y-1">
                  <label htmlFor="login-email" className="text-xs font-semibold text-[#334155]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      ref={emailRef}
                      id="login-email"
                      name="email"
                      type="email"
                      required
                      value={email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? 'login-email-error' : undefined}
                      placeholder="name@example.com"
                      autoComplete="email"
                      className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                        errors.email
                          ? 'border-red-400 bg-red-50/20 focus:border-red-500 focus:ring-red-100'
                          : 'border-[#CBD5E1] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/15 bg-white'
                      }`}
                    />
                  </div>
                  {errors.email && (
                    <p id="login-email-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label htmlFor="login-password" className="text-xs font-semibold text-[#334155]">
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-medium text-[#1B4EA7] hover:underline"
                    >
                      Forgot password?
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                    <input
                      ref={passwordRef}
                      id="login-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={handlePasswordBlur}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'login-password-error' : undefined}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                        errors.password
                          ? 'border-red-400 bg-red-50/20 focus:border-red-500 focus:ring-red-100'
                          : 'border-[#CBD5E1] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/15 bg-white'
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-[#1F2937] p-1 interactive-target"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <p id="login-password-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Action Button: "Sign In" */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting || isLoading}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-bold text-base transition shadow-sm flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
                  >
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>
                </div>
              </form>

              {/* Small link to sign-up */}
              <div className="text-center text-xs text-[#64748B] pt-2">
                New to DeafLMS?{' '}
                <Link href="/signup" className="font-semibold text-[#1B4EA7] hover:underline">
                  Create an account
                </Link>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-[#94A3B8]">
        DeafLMS by Acclusivo
      </footer>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
          <p className="text-xs font-semibold text-[#64748B]">Loading...</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
