'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, ChevronLeft, KeyRound } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const emailInputRef = useRef<HTMLInputElement>(null);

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

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    if (touched) {
      setEmailError(validateEmail(val));
    }
  };

  const handleEmailBlur = () => {
    setTouched(true);
    setEmailError(validateEmail(email));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    const error = validateEmail(email);
    if (error) {
      setEmailError(error);
      emailInputRef.current?.focus();
      return;
    }

    setSubmitting(true);
    setEmailError('');

    try {
      await resetPassword(email);
      setSubmitted(true);
    } catch {
      // Always show generic message to avoid email enumeration
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FC] flex flex-col justify-between text-[#1F2937]">
      {/* Top Header */}
      <header className="bg-white border-b border-[#E5EAF3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 interactive-target" aria-label="DeafLMS Home">
            <span className="text-xl font-black tracking-tight text-[#1F2937]">
              Deaf<span className="text-[#1B4EA7]">LMS</span>
            </span>
          </Link>

          <Link
            href="/login"
            className="text-xs font-bold text-[#64748B] hover:text-[#1F2937] transition flex items-center gap-1.5 interactive-target"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-[#E9F0FD] text-[#1B4EA7] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
              Reset Your Password
            </h1>
            <p className="text-xs text-[#64748B] font-medium max-w-xs mx-auto">
              Enter the email address registered with your account and we will send you password reset instructions.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5EAF3] shadow-xs space-y-5">
            {submitted ? (
              <div
                role="status"
                aria-live="polite"
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Instructions Sent</span>
                  </div>
                  <p className="leading-relaxed">
                    If an account exists for this email, you will receive password reset instructions shortly.
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    Be sure to check your spam or junk folder if the message does not appear in your inbox within a few minutes.
                  </p>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <Link
                    href="/login"
                    className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target min-h-[44px]"
                  >
                    <span>Return to Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setEmail('');
                      setTouched(false);
                    }}
                    className="text-xs font-bold text-[#64748B] hover:text-[#1F2937] py-2 text-center transition"
                  >
                    Send to a different email
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Email Address */}
                <div className="space-y-1.5">
                  <label htmlFor="recovery-email" className="text-xs font-bold text-[#1F2937]">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      ref={emailInputRef}
                      id="recovery-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      aria-invalid={Boolean(emailError)}
                      aria-describedby={emailError ? 'recovery-email-error' : undefined}
                      placeholder="name@example.com"
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                        emailError
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                          : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                      }`}
                    />
                  </div>
                  {emailError && (
                    <div
                      id="recovery-email-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                      <span>{emailError}</span>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
                >
                  <span>{submitting ? 'Sending Instructions...' : 'Send Reset Link'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="pt-2 text-center text-xs text-[#64748B] font-medium border-t border-[#E5EAF3]">
              Remember your password?{' '}
              <Link href="/login" className="font-bold text-[#1B4EA7] underline hover:text-[#00177D]">
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-xs text-[#64748B]">
        DeafLMS by Acclusivo • Accessible Learning Platform
      </footer>
    </div>
  );
}
