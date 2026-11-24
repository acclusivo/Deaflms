'use client';

import React, { useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

function ResetPasswordContent() {
  const router = useRouter();
  const { updatePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errors, setErrors] = useState<{ password?: string; confirmPassword?: string; form?: string }>({});
  const [touched, setTouched] = useState<{ password?: boolean; confirmPassword?: boolean }>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmPasswordRef = useRef<HTMLInputElement>(null);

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

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setPassword(val);
    if (touched.password) {
      setErrors((prev) => ({ ...prev, password: validatePassword(val) }));
    }
    if (touched.confirmPassword && confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword, val) }));
    }
  };

  const handleConfirmPasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setConfirmPassword(val);
    if (touched.confirmPassword) {
      setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(val, password) }));
    }
  };

  const handlePasswordBlur = () => {
    setTouched((prev) => ({ ...prev, password: true }));
    setErrors((prev) => ({ ...prev, password: validatePassword(password) }));
  };

  const handleConfirmPasswordBlur = () => {
    setTouched((prev) => ({ ...prev, confirmPassword: true }));
    setErrors((prev) => ({ ...prev, confirmPassword: validateConfirmPassword(confirmPassword, password) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ password: true, confirmPassword: true });

    const pwdErr = validatePassword(password);
    const confirmErr = validateConfirmPassword(confirmPassword, password);

    if (pwdErr || confirmErr) {
      setErrors({ password: pwdErr, confirmPassword: confirmErr });
      if (pwdErr) {
        passwordRef.current?.focus();
      } else if (confirmErr) {
        confirmPasswordRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const res = await updatePassword(password);
      if (res.success) {
        setSuccess(true);
      } else {
        setErrors({ form: res.error || 'Failed to update password. Your recovery link may have expired.' });
      }
    } catch {
      setErrors({ form: 'An unexpected error occurred while updating your password. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F7FC] flex flex-col justify-between text-[#1F2937]">
      {/* Header */}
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
              Set New Password
            </h1>
            <p className="text-xs text-[#64748B] font-medium max-w-xs mx-auto">
              Please enter your new password below. It must be at least 8 characters.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5EAF3] shadow-xs space-y-5">
            {success ? (
              <div role="status" aria-live="polite" className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Password Updated!</span>
                  </div>
                  <p className="leading-relaxed">
                    Your password has been successfully updated. You can now sign in with your new password.
                  </p>
                </div>

                <Link
                  href="/login"
                  className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target min-h-[44px]"
                >
                  <span>Go to Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {errors.form && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-xs font-bold flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    <span>{errors.form}</span>
                  </div>
                )}

                {/* New Password */}
                <div className="space-y-1.5">
                  <label htmlFor="new-password" className="text-xs font-bold text-[#1F2937]">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      ref={passwordRef}
                      id="new-password"
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={password}
                      onChange={handlePasswordChange}
                      onBlur={handlePasswordBlur}
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'new-password-error' : undefined}
                      placeholder="At least 8 characters"
                      className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                        errors.password
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                          : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3 text-[#64748B] hover:text-[#1F2937] focus:outline-none p-1"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.password && (
                    <div
                      id="new-password-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                      <span>{errors.password}</span>
                    </div>
                  )}
                </div>

                {/* Confirm New Password */}
                <div className="space-y-1.5">
                  <label htmlFor="confirm-password" className="text-xs font-bold text-[#1F2937]">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      ref={confirmPasswordRef}
                      id="confirm-password"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={handleConfirmPasswordChange}
                      onBlur={handleConfirmPasswordBlur}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      aria-describedby={errors.confirmPassword ? 'confirm-password-error' : undefined}
                      placeholder="Re-enter your new password"
                      className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                        errors.confirmPassword
                          ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                          : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                      }`}
                    />
                    <button
                      type="button"
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3.5 top-3 text-[#64748B] hover:text-[#1F2937] focus:outline-none p-1"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <div
                      id="confirm-password-error"
                      role="alert"
                      className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                      <span>{errors.confirmPassword}</span>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
                >
                  <span>{submitting ? 'Updating Password...' : 'Update Password'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            <div className="pt-2 text-center text-xs text-[#64748B] font-medium border-t border-[#E5EAF3]">
              Need help? Return to{' '}
              <Link href="/login" className="font-bold text-[#1B4EA7] underline hover:text-[#00177D]">
                Sign In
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

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-500">Loading password reset...</span>
          </div>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
