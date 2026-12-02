'use client';

import { isFreeLaunchActive } from '@/lib/early-access-policy';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getLearnerCourses, getStudentProgress, getUserEnrollments } from '@/lib/api';
import { Course, StudentProgress, CourseEnrollment } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  BookOpen,
  Play,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function MyCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [allCourses, allProgress] = await Promise.all([
          getLearnerCourses(),
          getStudentProgress(),
        ]);
        setCourses(allCourses);

        if (user?.id) {
          const userProgress = allProgress.filter(
            (p) => p.studentId === user.id || p.studentId === user.email
          );
          setProgress(userProgress.length > 0 ? userProgress : allProgress);

          const userEnrollments = await getUserEnrollments(user.id, user.email);
          setEnrollments(userEnrollments);
        } else {
          setProgress(allProgress);
        }
      } catch (err) {
        console.warn('Courses page load notice:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const enrolledIds = new Set([
    ...(user?.enrolledCourseIds || []),
    ...enrollments.map((e) => e.courseId),
  ]);

  const getLessonRoute = (courseId: string) => {
    if (courseId === 'course-reading-storybook-1') return '/student/storybook/storybook-clever-fox';
    if (courseId === 'course-digital-literacy-1') return '/student/lessons/lesson-hardware-1';
    if (courseId === 'course-frontend-web-1') return '/student/lessons/lesson-frontend-1';
    return `/student/courses/${courseId}`;
  };

  const completedCount = progress.filter((p) => p.completed).length;

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="space-y-1 pb-2 border-b border-[#E2E8F0]">
        <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
          My Courses
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] font-medium">
          Access your visual sign language courses, lessons, and practice materials.
        </p>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
          ))}
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => {
            const isEnrolled = enrolledIds.has(course.id) || course.isFreeTier || (Boolean(user) && course.id === 'course-frontend-web-1' && isFreeLaunchActive());
            const targetRoute = getLessonRoute(course.id);

            return (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-white/95 text-[10px] font-bold text-[#1F2937] shadow-xs">
                      {course.gradeLevel}
                    </div>
                    <div className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/75 text-white text-[10px] font-bold">
                      {(course.isFreeTier || (course.id === 'course-frontend-web-1' && isFreeLaunchActive())) ? 'Free this month' : `₦${course.priceNgn?.toLocaleString()}`}
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-5 space-y-3">
                    <div className="space-y-1">
                      <h2 className="font-bold text-[#1F2937] text-base leading-snug">
                        {course.title}
                      </h2>
                      <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#64748B] font-medium pt-1">
                      <span>{course.lessonsCount} Lessons</span>
                      <span>•</span>
                      <span>{course.durationMinutes} mins</span>
                      <span>•</span>
                      <span className="text-[#087F8C] font-semibold">{course.signLanguage}</span>
                    </div>

                    {/* Simple Progress Bar */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#64748B]">
                        <span>Progress</span>
                        <span>{isEnrolled ? (completedCount > 0 ? 'In Progress' : 'Ready') : 'Enrolment Required'}</span>
                      </div>
                      <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#1B4EA7] rounded-full"
                          style={{ width: isEnrolled ? `${Math.min(100, Math.max(10, completedCount * 25))}%` : '0%' }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="p-5 pt-0">
                  {isEnrolled ? (
                    <Link
                      href={targetRoute}
                      className="w-full py-3 px-4 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-bold text-xs transition flex items-center justify-center gap-2 interactive-target"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Continue Learning</span>
                    </Link>
                  ) : (
                    <Link
                      href={`/checkout?course=${course.id}`}
                      className="w-full py-3 px-4 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#1F2937] font-bold text-xs border border-[#CBD5E1] transition flex items-center justify-center gap-2 interactive-target"
                    >
                      <Lock className="w-3.5 h-3.5 text-[#64748B]" />
                      <span>Enroll in Course</span>
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-10 bg-white rounded-2xl border border-[#E2E8F0] text-center space-y-3">
          <BookOpen className="w-10 h-10 text-[#64748B] mx-auto" />
          <h2 className="text-base font-bold text-[#1F2937]">No courses found</h2>
          <p className="text-xs text-[#64748B]">Please check back soon for new curriculum.</p>
        </div>
      )}

    </div>
  );
}
