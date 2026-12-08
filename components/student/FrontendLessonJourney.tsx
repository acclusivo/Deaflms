'use client';
import { useCallback, useState } from 'react';
import { Lesson } from '@/lib/types';
import { assessmentRequest } from '@/lib/assessments/client';
import { LessonJourney } from './LessonJourney';
import { LessonActivity } from './LessonActivity';
import { PurchaseInterest } from './PurchaseInterest';
import { VisualCodeLab } from './VisualCodeLab';

export function FrontendLessonJourney({ lesson, learnerId, nextId, exerciseIndex }: {
  lesson: Lesson; learnerId?: string; nextId: string | null; exerciseIndex: number;
}) {
  const [creation, setCreation] = useState<string>();
  const recordStart = useCallback(() => assessmentRequest('/api/activity', { lessonId: lesson.id, kind: 'started' }), [lesson.id]);
  const saveCompletion = useCallback(async () => {
    await recordStart();
    await assessmentRequest('/api/activity', { lessonId: lesson.id, kind: 'completed' });
  }, [recordStart, lesson.id]);
  const milestone = lesson.id === 'lesson-frontend-1' || lesson.id === 'lesson-frontend-7';
  return <LessonJourney lessonId={lesson.id} learnerId={learnerId} title={lesson.title}
    video={{ provider: 'mux', src: lesson.signVideoUrl, muxPlaybackId: lesson.muxPlaybackId,
      title: lesson.title, posterUrl: '', signLanguage: 'Nigerian Sign Language',
      durationSeconds: lesson.durationSeconds, reviewedBy: '', reviewStatus: 'approved' }}
    videoNotes={lesson.vocabularyItems?.length ? <details className="rounded-xl border border-slate-200 bg-white p-4"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-[#00177D]">Lesson vocabulary</summary><dl className="space-y-4 pt-3">{lesson.vocabularyItems.map(item => <div key={item.id}><dt className="font-semibold text-slate-900">{item.textWord}</dt><dd className="mt-1 text-sm leading-6 text-slate-600">{item.descriptionTips}</dd></div>)}</dl></details> : undefined}
    courseHref="/student/tracks/deaf-adult"
    nextHref={nextId ? `/student/lessons/${nextId}` : undefined}
    recordStart={recordStart} saveCompletion={saveCompletion}
    renderLab={onValidated => <VisualCodeLab initialExerciseIndex={exerciseIndex} hideExerciseSelector requireEdit onValidated={(passed, preview) => { onValidated(passed); setCreation(passed ? preview : undefined); }} draftKey={`deaflms:lab:${learnerId || 'guest'}:${lesson.id}`}/>}
    rewardPreview={creation ? <iframe title="Your completed practice creation" sandbox="" srcDoc={creation} className="h-56 w-full rounded-xl border border-slate-200 bg-white"/> : undefined}
    feedback={milestone ? <LessonActivity lessonId={lesson.id} feedbackOnly/> : undefined}
    survey={<PurchaseInterest completed standalone/>}
  />;
}
