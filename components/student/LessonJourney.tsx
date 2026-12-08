'use client';

import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Award, Check, Code2, MessageSquare, Play, RotateCcw } from 'lucide-react';
import { AccessibleSignVideoPlayer } from '@/components/common/AccessibleSignVideoPlayer';
import { AccessibleVideoSource } from '@/lib/types';
import { LessonAssessment } from './LessonAssessment';

type Props = {
  lessonId: string;
  learnerId?: string;
  title: string;
  video: AccessibleVideoSource;
  videoNotes?: ReactNode;
  courseHref: string;
  nextHref?: string;
  renderLab: (onValidated: (passed: boolean) => void) => ReactNode;
  saveCompletion: () => Promise<unknown>;
  recordStart: () => Promise<unknown>;
  feedback?: ReactNode;
  survey?: ReactNode;
  rewardPreview?: ReactNode;
};
const steps = [
  { label: 'Watch', title: 'Watch the signed lesson', Icon: Play },
  { label: 'Quiz', title: 'Check your understanding', Icon: Check },
  { label: 'Create', title: 'Make something of your own', Icon: Code2 },
  { label: 'Reward', title: 'Your builder stamp', Icon: Award },
];
const control = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D] disabled:opacity-50';

export function LessonJourney(props: Props) {
  const { lessonId, learnerId, title, video, videoNotes, courseHref, nextHref, renderLab, saveCompletion, recordStart, feedback, survey, rewardPreview } = props;
  const [step, setStep] = useState(0);
  const [unlocked, setUnlocked] = useState(0);
  const [ready, setReady] = useState(false);
  const [quizPassed, setQuizPassed] = useState(false);
  const [noQuiz, setNoQuiz] = useState(false);
  const [labPassed, setLabPassed] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [extra, setExtra] = useState<'feedback' | 'survey' | null>(null);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const heading = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const storageKey = `deaflms:journey:v1:${learnerId || 'guest'}:${lessonId}`;

  useEffect(() => {
    // A browser checkpoint is only navigation state, never an access entitlement or exam result.
    try {
      const checkpoint = Number(sessionStorage.getItem(storageKey));
      if (checkpoint >= 1 && checkpoint <= 2) { setStep(1); setUnlocked(1); }
    } catch { /* Learning still works when browser storage is unavailable. */ }
    setReady(true);
    void recordStart().catch(() => {});
  }, [storageKey, recordStart]);
  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(storageKey, String(Math.min(step, 2))); } catch { /* Optional checkpoint. */ }
    if (firstRender.current) { firstRender.current = false; return; }
    heading.current?.focus();
    heading.current?.scrollIntoView({ behavior: 'auto', block: 'start' });
  }, [step, extra, ready, storageKey]);

  const passed = useCallback(() => setQuizPassed(true), []);
  const unavailable = useCallback(() => setNoQuiz(true), []);
  const review = useCallback(() => setStep(0), []);
  function move(next: number) { setExtra(null); setError(''); setUnlocked(value => Math.max(value, next)); setStep(next); }
  function videoEnded() {
    setUnlocked(value => Math.max(value, 1));
    if (autoAdvance) move(1);
  }
  async function finish() {
    if (!labPassed || (!quizPassed && !noQuiz) || busy) return;
    setBusy(true); setError('');
    try { await saveCompletion(); setSaved(true); move(3); }
    catch (error) { setError(error instanceof Error ? error.message : 'Your progress could not be saved. Please retry.'); }
    finally { setBusy(false); }
  }

  return <main id="lesson-top" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-9 motion-reduce:[&_*]:animate-none motion-reduce:[&_*]:transition-none">
    <Link href={courseHref} className={`${control} -ml-5 text-slate-700`}><ArrowLeft size={18} aria-hidden="true"/>Back to course</Link>
    <header><p className="text-sm font-semibold tracking-wide text-[#1B4EA7]">YOUR LEARNING JOURNEY</p><h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#00177D] sm:text-3xl">{title}</h1></header>
    <nav aria-label="Lesson steps"><ol className="grid grid-cols-4 gap-2">{steps.map(({label,Icon},index) => <li key={label}><button disabled={index > unlocked || busy} aria-label={`Step ${index + 1}: ${label}`} aria-current={step === index ? 'step' : undefined} onClick={() => { setExtra(null); setStep(index); }} className={`flex h-full min-h-20 w-full flex-col items-center justify-center gap-2 rounded-xl border px-2 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D] ${step === index ? 'border-[#00177D] bg-[#00177D] text-white shadow-md' : index <= unlocked ? 'border-blue-200 bg-blue-50 text-[#00177D]' : 'border-slate-200 bg-white text-slate-500'}`}><Icon size={20} aria-hidden="true"/><span>{label}</span></button></li>)}</ol></nav>
    <div className="flex flex-wrap items-end justify-between gap-3"><h2 ref={heading} tabIndex={-1} className="scroll-mt-24 text-xl font-semibold text-slate-900 focus:outline-none">{extra === 'feedback' ? 'Tell us how it went' : extra === 'survey' ? 'Help shape what comes next' : steps[step].title}</h2><p role="status" className="text-sm text-slate-600">{extra ? 'Optional' : `Step ${step + 1} of 4`}</p></div>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">{error}</p>}

    {step === 0 && <section className="space-y-5">
      <p className="leading-7 text-slate-600">Watch at your own pace. The quiz opens when the video ends. You can return to the video at any time.</p>
      <AccessibleSignVideoPlayer source={video} showTitle={false} allowSimulatedPlayback={false} onEnded={videoEnded}/>
      {videoNotes}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><label className="flex min-h-11 items-center gap-3 text-sm text-slate-700"><input type="checkbox" checked={autoAdvance} onChange={event => setAutoAdvance(event.target.checked)} className="h-5 w-5 accent-[#00177D]"/>Open quiz automatically when the video ends</label><button onClick={() => move(1)} className={`${control} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>I'm ready for the quiz<ArrowRight size={18} aria-hidden="true"/></button></div>
      <p className="text-sm text-slate-500">Already watched, or having playback problems? Use the button to continue. This does not record the video as fully watched.</p>
    </section>}

    {unlocked >= 1 && <section hidden={step !== 1} aria-label="Quiz step" className="space-y-5">
      <LessonAssessment lessonId={lessonId} onPassed={passed} onReview={review} onUnavailable={unavailable}/>
      {noQuiz && <p className="rounded-xl border border-slate-200 p-5 text-slate-700">This lesson has no published quiz yet. You can continue to practice.</p>}
      {(quizPassed || noQuiz) && <div className="flex justify-end"><button onClick={() => move(2)} className={`${control} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>Continue to the code lab<ArrowRight size={18} aria-hidden="true"/></button></div>}
    </section>}

    {unlocked >= 2 && <section hidden={step !== 2} aria-label="Practice step" className="space-y-5">
      <p className="leading-7 text-slate-600">Change the example to make it yours. Select <strong>Run Code</strong> to check it and see your creation.</p>
      {renderLab(setLabPassed)}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"><p role="status" className="max-w-lg text-sm leading-6 text-slate-600">{labPassed ? 'Your practice check passed. Save this lesson to reveal your stamp.' : 'Make a change and pass the practice check to continue.'}</p><button disabled={!labPassed || busy} onClick={() => void finish()} className={`${control} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>{busy ? 'Saving progress…' : 'Finish and reveal my stamp'}<Award size={20} aria-hidden="true"/></button></div>
    </section>}

    {step === 3 && saved && !extra && <section className="overflow-hidden rounded-3xl border border-blue-200 bg-white shadow-[0_12px_40px_-20px_rgba(0,23,125,0.3)]">
      <div className="grid gap-8 p-6 sm:p-10 md:grid-cols-[180px_1fr] md:items-center"><div className="relative mx-auto flex h-40 w-40 items-center justify-center rounded-[2rem] border-2 border-[#00177D] bg-blue-50 text-[#00177D] motion-safe:animate-[pulse_1.2s_ease-in-out_1]"><Code2 size={64} strokeWidth={1.5} aria-hidden="true"/><span className="absolute -bottom-3 flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-[#00177D] text-white"><Check size={24} aria-hidden="true"/></span></div><div><p className="text-sm font-semibold uppercase tracking-wider text-[#1B4EA7]">Builder stamp earned</p><h3 className="mt-3 text-3xl font-semibold tracking-tight text-[#00177D]">You turned learning into practice.</h3><p className="mt-4 leading-7 text-slate-600">{title}</p><ul className="mt-5 flex flex-wrap gap-3 text-sm font-medium text-slate-700"><li className="rounded-lg bg-slate-100 px-3 py-2">{quizPassed ? 'Quiz passed' : 'Practice journey'}</li><li className="rounded-lg bg-slate-100 px-3 py-2">Code explored</li><li className="rounded-lg bg-slate-100 px-3 py-2">Completion saved</li></ul><p className="mt-4 text-xs leading-6 text-slate-500">A celebration of this practice session, not a qualification or certificate.</p></div></div>
      {rewardPreview && <div className="border-t border-slate-100 px-6 py-5 sm:px-10"><h4 className="mb-3 font-semibold text-[#00177D]">Made by you</h4>{rewardPreview}</div>}
      <div className="flex flex-wrap gap-3 border-t border-slate-100 bg-slate-50 p-6"><Link href={nextHref || courseHref} className={`${control} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>{nextHref ? 'Start the next lesson' : 'Return to my course'}<ArrowRight size={18} aria-hidden="true"/></Link><button onClick={() => setStep(0)} className={`${control} text-[#00177D]`}><RotateCcw size={18} aria-hidden="true"/>Revisit this lesson</button>{feedback && <button onClick={() => setExtra('feedback')} className={`${control} text-[#00177D]`}><MessageSquare size={18} aria-hidden="true"/>Give feedback</button>}{survey && <button onClick={() => setExtra('survey')} className={`${control} text-[#00177D]`}>Future access survey</button>}</div>
    </section>}
    {step === 3 && extra && <section className="space-y-5">{extra === 'feedback' ? feedback : survey}<button onClick={() => setExtra(null)} className={`${control} border border-blue-200 text-[#00177D]`}><ArrowLeft size={18} aria-hidden="true"/>Back to my stamp</button></section>}
  </main>;
}
