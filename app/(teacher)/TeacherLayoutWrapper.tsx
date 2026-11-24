'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { PortalRouteGuard } from '@/components/auth/PortalRouteGuard';
import { Navbar } from '@/components/common/Navbar';

interface TeacherLayoutWrapperProps {
  children: React.ReactNode;
}

export function TeacherLayoutWrapper({ children }: TeacherLayoutWrapperProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/teacher/login';

  // The dedicated teacher login portal renders independently without the dashboard shell or route guard
  if (isLoginPage) {
    return <>{children}</>;
  }

  // All teacher studio portal routes require verified teacher credentials
  return (
    <PortalRouteGuard allowedRole="teacher">
      <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 selection:bg-teal-700 selection:text-white">
        <Navbar currentRole="teacher" />
        <div className="flex-1 flex flex-col">
          {children}
        </div>
      </div>
    </PortalRouteGuard>
  );
}
