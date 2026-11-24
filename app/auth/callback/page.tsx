'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { UserRole } from '@/lib/types';
import { canonicalRole, getDashboardUrlForRole } from '@/lib/role-utils';

function AuthCallbackContent() {
  const router = useRouter();
  const params = useSearchParams();
  const { completeMagicLinkLogin } = useAuth();
  const [message, setMessage] = useState('Verifying your authentication…');

  useEffect(() => {
    let active = true;

    const complete = async () => {
      const code = params.get('code');
      const type = params.get('type');

      // Check if hash contains recovery token: e.g. #type=recovery
      const isRecoveryFromHash =
        typeof window !== 'undefined' &&
        (window.location.hash.includes('type=recovery') || type === 'recovery');

      if (code) {
        const { supabase } = await import('@/lib/supabase/client');
        if (!supabase) {
          if (active) setMessage('Authentication service is currently unavailable.');
          return;
        }
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          if (active) {
            setMessage('This authentication link is invalid or has expired. Return to sign in.');
          }
          return;
        }
      }

      // If this is a password recovery flow, immediately redirect to /reset-password
      if (isRecoveryFromHash) {
        if (active) {
          router.replace('/reset-password');
        }
        return;
      }

      // Otherwise complete standard magic link or email sign-in
      const requested = canonicalRole(params.get('role') || undefined) as UserRole | undefined;
      const result = await completeMagicLinkLogin(requested);

      if (!active) return;

      if (result.success) {
        const redirect = params.get('redirect');
        router.replace(
          redirect?.startsWith('/') && !redirect.startsWith('//')
            ? redirect
            : getDashboardUrlForRole(result.role || 'student')
        );
      } else {
        setMessage(result.error || 'Authentication could not be completed.');
      }
    };

    void complete();

    return () => {
      active = false;
    };
  }, [completeMagicLinkLogin, params, router]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F5F7FC] p-6 text-[#1F2937]">
      <div
        role="status"
        aria-live="polite"
        className="max-w-md w-full rounded-2xl border border-[#E5EAF3] bg-white p-8 text-center text-sm font-semibold shadow-xs"
      >
        <p className="text-slate-800">{message}</p>
        <div className="mt-5">
          <a href="/login" className="text-[#1B4EA7] font-bold underline hover:text-[#00177D]">
            Return to sign in
          </a>
        </div>
      </div>
    </main>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center bg-[#F5F7FC] p-6 text-[#1F2937]">
          <div className="max-w-md w-full rounded-2xl border border-[#E5EAF3] bg-white p-8 text-center text-sm font-semibold shadow-xs">
            Verifying your authentication…
          </div>
        </main>
      }
    >
      <AuthCallbackContent />
    </Suspense>
  );
}
