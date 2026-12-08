'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, RotateCcw, BookOpen, ArrowRight } from 'lucide-react';
import { assessmentRequest } from '@/lib/assessments/client';
import { Assessment, AssessmentResult, buildPreview } from '@/lib/assessments/types';

export function LessonAssessment({ lessonId, onPassed, onReview, onUnavailable }: { lessonId: string; onPassed?: () => void; onReview?: () => void; onUnavailable?: () => void }) {
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | Record<string,string>>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const requestId = useRef<string | null>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);
  useEffect(() => { if (error) errorSummary.current?.focus(); }, [error]);
  useEffect(() => {
    let current = true;
    setLoading(true); setError(''); setAssessment(null); setAnswers({}); setResult(null); requestId.current = null;
    assessmentRequest(`/api/assessments?lesson=${encodeURIComponent(lessonId)}`).then(data => { if (current) setAssessment(data.assessment); }).catch(error => { if (current) setError(error.message); }).finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [lessonId,reload]);
  useEffect(() => { if (result) resultHeading.current?.focus(); }, [result]);
  useEffect(() => { if (assessment?.passed) onPassed?.(); }, [assessment?.passed, onPassed]);
  useEffect(() => { if (!loading && !assessment && !error) onUnavailable?.(); }, [loading, assessment, error, onUnavailable]);
  function update(id: string, answer: string | Record<string,string>) { requestId.current = null; setAnswers(previous => ({ ...previous, [id]: answer })); }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!assessment || busy) return;
    setBusy(true); setError('');
    requestId.current ||= crypto.randomUUID();
    try {
      const data = await assessmentRequest('/api/assessments', { assessmentId: assessment.id, requestId: requestId.current, answers });
      setResult(data.result); setAssessment(previous => previous ? { ...previous, passed: previous.passed || data.result.passed, attempts: previous.attempts + 1 } : previous);
    } catch (error) { setError(error instanceof Error ? error.message : 'Please retry.'); } finally { setBusy(false); }
  }
  if (!loading && !assessment && !error) return null;
  const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]';
  return <section aria-labelledby="assessment-title" className="[&_input:focus-visible]:outline [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-[#00177D] [&_select:focus-visible]:outline [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-[#00177D] motion-reduce:[&_*]:transition-none my-8 rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-8">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-[#1B4EA7]">PRACTICE & UNDERSTANDING</p><h2 id="assessment-title" className="mt-2 text-2xl font-semibold tracking-tight text-[#00177D]">Try what you learned</h2><p className="mt-3 max-w-2xl leading-7 text-slate-600">Take your time. You can try again as often as you need. Your assessment result is separate from your lesson completion.</p></div>{assessment?.passed && <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-800"><CheckCircle2 size={18} aria-hidden="true"/>Assessment passed</span>}</div>
    {loading && <p role="status" className="mt-5">Loading practice…</p>}
    {error && <div ref={errorSummary} tabIndex={-1} role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900"><p>{error}</p>{!assessment && <div className="mt-3 flex flex-wrap gap-3"><button className={button} onClick={() => setReload(value => value + 1)}>Try again</button><Link className={button} href={`/login?redirect=${encodeURIComponent(`/student/lessons/${lessonId}`)}`}>Sign in</Link></div>}</div>}
    {assessment && <form onSubmit={submit} className="mt-7 space-y-6">
      <p className="text-sm text-slate-600">{assessment.questions.length} activities · Pass with {assessment.passRequired} correct · No time limit</p>
      {assessment.questions.map((question,index) => {
        const feedback = result?.results.find(item => item.id === question.id);
        const values = typeof answers[question.id] === 'object' ? answers[question.id] as Record<string,string> : {};
        return <fieldset key={question.id} disabled={busy || !!result} className="min-w-0 rounded-xl border border-slate-200 p-4 sm:p-6">
          <legend className="max-w-full px-2 text-lg font-semibold text-slate-900">{index + 1}. {question.prompt}</legend>
          {question.type === 'choice' ? <div className="mt-2 grid gap-3">{question.options.map(option => <label key={option.id} className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors duration-200 ${answers[question.id] === option.id ? 'border-[#1B4EA7] bg-blue-50' : 'border-slate-200 hover:bg-slate-50'}`}><input type="radio" name={`assessment-${question.id}`} value={option.id} checked={answers[question.id] === option.id} onChange={() => update(question.id,option.id)} required className="mt-1 h-5 w-5 shrink-0 accent-[#00177D]"/><span className="break-words font-mono text-sm leading-7 text-slate-800">{option.label}</span></label>)}</div> : <div className="mt-3 grid gap-5 lg:grid-cols-2"><div className="space-y-4">{question.fields.map(field => <div key={field.id}><label htmlFor={`${question.id}-${field.id}`} className="mb-2 block font-medium text-slate-800">{field.label}</label>{field.kind === 'select' ? <select id={`${question.id}-${field.id}`} required value={values[field.id] || ''} onChange={event => update(question.id,{...values,[field.id]:event.target.value})} className="min-h-12 w-full rounded-lg border border-slate-400 bg-white px-3"><option value="">Choose…</option>{field.options?.map(option => <option key={option}>{option}</option>)}</select> : <input id={`${question.id}-${field.id}`} required maxLength={200} value={values[field.id] || ''} onChange={event => update(question.id,{...values,[field.id]:event.target.value})} className="min-h-12 w-full rounded-lg border border-slate-400 px-3" autoComplete="off"/>}</div>)}<pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-slate-900 p-4 text-sm leading-7 text-blue-100">{question.template.replace(/\{\{([a-zA-Z0-9_-]+)\}\}/g,(_,id) => values[id] || `[${id}]`)}</pre></div><div><p className="mb-2 text-sm font-semibold text-[#1B4EA7]">Your webpage preview</p><iframe title={`Webpage preview for activity ${index + 1}`} sandbox="" srcDoc={buildPreview(question.template,values)} className="h-56 w-full rounded-lg border border-slate-300 bg-white"/><p className="mt-2 text-xs leading-5 text-slate-600">Preview only. Links and scripts do not run.</p></div></div>}
          {feedback && <div className={`mt-4 rounded-lg border p-4 ${feedback.correct ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-amber-200 bg-amber-50 text-amber-950'}`}><p className="font-semibold">{feedback.correct ? 'Correct' : 'Keep practising'}</p><p className="mt-2 leading-7">{feedback.explanation}</p></div>}
        </fieldset>;
      })}
      {result ? <div className="rounded-xl border border-blue-200 bg-blue-50 p-5"><h3 ref={resultHeading} tabIndex={-1} className="text-xl font-semibold text-[#00177D]">{result.passed ? 'Assessment passed' : 'Your practice is saved'}: {result.score} of {result.total} correct</h3><p className="mt-2 leading-7 text-slate-700">{result.passed ? 'You can continue learning or practise again.' : 'Read the feedback, revisit the lesson, and try again when you are ready.'}</p><div className="mt-4 flex flex-wrap gap-3"><button type="button" className={`${button} bg-[#00177D] text-white hover:bg-[#1B4EA7]`} onClick={() => { setResult(null); setAnswers({}); requestId.current=null; }}><RotateCcw size={18} aria-hidden="true"/>Try again</button><a href="#lesson-top" onClick={onReview} className={`${button} border border-blue-300 text-[#00177D]`}><BookOpen size={18} aria-hidden="true"/>Review lesson</a></div></div> : <button type="submit" disabled={busy} className={`${button} bg-[#00177D] text-white hover:bg-[#1B4EA7] disabled:opacity-60`}>{busy ? 'Checking and saving…' : 'Check my answers'}<ArrowRight size={18} aria-hidden="true"/></button>}
    </form>}
  </section>;
}
