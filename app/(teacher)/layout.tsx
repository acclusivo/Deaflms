import React from 'react';
import { TeacherLayoutWrapper } from './TeacherLayoutWrapper';

export const metadata = {
  title: 'Facilitator Studio | DeafLMS',
  description: 'Classroom curriculum management, AI lesson co-pilot, and student progress tracking for deaf educators.',
};

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return <TeacherLayoutWrapper>{children}</TeacherLayoutWrapper>;
}
