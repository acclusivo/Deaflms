'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getLearnerCourses, getStudentProgress } from '@/lib/api';
import { Course, StudentProgress } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Award,
  Star,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

export default function StudentAnalyticsPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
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
        } else {
          setProgress(allProgress);
        }
      } catch (err) {
        console.warn('Analytics load notice:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const completedList = progress.filter((p) => p.completed);
  const totalStars = user?.totalStars || completedList.reduce((sum, p) => sum + (p.starsEarned || 5), 0);

  // Group activity by day of the week (Mon - Sun)
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const activityByDay: Record<string, number> = {
    Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0,
  };

  progress.forEach((p) => {
    if (p.completedAt) {
      const date = new Date(p.completedAt);
      const dayIndex = (date.getDay() + 6) % 7; // Convert to Mon = 0, Sun = 6
      const dayName = daysOfWeek[dayIndex];
      if (dayName) {
        activityByDay[dayName] = (activityByDay[dayName] || 0) + 1;
      }
    }
  });

  const maxDaily = Math.max(1, ...Object.values(activityByDay));

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="space-y-1 pb-2 border-b border-[#E2E8F0]">
        <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
          Analytics
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] font-medium">
          A simple look at your learning journey, habits, and milestones.
        </p>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
          <div className="text-xs font-bold text-[#64748B]">My Learning</div>
          <div className="text-2xl font-black text-[#00177D]">{courses.length} Courses</div>
          <div className="text-[11px] text-[#087F8C] font-semibold">Available Tracks</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
          <div className="text-xs font-bold text-[#64748B]">Lessons Completed</div>
          <div className="text-2xl font-black text-[#00177D]">{completedList.length}</div>
          <div className="text-[11px] text-emerald-600 font-semibold">Finished Lessons</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
          <div className="text-xs font-bold text-[#64748B]">My Achievements</div>
          <div className="text-2xl font-black text-[#00177D]">{totalStars}</div>
          <div className="text-[11px] text-[#D97706] font-semibold">Stars Collected</div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-1">
          <div className="text-xs font-bold text-[#64748B]">Learning Habit</div>
          <div className="text-2xl font-black text-[#00177D]">
            {progress.length > 0 ? 'Active' : 'Getting Ready'}
          </div>
          <div className="text-[11px] text-[#64748B] font-medium">Visual Learner</div>
        </div>

      </div>

      {/* Visual Chart 1: Learning This Week */}
      <section className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-6" aria-labelledby="weekly-activity-heading">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 id="weekly-activity-heading" className="text-base sm:text-lg font-black text-[#00177D] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#1B4EA7]" />
              <span>Learning This Week</span>
            </h2>
            <p className="text-xs text-[#64748B]">
              Days you completed lessons and practiced sign vocabulary.
            </p>
          </div>

          <div className="text-xs font-bold text-[#087F8C] bg-[#E6F4F6] px-3 py-1 rounded-full">
            {progress.length} Activities Total
          </div>
        </div>

        {/* Child-Friendly Bar Visualization */}
        <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-4 items-end min-h-[160px] pb-2 border-b border-[#F1F5F9]">
          {daysOfWeek.map((day) => {
            const count = activityByDay[day] || 0;
            const heightPercent = Math.max(12, Math.round((count / maxDaily) * 100));

            return (
              <div key={day} className="flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[11px] font-bold text-[#64748B]">{count > 0 ? count : '-'}</span>
                <div className="w-full max-w-[40px] bg-[#F1F5F9] rounded-xl overflow-hidden h-28 flex items-end">
                  <div
                    className={`w-full rounded-xl transition-all duration-500 ${
                      count > 0 ? 'bg-gradient-to-t from-[#1B4EA7] to-[#00C2FF]' : 'bg-transparent'
                    }`}
                    style={{ height: `${count > 0 ? heightPercent : 0}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#1F2937]">{day}</span>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-[#64748B] text-center sm:text-left">
          💡 Consistent practice helps you remember signs and fingerspelling effortlessly!
        </p>
      </section>

      {/* Visual Chart 2: Course Progress & Category Distribution */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-labelledby="curriculum-distribution-heading">
        
        {/* Category Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-[#E2E8F0] shadow-xs space-y-4">
          <h2 id="curriculum-distribution-heading" className="text-base font-black text-[#00177D] flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[#1B4EA7]" />
            <span>Subject Learning Areas</span>
          </h2>

          <div className="space-y-3">
            {[
              { label: 'Reading & Literacy', count: 1, color: 'bg-emerald-500' },
              { label: 'Digital & Hardware Literacy', count: 1, color: 'bg-blue-500' },
              { label: 'Everyday Signs & Fingerspelling', count: 1, color: 'bg-amber-500' },
              { label: 'Vocational Web Track', count: 1, color: 'bg-indigo-500' },
            ].map((cat) => (
              <div key={cat.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#1F2937]">{cat.label}</span>
                  <span className="text-[#64748B]">{cat.count} Module</span>
                </div>
                <div className="w-full h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <div className={`h-full ${cat.color} rounded-full w-full`} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Encouraging Achievement Card */}
        <div className="bg-gradient-to-br from-[#00177D] to-[#1B4EA7] p-6 sm:p-8 rounded-3xl text-white shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-white/15 text-[#F4B942] flex items-center justify-center font-black">
              <Star className="w-5 h-5 fill-[#F4B942]" />
            </div>
            <h3 className="text-xl font-black text-white">
              Great learning effort, {user?.displayName ? user.displayName.split(' ')[0] : 'Learner'}!
            </h3>
            <p className="text-xs text-white/80 leading-relaxed">
              Every completed lesson adds to your knowledge and unlocks more interactive sign stories and games.
            </p>
          </div>

          <div>
            <Link
              href="/student/courses"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#00177D] font-bold text-xs hover:bg-[#F8FAFC] transition interactive-target"
            >
              <span>Explore More Lessons</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </section>

    </div>
  );
}
