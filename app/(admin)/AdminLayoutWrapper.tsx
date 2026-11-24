'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { PortalRouteGuard } from '@/components/auth/PortalRouteGuard';
import { Navbar } from '@/components/common/Navbar';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

interface AdminLayoutWrapperProps {
  children: React.ReactNode;
}

export function AdminLayoutWrapper({ children }: AdminLayoutWrapperProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  // The dedicated admin login portal renders independently without the dashboard shell or route guard
  if (isLoginPage) {
    return <>{children}</>;
  }

  // All administrative console routes require server-verified admin credentials
  return (
    <PortalRouteGuard allowedRole="admin">
      <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
        <Navbar currentRole="admin" />
        <div className="flex-1 flex flex-col md:flex-row">
          <AdminSidebar />
          <div className="flex-1 min-w-0 overflow-x-hidden">
            {children}
          </div>
        </div>
      </div>
    </PortalRouteGuard>
  );
}
