'use client';
import { useEffect, useState } from 'react';
import { Download, Plus, RefreshCw, ClipboardCheck } from 'lucide-react';
import { assessmentRequest } from '@/lib/assessments/client';
import { AssessmentDefinition } from '@/lib/assessments/types';
import { supabase } from '@/lib/supabase/client';

type Row = { definition: AssessmentDefinition; participants: number; attempts: number; passedLearners: number; firstAttemptPasses: number; questions: { id: string; answers: number; correct: number }[] };
const button = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-[#00177D] transition-colors duration-200 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D] disabled:opacity-50';
const example = { id: 'your-lesson-assessment-v1', course_id: 'existing-course-id', lesson_id: 'existing-lesson-id', version: 1, title: 'Lesson practice', pass_required: 1, is_published: false, is_free: false, free_until: null, questions: [{ id: 'q1', type: 'choice', prompt: 'Replace with a question from this lesson.', options: [{ id: 'a', label: 'First option' }, { id: 'b', label: 'Second option' }], explanation: 'Explain the correct answer in simple English.' }], answer_key: { q1: 'a' } };

export default function AssessmentsPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editor, setEditor] = useState<string | null>(null);
  async function refresh() {
    setLoading(true); setError('');
    try { const data = await assessmentRequest('/api/admin/assessments'); setRows(data.assessments || []); }
    catch (error) { setError(error instanceof Error ? error.message : 'Unable to load assessments.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { void refresh(); }, []);
  async function save(definition: AssessmentDefinition) {
    setBusy(true); setError(''); setNotice('');
    try { await assessmentRequest('/api/admin/assessments', definition); setNotice('Assessment saved.'); setEditor(null); await refresh(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Unable to save.'); }
    finally { setBusy(false); }
  }
  async function exportCsv() {
    setError('');
    try {
      const { data } = await supabase!.auth.getSession();
      const response = await fetch('/api/admin/assessments?format=csv', { cache: 'no-store', headers: { Authorization: `Bearer ${data.session?.access_token || ''}` } });
      if (!response.ok) throw new Error('Export unavailable. Please retry.');
      const url = URL.createObjectURL(await response.blob()); const link = document.createElement('a'); link.href = url; link.download = 'assessment-totals.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setError(error instanceof Error ? error.message : 'Export unavailable.'); }
  }
  return <main className="mx-auto max-w-6xl space-y-7 p-4 sm:p-8 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2">
    <header className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-sm font-semibold uppercase tracking-wider text-[#1B4EA7]">Learning evidence</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#00177D]">Lesson assessments</h1><p className="mt-3 max-w-2xl leading-7 text-slate-600">See what learners understand. Add practice to any existing course without changing its videos or lesson content.</p></div><ClipboardCheck aria-hidden="true" className="h-12 w-12 rounded-xl bg-blue-50 p-2 text-[#1B4EA7]"/></header>
    <div className="flex flex-wrap gap-3"><button className={button} onClick={() => void refresh()} disabled={loading}><RefreshCw size={18} aria-hidden="true"/>Refresh</button><button className={button} onClick={() => void exportCsv()} disabled={loading || !!error}><Download size={18} aria-hidden="true"/>Export anonymous totals</button><button className={`${button} border-blue-300`} onClick={() => setEditor(JSON.stringify(example,null,2))}><Plus size={18} aria-hidden="true"/>Add assessment</button></div>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-900">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-emerald-900">{notice}</p>}
    <div className="rounded-xl border border-blue-100 bg-blue-50 p-5 text-sm leading-6 text-slate-700">All-time results from verified, approved learners. Test accounts are excluded. A learner is counted once per assessment version; retries only increase attempts. First-attempt results are shown separately from eventual passes. Watching a lesson does not count as passing an assessment.</div>
    {editor !== null && <section aria-labelledby="editor-title" className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-7"><h2 id="editor-title" className="text-xl font-semibold text-[#00177D]">Assessment definition</h2><p className="mt-3 text-sm leading-6 text-slate-600">Use the existing course and lesson IDs. Keep drafts unpublished until reviewed. Questions support choice activities and guided HTML builders. To change published questions or answers, copy to a new version so historical results remain accurate. Access requires an approved learner account plus free access or an active course enrolment.</p><form className="mt-5 space-y-4" onSubmit={event => { event.preventDefault(); try { const definition = JSON.parse(editor); if (!definition || typeof definition !== 'object' || Array.isArray(definition)) throw new Error(); void save(definition); } catch { setError('Enter a valid JSON object.'); } }}><label htmlFor="definition" className="block font-semibold text-slate-800">Definition (JSON)</label><textarea id="definition" spellCheck={false} value={editor} onChange={event => setEditor(event.target.value)} className="min-h-96 w-full rounded-xl border border-slate-400 p-4 font-mono text-sm leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00177D]"/><div className="flex flex-wrap gap-3"><button disabled={busy} className={button}>{busy ? 'Saving…' : 'Save assessment'}</button><button type="button" disabled={busy} className={button} onClick={() => setEditor(null)}>Cancel</button></div></form></section>}
    {loading ? <p role="status">Loading assessment results…</p> : !error && rows.length === 0 ? <p className="rounded-xl border border-slate-200 p-6">No assessments yet. Add a draft for an existing lesson.</p> : <div className="space-y-5">{rows.map(row => <article key={row.definition.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="text-xl font-semibold text-[#00177D]">{row.definition.title}</h2><p className="mt-2 break-all text-sm text-slate-600">{row.definition.lesson_id} · Version {row.definition.version} · {row.definition.questions.length} activities</p></div><span className={`rounded-lg px-3 py-2 text-sm font-semibold ${row.definition.is_published ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-700'}`}>{row.definition.is_published ? 'Published' : 'Draft / archived'}</span></div><dl className="my-6 grid grid-cols-2 gap-5 sm:grid-cols-4">{[['Learners',row.participants],['Attempts',row.attempts],['Passed eventually',row.passedLearners],['Passed first try',row.firstAttemptPasses]].map(([label,value]) => <div key={label}><dt className="text-sm text-slate-600">{label}</dt><dd className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">{value}</dd></div>)}</dl>{row.participants === 0 && <p className="mb-5 text-sm text-slate-600">No verified learner attempts recorded yet.</p>}<details className="mb-5 rounded-lg border border-slate-200 p-3"><summary className="min-h-11 cursor-pointer py-2 font-semibold text-slate-800">Question understanding — first attempts</summary><ul className="mt-3 space-y-3">{row.definition.questions.map((question,index) => { const stats = row.questions.find(item => item.id === question.id); return <li key={question.id} className="border-t border-slate-100 pt-3 text-sm leading-6"><p>{index + 1}. {question.prompt}</p><p className="font-semibold text-[#1B4EA7]">{stats ? `${stats.correct} of ${stats.answers} correct` : 'No answers yet'}</p></li>; })}</ul></details><div className="flex flex-wrap gap-3"><button className={button} onClick={() => setEditor(JSON.stringify(row.definition,null,2))}>Edit settings</button><button className={button} onClick={() => { const version = Math.max(...rows.filter(item => item.definition.lesson_id === row.definition.lesson_id).map(item => item.definition.version)) + 1; setEditor(JSON.stringify({...row.definition,id:`${row.definition.lesson_id}-assessment-v${version}`,version,is_published:false},null,2)); }}>Copy as new version</button><button disabled={busy} className={button} onClick={() => void save({...row.definition,is_published:!row.definition.is_published})}>{row.definition.is_published ? 'Unpublish' : 'Publish'}</button></div></article>)}</div>}
  </main>;
}
