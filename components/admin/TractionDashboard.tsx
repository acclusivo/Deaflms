'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Download, RefreshCw, BookOpen, Users, CreditCard } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { tractionPeriodRange, TractionPeriod } from '@/lib/traction-period';
import { PURCHASE_OFFER } from '@/lib/purchase-offer';

type Metrics = Record<string, number | null>;
type Report = { from: string; to: string; metrics: Metrics & {
  daily_activity: { day: string; active_learners: number }[];
  daily_signups: { day: string; verified_signups: number }[];
} };
const primary = [
  ['verified_signups', 'Verified signups', 'Email confirmed in this period'],
  ['active_learners', 'Active learners', 'Opened or completed a lesson'],
  ['returning_learners', 'Returning learners', 'Active on two or more days'],
  ['module_completers', 'Module completions', 'All seven lessons marked complete'],
] as const;
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800';
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors duration-200 disabled:opacity-50 ${focus}`;
const dateLabel = (value: string) => new Date(value + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });

export function TractionDashboard({ investor = false }: { investor?: boolean }) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [from, setFrom] = useState(today.slice(0, 7) + '-01');
  const [to, setTo] = useState(today);
  const [period, setPeriod] = useState<TractionPeriod | 'custom'>('month');
  const [report, setReport] = useState<Report | null>(null);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [updated, setUpdated] = useState('');
  const requestId = useRef(0);
  const dirty = !!report && (report.from !== from || report.to !== to);

  async function request(start: string, end: string, csv = false) {
    const { data } = await supabase?.auth.getSession() || { data: null };
    if (!data?.session) throw new Error('Sign in with an approved administrator account to view this report.');
    const response = await fetch('/api/admin/traction?' + new URLSearchParams({ from: start, to: end, ...(csv ? { format: 'csv' } : {}) }), {
      headers: { Authorization: 'Bearer ' + data.session.access_token }, cache: 'no-store',
    });
    if (!response.ok) throw new Error((await response.json()).error || 'The report could not be loaded. Please retry.');
    return response;
  }

  async function load(background = false, start = from, end = to) {
    const id = ++requestId.current;
    setBusy(true); setError(''); if (!background) setReport(null);
    try {
      const result = await (await request(start, end)).json();
      if (id !== requestId.current) return;
      if (!result.metrics || !Array.isArray(result.metrics.daily_activity) || !Array.isArray(result.metrics.daily_signups)) throw new Error('The report is incomplete. Please retry.');
      setReport(result);
      setUpdated(new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' }));
    } catch (e) { if (id === requestId.current) setError(e instanceof Error ? e.message : 'Report unavailable.'); }
    finally { if (id === requestId.current) setBusy(false); }
  }
  useEffect(() => { void load(); return () => { requestId.current++; }; }, []);
  function selectPeriod(next: TractionPeriod) {
    const range = tractionPeriodRange(next, today);
    setPeriod(next); setFrom(range.from); setTo(range.to);
    void load(false, range.from, range.to);
  }
  const refresh = useRef(() => {});
  refresh.current = () => {
    if (!busy && !dirty && document.visibilityState === 'visible') void load(true);
  };
  useEffect(() => {
    const update = () => refresh.current();
    const timer = window.setInterval(update, 30000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  async function download() {
    if (!report || dirty) return;
    setExporting(true); setError('');
    try {
      const blob = await (await request(report.from, report.to, true)).blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a'); link.href = url;
      link.download = `acclusivo-traction-${report.from}-${report.to}.csv`;
      link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (e) { setError(e instanceof Error ? e.message : 'Export unavailable.'); }
    finally { setExporting(false); }
  }
  const value = (key: string) => {
    const n = report?.metrics[key];
    return typeof n === 'number' && Number.isFinite(n) ? n.toLocaleString('en-NG', { maximumFractionDigits: 2 }) : '—';
  };
  const days = report ? Array.from(new Set([...report.metrics.daily_activity.map(r => r.day), ...report.metrics.daily_signups.map(r => r.day)])).sort() : [];
  const activity = new Map(report?.metrics.daily_activity.map(r => [r.day, r.active_learners]) || []);
  const signups = new Map(report?.metrics.daily_signups.map(r => [r.day, r.verified_signups]) || []);
  const max = Math.max(1, ...Array.from(activity.values()));

  return <main id="admin-main" className="mx-auto max-w-[1440px] space-y-8 px-5 py-8 text-slate-900 sm:px-8 lg:px-10">
    <header className="flex flex-wrap items-start justify-between gap-5 border-b border-slate-200 pb-7">
      <div><p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-blue-900">Acclusivo / Administration</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{investor ? 'Traction report' : 'Learning overview'}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Registrations, learning activity and verified revenue for Frontend Web Development, Module 1.</p></div>
      <button onClick={download} disabled={!report || busy || exporting || dirty} className={`${button} border border-slate-300 bg-white hover:bg-slate-100`}><Download aria-hidden="true" className="h-4 w-4"/>{exporting ? 'Preparing export…' : 'Export investor CSV'}</button>
    </header>

    <div className="space-y-3">
      <div role="group" aria-label="Analytics period" className="flex flex-wrap gap-2">
        {(['day', 'week', 'month'] as const).map(option => <button key={option} type="button" aria-pressed={period === option} disabled={busy} onClick={() => selectPeriod(option)} className={`${button} border ${period === option ? 'border-blue-900 bg-blue-900 text-white' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'}`}>{option === 'day' ? 'Day' : option === 'week' ? 'Week' : 'Month'}</button>)}
      </div>
      <p className="text-xs text-slate-600">{period === 'day' ? 'Today' : period === 'week' ? 'This week: Monday through today' : period === 'month' ? 'This month: first day through today' : 'Custom date range'} · Africa/Lagos. Use the dates below to view another period.</p>
    </div>
    <form onSubmit={e => { e.preventDefault(); void load(); }} onChange={() => setPeriod('custom')} className="flex flex-wrap items-end gap-4">
      <label className="text-xs font-semibold text-slate-600">From<input type="date" required value={from} disabled={busy} onChange={e => setFrom(e.target.value)} className={`mt-2 block min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 ${focus}`}/></label>
      <label className="text-xs font-semibold text-slate-600">Through<input type="date" required min={from} max={today} value={to} disabled={busy} onChange={e => setTo(e.target.value)} className={`mt-2 block min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 ${focus}`}/></label>
      <button disabled={busy} className={`${button} bg-[#00177D] text-white hover:bg-blue-800`}><RefreshCw aria-hidden="true" className="h-4 w-4"/>{busy ? 'Loading report…' : 'Update report'}</button>
      <p role="status" className="pb-3 text-xs text-slate-600">{dirty ? 'Dates changed. Update the report to apply them.' : report ? `Updated ${updated} · Africa/Lagos` : 'Dates use Africa/Lagos.'}</p>
    </form>
    {error && <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900"><strong>Unable to load data.</strong> {error} No estimates are displayed.</div>}
    <p className="text-xs text-slate-600">Refreshes every 30 seconds while this page is visible. Verified signups require email confirmation; active learners must open or complete a lesson. Include today in the date range to see new activity.</p>
    {busy && !report && <div role="status" className="rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-600">Reading recorded activity…</div>}

    {report && <div className="space-y-7" aria-busy={busy}>
      <p className="text-sm text-slate-600">{dateLabel(report.from)} – {dateLabel(report.to)} <span className="mx-2 text-slate-400" aria-hidden="true">/</span> Inclusive reporting period</p>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{primary.map(([key, label, note]) => <div key={key} className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_2px_3px_rgba(15,23,42,0.02),0_8px_24px_rgba(15,23,42,0.03)]"><dt className="text-sm font-medium text-slate-600">{label}</dt><dd className="mt-4 text-4xl font-semibold tabular-nums tracking-tight text-[#00177D]">{value(key)}</dd><p className="mt-3 text-xs leading-5 text-slate-600">{note}</p></div>)}</dl>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section id="progress" aria-labelledby="activity-title" className="min-w-0 rounded-xl border border-slate-200 bg-white p-6">
          <h2 id="activity-title" className="text-lg font-semibold">Daily learning activity</h2><p className="mt-1 text-sm text-slate-600">Unique learners per day. Repeat opens count once.</p>
          {days.length === 0 ? <div className="my-7 rounded-lg border border-dashed border-slate-300 p-8 text-center"><p className="font-medium">No activity recorded in this period</p><p className="mt-2 text-sm text-slate-600">Activity appears when a learner opens a Module 1 lesson. Try a wider date range.</p></div> : <div className="mt-6 max-h-[360px] overflow-auto"><table className="w-full text-left text-sm"><caption className="sr-only">Daily verified signups and unique active learners. Only dates with records are listed.</caption><thead className="sticky top-0 bg-white"><tr className="border-b border-slate-200"><th scope="col" className="pb-3 pr-3 font-medium text-slate-600">Date</th><th scope="col" className="pb-3 pr-3 text-right font-medium text-slate-600">Signups</th><th scope="col" className="pb-3 text-right font-medium text-slate-600">Active learners</th></tr></thead><tbody>{days.map(day => <tr key={day} className="border-b border-slate-100 last:border-0"><th scope="row" className="whitespace-nowrap py-3 pr-3 font-normal">{dateLabel(day)}</th><td className="py-3 pr-3 text-right tabular-nums">{signups.get(day) ?? 0}</td><td className="py-3"><div className="flex items-center justify-end gap-3"><span aria-hidden="true" className="hidden h-2 w-24 overflow-hidden rounded-sm bg-slate-100 sm:block"><span className="block h-full bg-[#1B4EA7]" style={{width: `${(activity.get(day) ?? 0) / max * 100}%`}}/></span><span className="w-8 text-right tabular-nums">{activity.get(day) ?? 0}</span></div></td></tr>)}</tbody></table></div>}
        </section>
        <section aria-labelledby="outcomes-title" className="rounded-xl border border-slate-200 bg-white p-6"><h2 id="outcomes-title" className="text-lg font-semibold">Learning outcomes</h2><p className="mt-1 text-sm text-slate-600">Completion is reported by the learner.</p><dl className="mt-5 divide-y divide-slate-100">{[['lesson_starters','Learners who opened a lesson'],['intro_completers','Introductory lesson completions'],['lesson_completions','Unique lesson completions'],['feedback_responses','Feedback responses']].map(([key,label])=><div key={key} className="flex items-center justify-between gap-4 py-4 text-sm"><dt className="text-slate-600">{label}</dt><dd className="text-lg font-semibold tabular-nums">{value(key)}</dd></div>)}</dl><div className="mt-4 border-t border-slate-200 pt-5"><p className="text-sm text-slate-600">Overall satisfaction</p><p className="mt-2 text-2xl font-semibold">{value('satisfaction_average')} <span className="text-sm font-normal text-slate-600">/ 5</span></p><p className="mt-2 text-xs leading-5 text-slate-600">Hidden until at least five feedback responses are recorded in the period.</p></div></section>
      </div>
      <section aria-labelledby="revenue-title" className="grid gap-6 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-2"><div><h2 id="revenue-title" className="text-lg font-semibold">Verified revenue</h2><p className="mt-2 max-w-md text-sm leading-6 text-slate-600">Only administrator-reviewed, confirmed Module 1 bank transfers. Free access does not generate revenue.</p><Link href="/admin/payments" className={`mt-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-blue-900 ${focus}`}>Review payments <ArrowUpRight aria-hidden="true" className="h-4 w-4"/></Link></div><dl className="grid grid-cols-2 gap-5"><div className="col-span-2"><dt className="text-sm text-slate-600">Collected one-time revenue</dt><dd className="mt-2 text-3xl font-semibold tabular-nums">{report.metrics.collected_one_time_ngn === null ? '—' : `₦${value('collected_one_time_ngn')}`}</dd><p className="mt-2 text-xs text-slate-600">Gross collections · Not recurring revenue · Before refunds</p></div><div><dt className="text-xs text-slate-600">Verified payments</dt><dd className="mt-1 text-xl font-semibold">{value('verified_payments')}</dd></div><div><dt className="text-xs text-slate-600">Paying learners</dt><dd className="mt-1 text-xl font-semibold">{value('paying_learners')}</dd></div></dl></section>
      <section aria-labelledby="intent-title" className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 id="intent-title" className="text-lg font-semibold">Willingness to pay</h2>
        <p className="text-sm leading-6 text-slate-700">{PURCHASE_OFFER.description}</p>
        <p className="text-sm text-slate-600">Current answers from learners who first completed the introductory lesson in the selected period. One answer per account; test accounts excluded. These are stated intentions, not purchases or revenue.</p>
        <dl className="grid gap-5 sm:grid-cols-3">{[['intent_eligible','Eligible learners'],['intent_responses','Respondents'],['intent_yes','Yes'],['intent_maybe','Maybe'],['intent_no','No'],['intent_yes_percent','Yes among respondents (%)'],['intent_response_percent','Response rate (%)']].map(([key,label])=><div key={key}><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-2 text-2xl font-semibold tabular-nums text-blue-900">{value(key)}</dd></div>)}</dl>
        <p className="text-xs text-slate-600">Survey: {PURCHASE_OFFER.question} Offer version: {PURCHASE_OFFER.version}. Percentages are unavailable when their denominator is zero. Updated answers replace earlier choices; this is a current snapshot of the selected learner cohort.</p>
      </section>
    </div>}

    <section aria-label="Administration shortcuts" className="grid gap-3 sm:grid-cols-3">{[{href:'/admin/users',label:'Manage accounts',Icon:Users},{href:'/admin/courses',label:'Manage courses',Icon:BookOpen},{href:'/admin/payments',label:'Review payments',Icon:CreditCard}].map(({href,label,Icon})=><Link key={href} href={href} className={`flex min-h-14 items-center gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium transition-colors duration-200 hover:border-blue-300 hover:bg-blue-50 ${focus}`}><Icon aria-hidden="true" className="h-4 w-4 text-blue-900"/>{label}<ArrowUpRight aria-hidden="true" className="ml-auto h-4 w-4 text-slate-500"/></Link>)}</section>
    <details className="border-t border-slate-200 pt-5 text-sm text-slate-600"><summary className={`min-h-11 cursor-pointer py-3 font-medium text-slate-900 ${focus}`}>About these numbers and exports</summary><div className="max-w-3xl space-y-3 pb-5 leading-6"><p>Signups count learner accounts whose email was confirmed in the period; they are not a count of unique people. Active learners opened or completed a lesson. Returning learners were active on at least two different days in this period.</p><p>Each lesson completion is counted once per learner, on its first completion date. A module is complete when all seven lessons have been marked complete. This is not an assessment score or a measure of video watch time.</p><p>Investor exports contain period totals only, without names, contact details, account identifiers or individual feedback. Feedback averages are hidden below five responses. Small totals can still reveal information when combined with other sources; review reports before sharing.</p><p>Tracking began with deployment; earlier activity is not reconstructed. Acquisition channels, sponsorship and recurring subscriptions are not measured here. Unavailable data is shown as a dash or an error, never an invented value.</p></div></details>
  </main>;
}
