'use client';

import React, { useState, Suspense, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  GraduationCap,
  Briefcase,
  ArrowRight,
  Lock,
  Mail,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';
import { getDashboardUrlForRole } from '@/lib/role-utils';

type PublicPortalRole = 'individual' | 'adult_learner';

interface RoleOption {
  key: PublicPortalRole;
  mappedRole: UserRole;
  label: string;
  tagline: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  activeBg: string;
}

const PUBLIC_ROLES: RoleOption[] = [
  {
    key: 'individual',
    mappedRole: 'student',
    label: 'Individual',
    tagline: 'Foundational & Digital Learning',
    description:
      'For individual learners who want to access educational content, digital skills, foundational learning, and specialized courses in Nigerian Sign Language.',
    icon: GraduationCap,
    activeBg: 'bg-[#1B4EA7] text-white shadow-xs',
  },
  {
    key: 'adult_learner',
    mappedRole: 'parent',
    label: 'Adult Learner',
    tagline: 'Professional Growth & Skills',
    description:
      'For adults who want to improve their communication, digital skills, career readiness, and ongoing professional development.',
    icon: Briefcase,
    activeBg: 'bg-[#2E3C8B] text-white shadow-xs',
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get('redirect');
  const roleParam = searchParams.get('role');

  const { login, isLoading } = useAuth();

  const [selectedRoleKey, setSelectedRoleKey] = useState<PublicPortalRole>('individual');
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

  const activeOption = PUBLIC_ROLES.find((r) => r.key === selectedRoleKey) || PUBLIC_ROLES[0];

  const handleSelectRole = (key: PublicPortalRole) => {
    setSelectedRoleKey(key);
    setErrors((prev) => ({ ...prev, form: undefined }));
  };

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
      const result = await login(activeOption.mappedRole, email.trim(), password);
      if (result.success) {
        const targetPath = redirectPath || getDashboardUrlForRole(result.role || activeOption.mappedRole);
        router.push(targetPath);
      } else {
        // Enforce safe generic error message to prevent account enumeration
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
            href="/"
            className="text-xs font-bold text-[#64748B] hover:text-[#1F2937] transition"
          >
            ← Back to Home
          </Link>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
              Sign In to DeafLMS
            </h1>
            <p className="text-xs text-[#64748B] font-medium max-w-xs mx-auto">
              Select your learner profile below to access your courses and progress.
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E5EAF3] shadow-xs space-y-5">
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
              {/* Role Selection Tabs — 2 Public Learner Options */}
              <div className="space-y-2">
                <div
                  role="tablist"
                  aria-label="Portal Selection"
                  className="grid grid-cols-2 gap-2 p-1.5 bg-[#F5F7FC] rounded-2xl border border-[#E5EAF3]"
                >
                  {PUBLIC_ROLES.map((roleOpt) => {
                    const isSelected = selectedRoleKey === roleOpt.key;
                    const IconComponent = roleOpt.icon;

                    return (
                      <button
                        key={roleOpt.key}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => handleSelectRole(roleOpt.key)}
                        className={`min-h-[52px] py-2.5 px-3 text-xs font-black rounded-xl transition flex flex-col items-center justify-center gap-1 text-center interactive-target cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#1B4EA7] ${
                          isSelected ? roleOpt.activeBg : 'text-[#64748B] hover:text-[#1F2937] hover:bg-white/60'
                        }`}
                      >
                        <IconComponent className="w-4 h-4 shrink-0" />
                        <span className="leading-tight">{roleOpt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-1.5">
                <label htmlFor="login-email" className="text-xs font-bold text-[#1F2937]">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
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
                    className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1F2937] transition min-h-[44px] focus:outline-none focus:ring-2 ${
                      errors.email
                        ? 'border-red-400 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                        : 'border-[#E5EAF3] focus:border-[#1B4EA7] focus:ring-[#1B4EA7]/20'
                    }`}
                  />
                </div>
                {errors.email && (
                  <div
                    id="login-email-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                    <span>{errors.email}</span>
                  </div>
                )}
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="login-password" className="text-xs font-bold text-[#1F2937]">
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-xs font-bold text-[#1B4EA7] hover:underline focus:outline-none focus:ring-1 focus:ring-[#1B4EA7] rounded px-1"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3.5 top-3.5 pointer-events-none" />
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
                    id="login-password-error"
                    role="alert"
                    className="flex items-center gap-1.5 text-xs font-bold text-[#B91C1C] mt-1"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#B91C1C]" />
                    <span>{errors.password}</span>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting || isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-sm shadow-md transition flex items-center justify-center gap-2 interactive-target disabled:opacity-50 min-h-[44px] cursor-pointer"
              >
                <span>{submitting ? 'Signing In...' : `Sign In as ${activeOption.label}`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-2 text-center text-xs text-[#64748B] font-medium border-t border-[#E5EAF3]">
              Don&apos;t have an account yet?{' '}
              <Link href="/signup" className="font-bold text-[#1B4EA7] underline hover:text-[#00177D]">
                Register here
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm text-center">
            <span className="text-xs font-bold text-slate-500">Loading Secure Portal Login...</span>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
