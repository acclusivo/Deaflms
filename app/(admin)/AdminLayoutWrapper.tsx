'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { PortalRouteGuard } from '@/components/auth/PortalRouteGuard';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export function AdminLayoutWrapper({ children }: AdminLayoutWrapperProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const isLoginPage = pathname === '/admin/login';

  // The dedicated admin login portal renders independently without the dashboard shell or route guard
  if (isLoginPage) {
    return <>{children}</>;
  }

  // All administrative console routes require server-verified admin credentials
  return (
    <PortalRouteGuard allowedRole="admin">
      <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
        <a href="#admin-content" className="sr-only focus:not-sr-only focus:p-4 focus:bg-white focus:text-blue-900">Skip to main content</a>
        <header className="flex min-h-20 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3 sm:px-8"><Link href="/admin/dashboard" className="inline-flex min-h-11 items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"><span className="text-xl font-bold tracking-tight text-[#00177D]">DeafLMS</span><span className="border-l border-slate-300 pl-3 text-sm text-slate-600">Acclusivo</span></Link><div className="flex items-center gap-4 text-sm"><span className="hidden text-slate-600 sm:block">{user?.displayName || 'Administrator'}</span><button onClick={()=>{logout();window.location.assign('/admin/login');}} className="min-h-11 rounded-lg border border-slate-300 px-4 font-medium hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">Sign out</button></div></header>
        <div className="flex-1 flex flex-col md:flex-row">
          <AdminSidebar />
          <div id="admin-content" tabIndex={-1} className="flex-1 min-w-0 overflow-x-hidden">
            {children}
          </div>
        </div>
      </div>
    </PortalRouteGuard>
  );
}
