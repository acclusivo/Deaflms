'use client';

import React, { useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Lock,
  Mail,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { ChildLearnerVisualHero } from '@/components/auth/ChildLearnerVisualHero';

function SignUpContent() {
  const router = useRouter();
  const params = useSearchParams();
  const campaign = params.get('course') === 'course-frontend-web-1' || params.get('campaign') === 'founding-50';
  const { signup, isLoading } = useAuth();

  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const [errors, setErrors] = useState<{
    displayName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
  }>({});

  const [touched, setTouched] = useState<{
    displayName?: boolean;
    email?: boolean;
    password?: boolean;
    confirmPassword?: boolean;
  }>({});

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [emailConfirmationRequired, setEmailConfirmationRequired] = useState<boolean>(false);

  const displayNameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  // Field Validation Helpers
  const validateDisplayName = (val: string): string => {
    if (!val || !val.trim()) {
      return 'Please enter your full name.';
    }
    return '';
  };

  const validateEmail = (val: string): string => {
    const trimmed = val.trim();
    if (!trimmed) {
      return 'Please enter a valid email address.';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmed)) {
      return 'Please enter a valid email address.';
    }
    return '';
  };

  const validatePassword = (val: string): string => {
    if (!val || val.length < 8) {
      return 'Your password must be at least 8 characters.';
    }
    return '';
  };

  const validateConfirmPassword = (confirmVal: string, passwordVal: string): string => {
    if (!confirmVal) {
      return 'Passwords do not match.';
    }
    if (confirmVal !== passwordVal) {
      return 'Passwords do not match.';
    }
    return '';
  };

  // Change Handlers
  const handleDisplayNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setDisplayName(val);
    if (touched.displayName) {
      setErrors((prev) => ({ ...prev, displayName: validateDisplayName(val) }));
    }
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
    if (touched.confirmPassword && confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(confirmPassword, val),
      }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setConfirmPassword(val);
    if (touched.confirmPassword) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateConfirmPassword(val, password),
      }));
    }
  };

  // Blur Handlers
  const handleDisplayNameBlur = () => {
    setTouched((prev) => ({ ...prev, displayName: true }));
    setErrors((prev) => ({ ...prev, displayName: validateDisplayName(displayName) }));
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    setErrors((prev) => ({ ...prev, email: validateEmail(email) }));
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  };

  const handleConfirmPasswordBlur = () => {
    setTouched((prev) => ({ ...prev, confirmPassword: true }));
    setErrors((prev) => ({
      ...prev,
      confirmPassword: validateConfirmPassword(confirmPassword, password),
    }));
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({
      displayName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    const nameErr = validateDisplayName(displayName);
    const emailErr = validateEmail(email);
    const pwdErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword, password);

    const newErrors = {
      displayName: nameErr,
      email: emailErr,
      password: pwdErr,
      confirmPassword: confirmErr,
    };

    setErrors(newErrors);

    if (nameErr) {
      displayNameRef.current?.focus();
      return;
    }
    if (emailErr) {
      emailRef.current?.focus();
      return;
    }
    if (pwdErr) {
      passwordRef.current?.focus();
      return;
    }
    if (confirmErr) {
      confirmPasswordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const result = await signup(
        displayName.trim(),
        email.trim().toLowerCase(),
        'student',
        password.trim(),
        campaign ? '18+' : '9-12'
      );

      if (result.success) {
        if (result.needsEmailConfirmation) {
          setEmailConfirmationRequired(true);
        } else {
          router.push(campaign ? '/student/lessons/lesson-frontend-1' : '/onboarding');
        }
      } else {
        const errorText = result.error || 'Registration could not be completed. Please try again.';
        setErrors({ form: errorText });
        if (errorText.toLowerCase().includes('email') || errorText.toLowerCase().includes('account')) {
          emailRef.current?.focus();
        }
      }
    } catch {
      setErrors({ form: 'An unexpected error occurred during registration. Please try again.' });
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

          {/* RIGHT SIDE: Clean & Focused Registration Form */}
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center bg-white">
            <div className="max-w-sm w-full mx-auto space-y-6">
              
              {/* Form Title & Short Subtitle */}
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-[#1F2937] tracking-tight">
                  {campaign ? 'Register your interest — create your account' : 'Create your account'}
                </h2>
                <p className="text-sm text-[#64748B]">
                  {campaign ? 'No waiting list. Create an account, confirm your email if prompted, and sign in to start Module 1.' : 'Let’s start learning!'}
                </p>
              </div>

              {/* Email Confirmation Screen (When Required) */}
              {emailConfirmationRequired ? (
                <div role="status" aria-live="polite" className="space-y-4 py-2">
                  <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium space-y-2">
                    <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Check your email</span>
                    </div>
                    <p className="leading-relaxed">
                      We sent a confirmation link to <strong>{email.trim().toLowerCase()}</strong>. Please click the link in your email to activate your account.
                    </p>
                  </div>

                  <Link
                    href="/login"
                    className="w-full py-3 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-semibold text-sm transition flex items-center justify-center gap-2 interactive-target min-h-[44px]"
                  >
                    <span>Sign In</span>
                  </Link>
                </div>
              ) : (
                <>
                  {/* Error Notification Banner */}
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
                    {/* Full Name */}
                    <div className="space-y-1">
                      <label htmlFor="child-name" className="text-xs font-semibold text-[#334155]">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          ref={displayNameRef}
                          id="child-name"
                          name="name"
                          type="text"
                          required
                          autoComplete="name"
                          value={displayName}
                          onChange={handleDisplayNameChange}
                          onBlur={handleDisplayNameBlur}
                          aria-invalid={Boolean(errors.displayName)}
                          aria-describedby={errors.displayName ? 'name-error' : undefined}
                          placeholder="e.g. Chidinma Musa"
                          className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                            errors.displayName
                              ? 'border-red-400 bg-red-50/20 focus:border-red-500 focus:ring-red-100'
                              : 'border-[#CBD5E1] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/15 bg-white'
                          }`}
                        />
                      </div>
                      {errors.displayName && (
                        <p id="name-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                          {errors.displayName}
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="space-y-1">
                      <label htmlFor="child-email" className="text-xs font-semibold text-[#334155]">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          ref={emailRef}
                          id="child-email"
                          name="email"
                          type="email"
                          required
                          autoComplete="email"
                          value={email}
                          onChange={handleEmailChange}
                          onBlur={handleEmailBlur}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'email-error' : undefined}
                          placeholder="name@example.com"
                          className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                            errors.email
                              ? 'border-red-400 bg-red-50/20 focus:border-red-500 focus:ring-red-100'
                              : 'border-[#CBD5E1] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/15 bg-white'
                          }`}
                        />
                      </div>
                      {errors.email && (
                        <p id="email-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    {/* Password */}
                    <div className="space-y-1">
                      <label htmlFor="child-password" className="text-xs font-semibold text-[#334155]">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          ref={passwordRef}
                          id="child-password"
                          name="password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={password}
                          onChange={handlePasswordChange}
                          onBlur={handlePasswordBlur}
                          aria-invalid={Boolean(errors.password)}
                          aria-describedby={errors.password ? 'password-error' : undefined}
                          placeholder="At least 8 characters"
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
                        <p id="password-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                          {errors.password}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password */}
                    <div className="space-y-1">
                      <label htmlFor="child-confirm-password" className="text-xs font-semibold text-[#334155]">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#94A3B8] absolute left-3.5 top-3 pointer-events-none" />
                        <input
                          ref={confirmPasswordRef}
                          id="child-confirm-password"
                          name="confirmPassword"
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          autoComplete="new-password"
                          value={confirmPassword}
                          onChange={handleConfirmPasswordChange}
                          onBlur={handleConfirmPasswordBlur}
                          aria-invalid={Boolean(errors.confirmPassword)}
                          aria-describedby={errors.confirmPassword ? 'confirm-error' : undefined}
                          placeholder="Re-enter your password"
                          className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                            errors.confirmPassword
                              ? 'border-red-400 bg-red-50/20 focus:border-red-500 focus:ring-red-100'
                              : 'border-[#CBD5E1] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/15 bg-white'
                          }`}
                        />
                        <button
                          type="button"
                          aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-2.5 text-[#94A3B8] hover:text-[#1F2937] p-1 interactive-target"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p id="confirm-error" role="alert" className="text-xs text-[#B91C1C] mt-0.5">
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>

                    {/* Action Button: "Create Account" */}
                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting || isLoading}
                        className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-bold text-base transition shadow-sm flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
                      >
                        {submitting ? 'Creating Account...' : 'Create Account'}
                      </button>
                    </div>
                  </form>
                </>
              )}

              {/* Small link to sign-in */}
              <div className="text-center text-xs text-[#64748B] pt-2">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-[#1B4EA7] hover:underline">
                  Sign In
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

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
          <p className="text-xs font-semibold text-[#64748B]">Loading...</p>
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}
