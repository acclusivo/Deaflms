'use client';

import React, { useState, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  GraduationCap,
  Briefcase,
  ArrowRight,
  Lock,
  Mail,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';

type AccountCategory = 'individual' | 'adult_learner';

function SignUpContent() {
  const router = useRouter();
  const { signup, isLoading } = useAuth();

  // Public registration is strictly restricted to Individual and Adult Learner
  const [accountCategory, setAccountCategory] = useState<AccountCategory>('individual');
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

    // Mark all touched
    setTouched({
      displayName: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    // Run all validations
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

    // If any validation errors, focus first invalid field and stop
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
      // Map public account category to canonical database role:
      // 'individual' -> 'student', 'adult_learner' -> 'parent'
      const mappedRole: UserRole = accountCategory === 'adult_learner' ? 'parent' : 'student';

      const result = await signup(
        displayName.trim(),
        email.trim().toLowerCase(),
        mappedRole,
        password.trim(),
        '9-12' // Baseline default segment, calibrated in /onboarding
      );

      if (result.success) {
        if (result.needsEmailConfirmation) {
          setEmailConfirmationRequired(true);
        } else {
          router.push('/onboarding');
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
            href="/"
            className="text-xs font-bold text-[#64748B] hover:text-[#1F2937] transition"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Registration Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="max-w-lg w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
              Create an Account
            </h1>
            <p className="text-xs text-[#64748B] font-medium max-w-sm mx-auto">
              Join DeafLMS for visual sign lessons, foundational literacy, and self-paced progress tracking.
            </p>
          </div>

          {/* Registration Form Card */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5EAF3] shadow-xs space-y-5">
            {emailConfirmationRequired ? (
              <div role="status" aria-live="polite" className="space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium space-y-2">
                  <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Check your email to confirm your account.</span>
                  </div>
                  <p className="leading-relaxed">
                    We&apos;ve sent a verification link to <strong>{email.trim().toLowerCase()}</strong>. Please check your inbox and confirm your email to activate your account.
                  </p>
                  <p className="text-[11px] text-emerald-700">
                    If you don&apos;t see the email after a few minutes, check your spam or junk folder.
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
              <>
                {errors.form && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-[#B91C1C] text-xs font-bold flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                    <span>{errors.form}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Account Category Selector (Individual vs Adult Learner ONLY) */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-[#1F2937]">I am registering as:</label>
                    <div
                      role="tablist"
                      aria-label="Registration Role Selection"
                      className="grid grid-cols-2 gap-2 p-1.5 bg-[#F5F7FC] rounded-2xl border border-[#E5EAF3]"
                    >
                      {/* Option 1: Individual */}
                      <button
                        type="button"
                        role="tab"
                        id="tab-individual"
                        aria-selected={accountCategory === 'individual'}
                        aria-controls="panel-individual"
                        onClick={() => setAccountCategory('individual')}
                        className={`py-3 px-3 text-xs font-black rounded-xl transition flex flex-col items-center gap-1.5 text-center cursor-pointer interactive-target focus:outline-none focus:ring-2 focus:ring-[#1B4EA7] ${
                          accountCategory === 'individual'
                            ? 'bg-[#1B4EA7] text-white shadow-xs'
                            : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white/60'
                        }`}
                      >
                        <GraduationCap className="w-5 h-5 shrink-0" />
                        <span className="text-sm">Individual</span>
                        <span className="text-[10px] font-normal opacity-90 hidden sm:inline">
                          Children &amp; Learners
                        </span>
                      </button>

                      {/* Option 2: Adult Learner */}
                      <button
                        type="button"
                        role="tab"
                        id="tab-adult_learner"
                        aria-selected={accountCategory === 'adult_learner'}
                        aria-controls="panel-adult_learner"
                        onClick={() => setAccountCategory('adult_learner')}
                        className={`py-3 px-3 text-xs font-black rounded-xl transition flex flex-col items-center gap-1.5 text-center cursor-pointer interactive-target focus:outline-none focus:ring-2 focus:ring-[#2E3C8B] ${
                          accountCategory === 'adult_learner'
                            ? 'bg-[#2E3C8B] text-white shadow-xs'
                            : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white/60'
                        }`}
                      >
                        <Briefcase className="w-5 h-5 shrink-0" />
                        <span className="text-sm">Adult Learner</span>
                        <span className="text-[10px] font-normal opacity-90 hidden sm:inline">
                          Adults &amp; Professionals
                        </span>
                      </button>
                    </div>

                    {/* Role Description Helper */}
                    <div className="p-3.5 rounded-xl bg-[#F0F4FA] border border-[#D0DDF0] text-xs text-[#475569] font-medium leading-relaxed">
                      {accountCategory === 'individual' && (
                        <p>
                          <strong>Individual:</strong> For children and individual learners who want to access educational content, foundational sign literacy, and specialized courses.
                        </p>
                      )}
                      {accountCategory === 'adult_learner' && (
                        <p>
                          <strong>Adult Learner:</strong> For adults who want to improve their knowledge, digital skills, communication, and professional development.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label htmlFor="full-name" className="text-xs font-bold text-[#1F2937]">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        ref={displayNameRef}
                        id="full-name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        value={displayName}
                        onChange={handleDisplayNameChange}
                        onBlur={handleDisplayNameBlur}
                        aria-invalid={Boolean(errors.displayName)}
                        aria-describedby={errors.displayName ? 'full-name-error' : undefined}
                        placeholder="e.g. Amina Musa"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                          errors.displayName
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                            : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                        }`}
                      />
                    </div>
                    {errors.displayName && (
                      <div
                        id="full-name-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                        <span>{errors.displayName}</span>
                      </div>
                    )}
                  </div>

                  {/* Email Address */}
                  <div className="space-y-1.5">
                    <label htmlFor="signup-email" className="text-xs font-bold text-[#1F2937]">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        ref={emailRef}
                        id="signup-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        value={email}
                        onChange={handleEmailChange}
                        onBlur={handleEmailBlur}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'signup-email-error' : undefined}
                        placeholder="name@example.com"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                          errors.email
                            ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                            : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <div
                        id="signup-email-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                        <span>{errors.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Password */}
                  <div className="space-y-1.5">
                    <label htmlFor="signup-password" className="text-xs font-bold text-[#1F2937]">
                      Create Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        ref={passwordRef}
                        id="signup-password"
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={password}
                        onChange={handlePasswordChange}
                        onBlur={handlePasswordBlur}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? 'signup-password-error' : undefined}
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
                        id="signup-password-error"
                        role="alert"
                        className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                      >
                        <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                        <span>{errors.password}</span>
                      </div>
                    )}
                  </div>

                  {/* Confirm Password */}
                  <div className="space-y-1.5">
                    <label htmlFor="signup-confirm-password" className="text-xs font-bold text-[#1F2937]">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        ref={confirmPasswordRef}
                        id="signup-confirm-password"
                        name="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={handleConfirmPasswordChange}
                        onBlur={handleConfirmPasswordBlur}
                        aria-invalid={Boolean(errors.confirmPassword)}
                        aria-describedby={errors.confirmPassword ? 'signup-confirm-password-error' : undefined}
                        placeholder="Re-enter your password"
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
                        id="signup-confirm-password-error"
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
                    disabled={submitting || isLoading}
                    className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
                  >
                    <span>
                      {submitting
                        ? 'Creating Account...'
                        : accountCategory === 'adult_learner'
                        ? 'Create Adult Learner Account'
                        : 'Create Individual Account'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              </>
            )}

            {/* Navigation links */}
            <div className="pt-2 text-center text-xs text-[#64748B] font-medium space-y-2.5">
              <div>
                Already have an account?{' '}
                <Link href="/login" className="font-bold text-[#1B4EA7] underline hover:text-[#00177D]">
                  Sign in here
                </Link>
              </div>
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

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center">
          <p className="text-slate-700 font-bold text-sm">Loading registration...</p>
        </div>
      }
    >
      <SignUpContent />
    </Suspense>
  );
}
