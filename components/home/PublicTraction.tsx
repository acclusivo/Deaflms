'use client';

import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

type Metrics = { verified_accounts: number; started_learning: number | null; lesson_completions: number | null; since: string; through: string };
const date = (value: string) => new Date(`${value}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });

export function PublicTraction() {
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/traction/public', { signal: controller.signal }).then(async response => {
      if (!response.ok) return;
      const body = await response.json();
      if (!controller.signal.aborted) setMetrics(body.metrics || null);
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  if (!metrics) return null;
  const measures = [
    { value: metrics.verified_accounts, label: 'Verified accounts', detail: 'Email-confirmed learner and guardian accounts.' },
    { value: metrics.started_learning, label: 'Started learning', detail: 'Distinct accounts that started a Module 1 lesson.' },
    { value: metrics.lesson_completions, label: 'Lessons completed', detail: 'Each lesson counts once per account.' },
  ].filter(measure => measure.value !== null);
  return <section aria-labelledby="public-traction-title" className="border-y border-blue-100 bg-[#F3F6FC] py-12 sm:py-16">
    <div className="mx-auto max-w-6xl px-5 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div><p className="text-xs font-semibold tracking-[0.12em] text-[#1B4EA7]">OUR LEARNING COMMUNITY</p><h2 id="public-traction-title" className="mt-3 text-3xl font-semibold tracking-tight text-[#00177D] sm:text-4xl">Learning in progress.</h2></div>
        <p className="flex items-center gap-2 text-sm text-slate-600"><ArrowUpRight size={18} aria-hidden="true"/>Through <time dateTime={metrics.through}>{date(metrics.through)}</time></p>
      </div>
      <dl className="mt-9 flex flex-wrap gap-y-8 border-t border-blue-200 pt-8">
        {measures.map(measure => <div key={measure.label} className="min-w-[200px] flex-1 pr-8">
          <dt className="text-sm font-semibold text-[#00177D]">{measure.label}</dt>
          <dd className="mt-3 text-5xl font-semibold tabular-nums tracking-tight text-[#00177D] sm:text-6xl">{measure.value!.toLocaleString('en-GB')}</dd>
          <dd className="mt-3 max-w-xs text-sm leading-6 text-slate-600">{measure.detail}</dd>
        </div>)}
      </dl>
      <details className="mt-8 border-t border-blue-200 pt-4 text-sm text-slate-600">
        <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-[#1B4EA7] underline underline-offset-4">How we count</summary>
        <p className="max-w-3xl pb-2 leading-7">Campaign totals from {date(metrics.since)} through {date(metrics.through)}, Nigeria time. Only approved, email-confirmed learner and guardian accounts are included. Accounts flagged as tests are excluded. Completions are recorded lesson completions, not video views or certificates. Small activity totals are withheld. These figures do not represent paying customers.</p>
      </details>
    </div>
  </section>;
}
