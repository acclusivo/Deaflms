'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquareHeart, Send } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { PurchaseInterest } from './PurchaseInterest';

async function send(url: string, body: unknown) {
  const { data } = (await supabase?.auth.getSession()) || { data: null };
  if (!data?.session) {
    throw new Error('Sign in to save your learning activity.');
  }
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + data.session.access_token,
    },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Could not save activity.');
  }
  return result;
}

const QUESTIONS = [
  ['registration', 'Ease of registration'],
  ['navigation', 'Ease of navigation'],
  ['sign_understanding', 'Sign language understanding'],
  ['comprehension', 'Lesson comprehension'],
  ['visual_quality', 'Visual explanation quality'],
  ['satisfaction', 'Overall satisfaction'],
] as const;

export function LessonActivity({ lessonId, feedbackOnly = false }: { lessonId: string; feedbackOnly?: boolean }) {
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [feedbackSent, setFeedbackSent] = useState(false);

  const milestone =
    lessonId === 'lesson-frontend-1'
      ? 'intro'
      : lessonId === 'lesson-frontend-7'
      ? 'module'
      : null;

  async function start() {
    await send('/api/activity', { lessonId, kind: 'started' });
  }

  useEffect(() => {
    setComplete(feedbackOnly);
    setFeedbackSent(false);
    setMessage('');
    setErrorMsg('');

    if (feedbackOnly) return;
    const recordWhenVisible = () => { if (document.visibilityState !== 'visible') return;
      void start().catch(() => {
        setMessage('Activity was not saved yet. Sign in and use the completion button to save.');
      });
    };
    recordWhenVisible();
    document.addEventListener('visibilitychange', recordWhenVisible);
    return () => document.removeEventListener('visibilitychange', recordWhenVisible);
  }, [lessonId, feedbackOnly]);

  async function finish() {
    setBusy(true);
    setErrorMsg('');
    setMessage('');
    try {
      await start();
      await send('/api/activity', { lessonId, kind: 'completed' });
      setComplete(true);
      setMessage('Your lesson completion is saved.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Please retry.');
    } finally {
      setBusy(false);
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!milestone) return;
    const values = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setErrorMsg('');
    try {
      await send('/api/feedback', {
        milestone,
        ...Object.fromEntries(QUESTIONS.map(([k]) => [k, Number(values[k])])),
      });
      setFeedbackSent(true);
      setMessage('Thank you. Your feedback is saved.');
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Please retry.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-label="Learning progress and feedback"
      className="rounded-3xl border border-[#E5EAF3] bg-white p-6 sm:p-8 shadow-xs space-y-5"
    >
      {!feedbackOnly && <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-black uppercase tracking-wider text-[#1B4EA7]">
            Your learning record
          </span>
          <h2 className="text-lg sm:text-xl font-black text-[#00177D]">
            Record your progress
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] font-medium max-w-2xl">
            When you have worked through this lesson, mark it complete. This records your own assessment; it is not an exam result.
          </p>
        </div>

        <button
          type="button"
          disabled={busy || complete}
          onClick={finish}
          className="min-h-[44px] px-6 py-3 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4EA7] disabled:opacity-60 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{complete ? 'Completion saved' : busy ? 'Saving...' : 'Mark this lesson complete'}</span>
        </button>
      </div>

      }
      {message && (
        <p
          role="status"
          aria-live="polite"
          className="text-xs font-bold text-[#15803D] bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5"
        >
          {message}
        </p>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="text-xs font-bold text-[#B91C1C] bg-red-50 border border-red-200 rounded-xl px-4 py-2.5"
        >
          {errorMsg}
        </p>
      )}

      {complete && milestone && !feedbackSent && (
        <form
          onSubmit={handleFeedbackSubmit}
          className="pt-4 border-t border-[#E5EAF3] space-y-4"
        >
          <div className="space-y-1">
            <h3 className="font-black text-base text-[#00177D] flex items-center gap-2">
              <MessageSquareHeart className="w-4 h-4 text-[#1B4EA7]" />
              <span>How was your learning experience?</span>
            </h3>
            <p className="text-xs text-[#64748B] leading-relaxed">
              Optional feedback. Choose 1 (very difficult/poor) to 5 (very easy/excellent). Module feedback is saved after all seven lessons are marked complete. Ratings are used in aggregate; no public testimonial permission is requested here.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {QUESTIONS.map(([key, label]) => (
              <label
                key={key}
                className="flex flex-col gap-1.5 p-3 rounded-2xl bg-[#F5F7FC] border border-[#E5EAF3] text-xs font-bold text-[#1F2937]"
              >
                <span>{label}</span>
                <select
                  required
                  name={key}
                  defaultValue=""
                  className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-[#1F2937] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4EA7]"
                >
                  <option value="" disabled>
                    Select rating (1–5)
                  </option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} — {n === 1 ? 'Very Difficult / Poor' : n === 2 ? 'Difficult / Fair' : n === 4 ? 'Easy / Good' : n === 5 ? 'Very Easy / Excellent' : 'Moderate'}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          <button
            type="submit"
            disabled={busy}
            className="min-h-[44px] px-6 py-3 rounded-2xl bg-[#00177D] hover:bg-[#1B4EA7] text-white font-black text-xs transition flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4EA7] disabled:opacity-60 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{busy ? 'Sending...' : 'Send feedback'}</span>
          </button>
        </form>
      )}
      {!feedbackOnly && <PurchaseInterest completed={complete}/>}
    </section>
  );
}
