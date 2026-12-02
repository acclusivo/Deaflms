'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getLearnerCourses, getStudentProgress, getUserEnrollments } from '@/lib/api';
import { Course, StudentProgress, CourseEnrollment } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  Play,
  BookOpen,
  Award,
  ArrowRight,
  Star,
  CheckCircle2,
  Clock,
  Sparkles,
  Compass,
} from 'lucide-react';

export default function StudentDashboardPage() {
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
          // If no specific match for this user, display any progress recorded for their session
          setProgress(userProgress.length > 0 ? userProgress : allProgress);

          const userEnrollments = await getUserEnrollments(user.id, user.email);
          setEnrollments(userEnrollments);
        } else {
          setProgress(allProgress);
        }
      } catch (err) {
        console.warn('Dashboard data load notice:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  // Determine enrolled courses
  const enrolledIds = new Set([
    ...(user?.enrolledCourseIds || []),
    ...enrollments.map((e) => e.courseId),
  ]);

  // If user has explicit enrolled courses, use those; otherwise provide child-age foundational courses
  const enrolledCourses = courses.filter((c) => enrolledIds.has(c.id));
  const activeCourses = enrolledCourses.length > 0 ? enrolledCourses : courses.slice(0, 2);

  // Next active lesson to continue
  const continueCourse = activeCourses[0] || courses[0];
  const completedLessonsCount = progress.filter((p) => p.completed).length;

  const getLessonRoute = (courseId?: string) => {
    if (courseId === 'course-reading-storybook-1') return '/student/storybook/storybook-clever-fox';
    if (courseId === 'course-digital-literacy-1') return '/student/lessons/lesson-hardware-1';
    if (courseId === 'course-frontend-web-1') return '/student/lessons/lesson-frontend-1';
    return '/student/courses';
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      
      {/* 1. Welcoming Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#E2E8F0]">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
            Hello, {user?.displayName || 'Learner'}!
          </h1>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium">
            Welcome to your visual learning space. Ready for today&apos;s lesson?
          </p>
        </div>

        {/* Real Star Count Badge */}
        <div className="flex items-center gap-2 self-start sm:self-auto px-4 py-2 rounded-2xl bg-[#FEF7E8] border border-[#F4B942]/50 text-[#8F6010] shadow-xs">
          <Star className="w-5 h-5 fill-[#F4B942] text-[#F4B942]" />
          <div>
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#A16207]">Stars Earned</div>
            <div className="text-base font-black leading-none text-[#854D0E]">
              {user?.totalStars !== undefined ? user.totalStars : 15} Stars
            </div>
          </div>
        </div>
      </div>

      {/* 2. Prominent Continue Learning Section */}
      {continueCourse && (
        <section aria-labelledby="continue-learning-heading">
          <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all overflow-hidden grid grid-cols-1 md:grid-cols-12">
            
            {/* Visual Course Thumbnail */}
            <div className="md:col-span-5 relative aspect-video md:aspect-auto w-full bg-slate-100 min-h-[220px]">
              <img
                src={continueCourse.thumbnailUrl}
                alt={continueCourse.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#00177D] font-black text-[11px] shadow-xs">
                {continueCourse.gradeLevel}
              </div>
            </div>

            {/* Course Details & Continue Button */}
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087F8C]">
                  <Sparkles className="w-4 h-4 text-[#087F8C]" />
                  <span>Next Available Lesson</span>
                </div>
                <h2 id="continue-learning-heading" className="text-xl sm:text-2xl font-black text-[#1F2937] leading-snug">
                  {continueCourse.title}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] font-medium line-clamp-2 leading-relaxed">
                  {continueCourse.description}
                </p>
              </div>

              {/* Progress Bar & Action */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs font-bold text-[#64748B]">
                  <span>Lesson Progress</span>
                  <span>{completedLessonsCount > 0 ? `${completedLessonsCount} completed` : 'Just started'}</span>
                </div>
                <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#1B4EA7] to-[#087F8C] rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(15, (completedLessonsCount / (continueCourse.lessonsCount || 1)) * 100))}%` }}
                  />
                </div>

                <div className="pt-2">
                  <Link
                    href={getLessonRoute(continueCourse.id)}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-bold text-sm shadow-sm transition-all interactive-target"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>Continue Learning</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

            </div>
          </div>
        </section>
      )}

      {/* 3. Learning Progress Summary Cards */}
      <section aria-label="Learning Progress Overview">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          
          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B]">Lessons Completed</span>
              <div className="w-8 h-8 rounded-lg bg-[#E6F4F6] text-[#087F8C] flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[#00177D]">{completedLessonsCount}</div>
            <div className="text-[11px] text-[#64748B] font-medium">Recorded in your profile</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B]">Active Courses</span>
              <div className="w-8 h-8 rounded-lg bg-[#F0F5FC] text-[#1B4EA7] flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[#00177D]">{activeCourses.length}</div>
            <div className="text-[11px] text-[#64748B] font-medium">Curriculum available to learn</div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#64748B]">Achievements</span>
              <div className="w-8 h-8 rounded-lg bg-[#FEF7E8] text-[#D97706] flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-[#00177D]">
              {completedLessonsCount > 0 ? 'Explorer Badge' : 'Beginner'}
            </div>
            <div className="text-[11px] text-[#64748B] font-medium">Keep learning to unlock more</div>
          </div>

        </div>
      </section>

      {/* 4. Enrolled Courses Section */}
      <section className="space-y-4" aria-labelledby="enrolled-courses-heading">
        <div className="flex items-center justify-between">
          <h2 id="enrolled-courses-heading" className="text-lg sm:text-xl font-black text-[#00177D]">
            My Courses
          </h2>
          <Link
            href="/student/courses"
            className="text-xs font-bold text-[#1B4EA7] hover:underline flex items-center gap-1"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {activeCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeCourses.map((course) => (
              <div
                key={course.id}
                className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden shadow-xs hover:shadow-sm transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md bg-white/95 text-[10px] font-bold text-[#1F2937] shadow-xs">
                      {course.gradeLevel}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-[#1F2937] text-sm leading-snug">
                      {course.title}
                    </h3>
                    <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                    <div className="text-[11px] text-[#64748B] flex items-center gap-2 pt-1 font-medium">
                      <span>{course.lessonsCount} Lessons</span>
                      <span>•</span>
                      <span>{course.durationMinutes} mins</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <Link
                    href={getLessonRoute(course.id)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#F0F5FC] hover:bg-[#E2E8F0] text-[#00177D] font-bold text-xs transition flex items-center justify-center gap-1.5 interactive-target"
                  >
                    <span>Open Lessons</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-2xl border border-[#E2E8F0] text-center space-y-3">
            <Compass className="w-10 h-10 text-[#64748B] mx-auto" />
            <h3 className="text-base font-bold text-[#1F2937]">No enrolled courses yet</h3>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              Explore available visual sign language courses and start your learning adventure.
            </p>
            <Link
              href="/student/courses"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1B4EA7] text-white text-xs font-bold"
            >
              <span>Explore Courses</span>
            </Link>
          </div>
        )}
      </section>

      {/* 5. Recent Learning Activity */}
      {progress.length > 0 && (
        <section className="space-y-3" aria-labelledby="recent-activity-heading">
          <h2 id="recent-activity-heading" className="text-base sm:text-lg font-black text-[#00177D]">
            Recent Learning Activity
          </h2>
          <div className="bg-white rounded-2xl border border-[#E2E8F0] divide-y divide-[#E2E8F0] overflow-hidden">
            {progress.slice(0, 3).map((item) => (
              <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#1F2937]">
                      {item.lessonId ? `Completed lesson: ${item.lessonId}` : 'Completed interactive activity'}
                    </div>
                    <div className="text-[11px] text-[#64748B] flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(item.completedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 text-xs font-bold text-[#D97706] shrink-0">
                  <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
                  <span>+{item.starsEarned || 5} Stars</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
