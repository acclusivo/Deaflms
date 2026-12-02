'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { getLearnerCourses, getStudentProgress } from '@/lib/api';
import { Course, StudentProgress } from '@/lib/types';
import { useAuth } from '@/lib/auth-context';
import {
  Award,
  CheckCircle2,
  BookOpen,
  Star,
  Clock,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

export default function MyProgressPage() {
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
        console.warn('Progress load notice:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [user]);

  const completedList = progress.filter((p) => p.completed);
  const totalStars = user?.totalStars || completedList.reduce((sum, p) => sum + (p.starsEarned || 5), 0);
  const averageScore = progress.length > 0
    ? Math.round(progress.reduce((sum, p) => sum + (p.score || 100), 0) / progress.length)
    : 100;

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-fade-in">
      
      {/* Header */}
      <div className="space-y-1 pb-2 border-b border-[#E2E8F0]">
        <h1 className="text-2xl sm:text-3xl font-black text-[#00177D] tracking-tight">
          My Progress
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] font-medium">
          Track your completed lessons, practice quizzes, and stars earned.
        </p>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* Completed Lessons */}
        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Completed Lessons</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#00177D]">{completedList.length}</div>
          <p className="text-xs text-[#64748B]">Lessons finished with verified sign practice</p>
        </div>

        {/* Stars Earned */}
        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Total Stars</span>
            <div className="w-9 h-9 rounded-xl bg-[#FEF7E8] text-[#D97706] flex items-center justify-center">
              <Star className="w-5 h-5 fill-[#F4B942] text-[#F4B942]" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#00177D]">{totalStars}</div>
          <p className="text-xs text-[#64748B]">Earned from completing lessons &amp; quizzes</p>
        </div>

        {/* Quiz Accuracy */}
        <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#64748B]">Quiz Accuracy</span>
            <div className="w-9 h-9 rounded-xl bg-[#E6F4F6] text-[#087F8C] flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-[#00177D]">{averageScore}%</div>
          <p className="text-xs text-[#64748B]">Average score across interactive exercises</p>
        </div>

      </div>

      {/* Course Completion Breakdown */}
      <section className="space-y-4" aria-labelledby="course-breakdown-heading">
        <h2 id="course-breakdown-heading" className="text-lg sm:text-xl font-black text-[#00177D]">
          Course Completion
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {courses.slice(0, 4).map((course) => {
            const courseLessonsCompleted = Math.min(course.lessonsCount, completedList.length);
            const percentage = Math.round((courseLessonsCompleted / (course.lessonsCount || 1)) * 100);

            return (
              <div key={course.id} className="p-5 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#087F8C] px-2 py-0.5 rounded-md bg-[#E6F4F6]">
                      {course.gradeLevel}
                    </span>
                    <h3 className="font-bold text-sm text-[#1F2937] leading-snug">
                      {course.title}
                    </h3>
                  </div>
                  <span className="text-sm font-black text-[#00177D] shrink-0">{percentage}%</span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#1B4EA7] to-[#087F8C] rounded-full"
                      style={{ width: `${Math.max(5, percentage)}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#64748B]">
                    <span>{courseLessonsCompleted} of {course.lessonsCount} lessons</span>
                    <span>{percentage === 100 ? 'Completed' : 'In Progress'}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Detailed Activity & Quiz Records */}
      <section className="space-y-4" aria-labelledby="activity-history-heading">
        <h2 id="activity-history-heading" className="text-lg sm:text-xl font-black text-[#00177D]">
          Activity History
        </h2>

        {progress.length > 0 ? (
          <div className="bg-white rounded-2xl border border-[#E2E8F0] overflow-hidden divide-y divide-[#E2E8F0] shadow-xs">
            {progress.map((record) => (
              <div key={record.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-[#1F2937]">
                      {record.lessonId ? `Lesson: ${record.lessonId}` : 'Interactive Exercise'}
                    </h4>
                    <div className="text-[11px] text-[#64748B] flex items-center gap-2 pt-0.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(record.completedAt).toLocaleDateString()}</span>
                      <span>•</span>
                      <span>Score: {record.score}%</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF7E8] text-[#8F6010] text-xs font-black shrink-0">
                  <Star className="w-3.5 h-3.5 fill-[#F4B942] text-[#F4B942]" />
                  <span>+{record.starsEarned || 5}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-8 bg-white rounded-2xl border border-[#E2E8F0] text-center space-y-2">
            <Award className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <h3 className="text-sm font-bold text-[#1F2937]">No completed lessons yet</h3>
            <p className="text-xs text-[#64748B]">Complete your first lesson to see your learning history here!</p>
          </div>
        )}
      </section>

    </div>
  );
}
