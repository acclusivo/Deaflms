import React from 'react';
import { PortalRouteGuard } from '@/components/auth/PortalRouteGuard';
import { SignyAITutorModal } from '@/components/student/SignyAITutorModal';
import { Navbar } from '@/components/common/Navbar';
import { StudentSidebar } from '@/components/student/StudentSidebar';

export const metadata = {
  title: 'Learner Portal | DeafLMS',
  description: 'Interactive visual sign language and digital literacy learning for deaf students.',
};

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return (
    <PortalRouteGuard allowedRole={['student', 'parent']}>
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col text-slate-900">
        <Navbar currentRole="student" />
        <div className="flex-1 flex flex-col md:flex-row">
          <StudentSidebar />
          <main className="flex-1 min-w-0 overflow-x-hidden">
            {children}
          </main>
        </div>
        <SignyAITutorModal />
      </div>
    </PortalRouteGuard>
  );
}
