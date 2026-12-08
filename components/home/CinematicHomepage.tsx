'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Play, Code2, Check, Video, SlidersHorizontal, BookOpen, MessageSquare, RotateCcw } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getLearnerCourses } from '@/lib/api';
import type { Course } from '@/lib/types';
import { FREE_ACCESS_END, isFreeLaunchActive } from '@/lib/early-access-policy';
import { openClarifyModal } from '@/components/student/SignyAITutorModal';
import styles from './CinematicHomepage.module.css';

const signup = '/signup?course=course-frontend-web-1';
const deadline = new Date(Date.parse(FREE_ACCESS_END) - 1).toLocaleDateString('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'long', year: 'numeric' });
const button = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-xl px-5 py-3 font-semibold transition-colors duration-200';

function useFreeAccess() {
  const [free, setFree] = useState(false);
  useEffect(() => { setFree(isFreeLaunchActive()); }, []);
  return free;
}

export function CinematicHero() {
  const { user } = useAuth();
  const free = useFreeAccess();
  const [playback, setPlayback] = useState('');
  const [watching, setWatching] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [posterFailed, setPosterFailed] = useState(false);
  const watchButton = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    setFailed(false);
    fetch('/api/lessons/lesson-frontend-1', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error('Preview unavailable');
        const { lesson } = await response.json();
        const id = lesson?.muxPlaybackId || lesson?.heroSignVideo?.muxPlaybackId;
        if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(id)) throw new Error('Preview unavailable');
        setPlayback(id);
      }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [attempt]);
  useEffect(() => { if (watching) frame.current?.focus(); }, [watching]);
  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.heroGrid}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>ACCLUSIVO DEAFLMS <span aria-hidden="true">/</span> LEARN VISUALLY</p>
          <h1 id="hero-title">See it.<br/>Learn it.<br/><span>Build it.</span></h1>
          <p className={styles.intro}>Learn technology through sign language.</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link href={user ? '/student/courses/course-frontend-web-1' : signup} className={`${button} bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>{free ? 'Start Learning Free' : 'Start Learning'}<ArrowRight size={19} aria-hidden="true" /></Link>
            <a href="#lesson-preview" className={`${button} text-[#00177D] hover:bg-blue-50`}><Play size={18} aria-hidden="true" />Watch How It Works</a>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">{free ? `7 lessons · Free until ${deadline}` : 'Preview the introductory lesson'}<br/>Nigerian Sign Language (NSL)</p>
        </div>
        <div className={styles.showcase}>
          <div className={styles.showcaseGlow} aria-hidden="true" />
          <div id="lesson-preview" className={styles.lessonWindow}>
            <div className={styles.windowBar}><span className="flex items-center gap-2"><span className={styles.statusDot} aria-hidden="true"/>Your first HTML lesson</span><span>NSL</span></div>
            <div className={styles.videoStage}>
              {watching && playback ? <iframe ref={frame} title="Introduction to HTML in Nigerian Sign Language" src={`https://player.mux.com/${encodeURIComponent(playback)}?autoplay=false`} className="absolute inset-0 h-full w-full" allow="fullscreen; picture-in-picture" allowFullScreen /> : <>
                {playback && !posterFailed ? <img src={`https://image.mux.com/${encodeURIComponent(playback)}/thumbnail.jpg?time=5&width=960&fit_mode=preserve`} alt="Still from the introductory Nigerian Sign Language lesson" className="absolute inset-0 h-full w-full object-contain" onError={() => setPosterFailed(true)} /> : <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center text-white"><Video size={40} aria-hidden="true"/><p>Introduction to HTML<br/><span className="text-sm text-blue-100">Nigerian Sign Language lesson</span></p></div>}
              </>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div><p className="text-sm font-semibold text-[#00177D]">Watch the explanation. Try the code.</p><p className="mt-1 text-xs text-slate-600">Video plays only when you choose.</p></div>
              {failed ? <div className="flex flex-wrap gap-2"><button type="button" onClick={() => setAttempt(value => value + 1)} className={`${button} bg-[#00177D] text-white`}>Retry preview</button><Link href="/student/lessons/lesson-frontend-1" className={`${button} border border-slate-300 text-[#00177D]`}>Open Lesson 1</Link></div> : <button ref={watchButton} type="button" disabled={!playback} onClick={() => { setWatching(!watching); if (watching) watchButton.current?.focus(); }} className={`${button} bg-[#00177D] text-white hover:bg-[#1B4EA7] disabled:opacity-60`}><Play size={16} aria-hidden="true"/>{watching ? 'Close preview' : playback ? 'Watch lesson' : 'Loading preview'}</button>}
            </div>
          </div>
          <div className={styles.codeNote}><span className="text-xs text-blue-200">HTML → YOUR WEBPAGE</span><code>&lt;h1&gt;Hello, world.&lt;/h1&gt;</code><p>Hello, world.</p></div>
        </div>
      </div>
    </section>
  );
}

const journey = [
  { title: 'Watch', text: 'See the idea explained in Nigerian Sign Language.', code: '<h1>Hello</h1>', heading: 'Hello', label: 'A heading begins with an idea.' },
  { title: 'Understand', text: 'Connect the explanation to what you see on screen.', code: '<h1>My first website</h1>', heading: 'My first website', label: 'The h1 tag makes a main heading.' },
  { title: 'Practise', text: 'Change the words. See what your code does.', code: '<h1>Made by me</h1>', heading: 'Made by me', label: 'Your words become the heading.' },
  { title: 'Build', text: 'Put what you learn into your own simple webpage.', code: '<h1>My first website</h1>\n<p>I am learning HTML.</p>', heading: 'My first website', label: 'Add a paragraph. Keep building.' },
];

export function LearningJourney() {
  const [active, setActive] = useState(0);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setActive(Number((entry.target as HTMLElement).dataset.step));
    }, { rootMargin: '-25% 0px -45% 0px', threshold: 0 });
    section.current?.querySelectorAll('[data-step]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  return <section ref={section} id="how-it-works" className={styles.journey} aria-labelledby="journey-title">
    <div className={styles.journeyGrid}>
      <div className={styles.stickyDemo}>
        <p className={styles.eyebrow}>FROM WATCHING TO MAKING</p>
        <h2 id="journey-title">One idea.<br/>Four ways to learn.</h2>
        <div className={styles.journeyDemo} aria-hidden="true">
          <div className={styles.windowBar}><span>Learning demonstration</span><Code2 size={18}/></div>
          <pre>{journey[active].code}</pre>
          <div className={styles.journeyResult}><span>RESULT</span><h3>{journey[active].heading}</h3>{active === 3 && <p>I am learning HTML.</p>}</div>
          <p className="px-6 py-4 text-sm text-blue-100">{journey[active].label}</p>
        </div>
      </div>
      <ol className={styles.journeySteps}>{journey.map((step, index) => <li key={step.title} data-step={index} className={active === index ? styles.currentStep : ''}>
        <span className={styles.stepNumber} aria-hidden="true">0{index + 1}</span><div><h3>{step.title}</h3><p>{step.text}</p><code className={styles.mobileCode}>{step.code}</code></div>
      </li>)}</ol>
    </div>
  </section>;
}

export function HtmlPlayground() {
  const [heading, setHeading] = useState('My first website');
  const [paragraph, setParagraph] = useState(true);
  return <div className={styles.playground}>
    <div className={styles.windowBar}><span className="flex items-center gap-2"><Code2 size={18} aria-hidden="true"/>Try a little HTML</span><span>Demo</span></div>
    <div className={styles.editor}>
      <label htmlFor="demo-heading">1. Write your heading</label>
      <div className={styles.codeInput}><span aria-hidden="true">&lt;h1&gt;</span><input id="demo-heading" value={heading} maxLength={60} onChange={event => setHeading(event.target.value)} autoComplete="off" spellCheck={false}/><span aria-hidden="true">&lt;/h1&gt;</span></div>
      <label className={styles.checkLabel}><input type="checkbox" checked={paragraph} onChange={event => setParagraph(event.target.checked)} />2. Add a paragraph</label>
      {paragraph && <code className="block break-words text-sm text-blue-100">&lt;p&gt;I am learning HTML.&lt;/p&gt;</code>}
    </div>
    <div className={styles.liveResult}><span className={styles.eyebrow}>YOUR WEBPAGE</span><p className={styles.resultHeading}>{heading || 'Your heading appears here'}</p>{paragraph && <p>I am learning HTML.</p>}</div>
    <div className="flex items-center justify-between gap-3 px-5 py-3"><p className="text-xs text-slate-600">A practice example. Nothing is saved.</p><button type="button" onClick={() => { setHeading('My first website'); setParagraph(true); }} className="inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold text-[#00177D]"><RotateCcw size={15} aria-hidden="true"/>Reset</button></div>
  </div>;
}

export function InteractiveCourse() {
  const [course, setCourse] = useState<Course | null>(null);
  const [loaded, setLoaded] = useState(false);
  const free = useFreeAccess();
  useEffect(() => {
    let mounted = true;
    getLearnerCourses().then(rows => { if (mounted) setCourse(rows.find(row => row.id === 'course-frontend-web-1') || null); }).catch(() => {}).finally(() => { if (mounted) setLoaded(true); });
    return () => { mounted = false; };
  }, []);
  return <section id="courses" className={styles.course} aria-labelledby="course-title">
    <div className={styles.courseCopy}><p className={styles.eyebrow}>YOUR FIRST PROJECT</p><h2 id="course-title">Build Your<br/>First Website<span className="text-[#1B4EA7]">.</span></h2><p className="mt-5 max-w-md text-lg leading-8 text-slate-600">A few lines of HTML. Something you can see, change and make your own.</p>
      {!loaded ? <p role="status" className="mt-5">Loading course details…</p> : !course ? <p className="mt-5">Course details are temporarily unavailable. Please try again later.</p> : <>
        <p className="mt-6 text-sm font-semibold text-[#00177D]">Frontend Web Development · Module 1</p>
        <ul className={styles.courseFacts}>{[`${course.lessonsCount} lessons`, 'Introductory HTML', 'Nigerian Sign Language'].map(item => <li key={item}><Check size={16} aria-hidden="true"/>{item}</li>)}</ul>
        <p className="mt-5 font-semibold text-[#00177D]">{free ? `Free until ${deadline}` : 'See current access on the course page'}</p>
        <Link href={`/student/courses/${course.id}`} className={`${button} mt-6 bg-[#00177D] text-white hover:bg-[#1B4EA7]`}>Explore the Lessons<ArrowRight size={18} aria-hidden="true"/></Link>
      </>}
    </div><HtmlPlayground />
  </section>;
}

export function LearningBento() {
  return <section className={styles.bentoSection} aria-labelledby="features-title">
    <div className={styles.sectionHeading}><div><p className={styles.eyebrow}>MADE FOR VISUAL LEARNING</p><h2 id="features-title">See clearly.<br/>Learn at your pace.</h2></div><p>Watch, try, revisit.<br/>You choose the next step.</p></div>
    <div className={styles.bento}>
      <a href="#lesson-preview" className={`${styles.bentoCard} ${styles.signCard}`}><Video size={28} aria-hidden="true"/><h3>Sign language comes first.</h3><p>Watch the available lessons in Nigerian Sign Language.</p><span className={styles.visualWord} aria-hidden="true">Watch.<br/>Pause.<br/>Replay.</span><span className={styles.cardLink}>See the lesson preview <ArrowRight size={18} aria-hidden="true"/></span></a>
      <a href="#courses" className={`${styles.bentoCard} ${styles.codeCard}`}><Code2 size={26} aria-hidden="true"/><h3>Make code visible.</h3><p>Change a heading. See the result straight away.</p><div className={styles.miniCode} aria-hidden="true"><code>&lt;h1&gt;Hello&lt;/h1&gt;</code><ArrowRight size={20}/><strong>Hello</strong></div><span className={styles.cardLink}>Try the example <ArrowRight size={18} aria-hidden="true"/></span></a>
      <div className={`${styles.bentoCard} ${styles.speedCard}`}><SlidersHorizontal size={26} aria-hidden="true"/><h3>Take time with a sign.</h3><p>Use the lesson player speed controls to slow a video down. Pause and replay whenever you need.</p><div className={styles.miniCode} aria-hidden="true"><span>0.5×</span><span>0.75×</span><strong>1×</strong></div></div>
      <div className={`${styles.bentoCard} ${styles.visualCard}`}><Code2 size={26} aria-hidden="true"/><h3>Connect words to pictures.</h3><p>Follow the HTML example and see how a heading becomes part of a webpage.</p></div>
      <div className={`${styles.bentoCard} ${styles.progressCard}`}><BookOpen size={26} aria-hidden="true"/><h3>Keep your place.</h3><p>Sign in to save completed lessons and continue learning.</p><div className={styles.progressIllustration} aria-hidden="true"><span/><span/><span/></div><span className="text-xs text-slate-600">Illustration of lesson progress</span></div>
      <button type="button" onClick={() => openClarifyModal()} className={`${styles.bentoCard} ${styles.tutorCard}`}><MessageSquare size={26} aria-hidden="true"/><h3>A word you don’t know?</h3><p>Ask the AI Tutor for an explanation.</p><span className={styles.cardLink}>Open AI Tutor <ArrowRight size={18} aria-hidden="true"/></span></button>
    </div>
  </section>;
}

export function CinematicFooter() {
  const free = useFreeAccess();
  const { user } = useAuth();
  return <footer className={styles.footer}>
    <div className={styles.footerInner}><div className={styles.footerTop}><div><p className={styles.eyebrow}>START WITH ONE LESSON</p><h2>Your ideas.<br/>Your first website.</h2></div><Link href={user ? '/student/courses/course-frontend-web-1' : signup} className={`${button} bg-white text-[#00177D] hover:bg-blue-50`}>{free ? 'Start Learning Free' : 'Start Learning'}<ArrowRight size={19} aria-hidden="true"/></Link></div>
      <div className={styles.footerBottom}><div><Link href="/" className="inline-flex min-h-11 items-center text-2xl font-bold">DeafLMS</Link><p className="mt-2 text-sm text-blue-100">An Acclusivo learning platform.</p></div><nav aria-label="Footer">{[['Courses', '/#courses'], ['Help', '/support'], ['Accessibility', '/accessibility'], ['Privacy', '/privacy'], ['Terms', '/terms'], ['Sign In', '/login']].map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav></div><p className="mt-8 text-sm text-blue-100">&copy; {new Date().getFullYear()} Acclusivo DeafLMS.</p>
    </div>
  </footer>;
}
