import React from 'react';
import { AdminLayoutWrapper } from './AdminLayoutWrapper';

export const metadata = {
  title: 'Admin Console | DeafLMS',
  description: 'School institutional administration, user roster management, and accessibility audit overview.',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminLayoutWrapper>{children}</AdminLayoutWrapper>;
}
