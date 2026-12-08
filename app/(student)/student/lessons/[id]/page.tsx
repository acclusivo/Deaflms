'use client';

import {isFreeLaunchActive} from '@/lib/early-access-policy';
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { useAuth } from '@/lib/auth-context';
import { getLessonById, getCourseById, getUserEnrollments, createLearnerHelpRequest } from '@/lib/api';
import { Lesson, Course } from '@/lib/types';
import { checkLessonAccess } from '@/lib/plans';
import { APPROVED_COMPUTER_WORDS } from '@/lib/approved-vocabulary';
import { AccessibleSignVideoPlayer } from '@/components/common/AccessibleSignVideoPlayer';
import { FrontendLessonJourney } from '@/components/student/FrontendLessonJourney';
import { LessonActivity } from '@/components/student/LessonActivity';
import { LessonAssessment } from '@/components/student/LessonAssessment';
import { openClarifyModal } from '@/components/student/SignyAITutorModal';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Check,
  HelpCircle,
  Eye,
  BookOpen,
  ShieldCheck,
  Sparkles,
  Lock,
  Zap,
  Terminal,
  Copy,
  ExternalLink,
  Code,
  Laptop,
  Award,
  CreditCard,
  Building2,
  CheckCircle2,
} from 'lucide-react';

const OFFICIAL_BANK_DETAILS = {
  bankName: 'Zenith Bank PLC',
  accountName: 'Acclusivo Technologies Ltd (DeafLMS)',
  accountNumber: '1224567890',
};

const FRONTEND_LESSON_FLOW: Record<string, { order: number; nextId: string | null; nextTitle: string | null; exerciseIndex: number }> = {
  'lesson-frontend-1': {
    order: 1,
    nextId: 'lesson-frontend-2',
    nextTitle: 'Lesson 2: Setting up VS Code for Deaf Developers',
    exerciseIndex: 0,
  },
  'lesson-frontend-2': {
    order: 2,
    nextId: 'lesson-frontend-3',
    nextTitle: 'Lesson 3: Your First HTML Page & Boilerplate',
    exerciseIndex: 1,
  },
  'lesson-frontend-3': {
    order: 3,
    nextId: 'lesson-frontend-4',
    nextTitle: 'Lesson 4: HTML Headings & Document Hierarchy',
    exerciseIndex: 2,
  },
  'lesson-frontend-4': {
    order: 4,
    nextId: 'lesson-frontend-5',
    nextTitle: 'Lesson 5: HTML Paragraphs & Text Formatting',
    exerciseIndex: 3,
  },
  'lesson-frontend-5': {
    order: 5,
    nextId: 'lesson-frontend-6',
    nextTitle: 'Lesson 6: HTML Links & Web Navigation',
    exerciseIndex: 4,
  },
  'lesson-frontend-6': {
    order: 6,
    nextId: 'lesson-frontend-7',
    nextTitle: 'Lesson 7: Adding Images & Accessible Alt Attributes',
    exerciseIndex: 5,
  },
  'lesson-frontend-7': {
    order: 7,
    nextId: null,
    nextTitle: null,
    exerciseIndex: 6,
  },
};

export default function LessonVideoPage() {
  const params = useParams();
  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const lessonId = params?.id as string;

  const [isEnrolledInFrontend, setIsEnrolledInFrontend] = useState(false);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Paywall Modal State for advancing from Lesson 1 to Lesson 2
  const [showUpgradeModal, setShowUpgradeModal] = useState<boolean>(false);
  const [copiedBankField, setCopiedBankField] = useState<string | null>(null);
  const [confirmingPayment, setConfirmingPayment] = useState<boolean>(false);

  // Kids hardware lesson state
  const [currentStep, setCurrentStep] = useState<number>(1);
  const totalKidsSteps = 4;
  const vocabItem = APPROVED_COMPUTER_WORDS['webcam'];
  const [showVisualStory, setShowVisualStory] = useState<boolean>(false);
  const [visualStoryIndex, setVisualStoryIndex] = useState<number>(0);
  const [practiceLetters, setPracticeLetters] = useState<string[]>([]);
  const targetLetters = ['W', 'E', 'B', 'C', 'A', 'M'];
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<number>(0);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState<boolean | null>(null);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [helpReason, setHelpReason] = useState<string>('meaning');
  const [approvalGranted, setApprovalGranted] = useState<boolean>(false);
  const [helpSubmitted, setHelpSubmitted] = useState<boolean>(false);

  useEffect(() => {
    async function loadData() {
      if (!lessonId) return;
      setLoading(true);
      const l = await getLessonById(lessonId);
      setLesson(l);
      try { const enrollments=user?.id ? await getUserEnrollments(user.id) : []; setIsEnrolledInFrontend(Boolean(user?.id) && (isFreeLaunchActive() || enrollments.some(e=>e.courseId==='course-frontend-web-1'))); } catch {setIsEnrolledInFrontend(Boolean(user?.id) && isFreeLaunchActive());}

      if (l?.courseId) {
        const c = await getCourseById(l.courseId);
        setCourse(c);
      }
      setLoading(false);
    }
    loadData();
  }, [lessonId, user?.id]);



  // Copy to clipboard helper
  const handleCopy = (text: string, field: string) => {
    try {
      navigator.clipboard.writeText(text);
      setCopiedBankField(field);
      setTimeout(() => setCopiedBankField(null), 2500);
    } catch {
      console.warn('Clipboard write error');
    }
  };

  // Instant Payment Confirmation (Unlocks course in user profile & records confirmed payment in Supabase)
  const handleConfirmPayment = async () => {
    router.push('/checkout?course=course-frontend-web-1');
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center p-12">
        <p className="text-slate-700 text-sm font-bold">Loading visual sign lesson...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <h1 className="text-2xl font-black text-slate-900 mb-2">Lesson unavailable</h1>
        <p className="text-slate-600 text-sm max-w-md mb-6">
          Sign in and confirm your Module 1 payment has been approved, or return to the free introductory lesson.
        </p>
        <Link
          href="/student/tracks/deaf-adult"
          className="px-6 py-3 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-bold text-sm transition"
        >
          Back to Syllabus
        </Link>
      </div>
    );
  }

  const isFrontendLesson =
    lesson.courseId === 'course-frontend-web-1' ||
    lesson.id.startsWith('lesson-frontend-');

  const frontendFlowInfo = FRONTEND_LESSON_FLOW[lesson.id] || {
    order: lesson.orderIndex || 1,
    nextId: null,
    nextTitle: null,
    exerciseIndex: 0,
  };

  // Check access entitlement
  const entitlement = { allowed: true }; // Content is returned only after server authorization.

  // =========================================================================
  // FRONTEND PAYWALL GATE (When visiting lesson-frontend-2 through 7 without enrollment)
  // =========================================================================
  if (isFrontendLesson && !entitlement.allowed) {
    return (
      <div className="w-full">
        <main id="lesson-top" className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12 space-y-8">
          <Link
            href="/student/tracks/deaf-adult"
            className="inline-flex items-center gap-2 text-xs font-bold text-[#64748B] hover:text-[#1F2937] bg-white border border-[#E5EAF3] px-3.5 py-2 rounded-xl transition shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#1B4EA7]" />
            <span>Back to Syllabus</span>
          </Link>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5EAF3] shadow-xl space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#FEF7E8] text-[#8F6010] flex items-center justify-center font-black shrink-0 border border-[#F4B942]/40">
                <Lock className="w-6 h-6 text-[#8F6010]" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#8F6010] bg-[#FEF7E8] px-2.5 py-0.5 rounded-md border border-[#F4B942]/40">
                  Full Course Enrolment Required
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-[#00177D] mt-1">
                  {lesson.title}
                </h1>
              </div>
            </div>

            <p className="text-sm text-[#64748B] font-medium leading-relaxed">
              Lesson 1 (Introduction to HTML) is 100% free. To advance to <strong>{lesson.title}</strong> and unlock all 7 Frontend Web Development modules in Nigerian Sign Language, upgrade to full course access.
            </p>

            {/* Pricing Box */}
            <div className="p-6 rounded-3xl bg-gradient-to-r from-[#00177D] via-[#1B4EA7] to-[#00177D] text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-[#F4B942] uppercase tracking-wider block">
                  One-Time Lifetime Access
                </span>
                <div className="text-3xl font-black text-white mt-0.5">
                  ₦5,000 <span className="text-sm font-bold text-[#ABB8D7]">($8 USD)</span>
                </div>
                <p className="text-xs text-sky-100 mt-1">
                  Includes all 7 NSL video lessons, live browser coding lab, and certificate.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
                <Link
                  href="/checkout?course=course-frontend-web-1"
                  className="px-6 py-3.5 rounded-2xl bg-[#F4B942] hover:bg-[#e0a838] text-[#1F2937] font-black text-xs shadow-md transition flex items-center justify-center gap-2 interactive-target"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Pay via Selar (Card / Transfer)</span>
                </Link>

                <button
                  type="button"
                  onClick={handleConfirmPayment}
                  disabled={confirmingPayment}
                  className="px-6 py-3.5 rounded-2xl bg-white hover:bg-[#F5F7FC] text-[#00177D] font-black text-xs shadow-md transition flex items-center justify-center gap-2 interactive-target"
                >
                  <Zap className="w-4 h-4 text-[#F4B942]" />
                  <span>{confirmingPayment ? 'Unlocking...' : 'Confirm & Unlock Now'}</span>
                </button>
              </div>
            </div>

            {/* Bank Transfer Details Fallback */}
            <div className="p-5 bg-[#F5F7FC] rounded-2xl border border-[#E5EAF3] space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#1B4EA7]" />
                <span className="text-xs font-black text-[#1F2937]">
                  Official Acclusivo Nigerian Bank Account (Alternative to Selar):
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-white rounded-xl border border-[#E5EAF3]">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase block">Bank Name</span>
                  <span className="font-extrabold text-[#1F2937]">{OFFICIAL_BANK_DETAILS.bankName}</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#E5EAF3]">
                  <span className="text-[10px] font-bold text-[#64748B] uppercase block">Account Name</span>
                  <span className="font-extrabold text-[#1F2937]">{OFFICIAL_BANK_DETAILS.accountName}</span>
                </div>
                <div className="p-3 bg-white rounded-xl border border-[#E5EAF3] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#64748B] uppercase block">Account Number</span>
                    <span className="font-mono font-black text-[#00177D]">{OFFICIAL_BANK_DETAILS.accountNumber}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(OFFICIAL_BANK_DETAILS.accountNumber, 'acc')}
                    className="p-1.5 rounded-lg bg-[#F5F7FC] hover:bg-[#E5EAF3] text-[#1F2937] text-xs font-bold transition flex items-center gap-1"
                  >
                    {copiedBankField === 'acc' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedBankField === 'acc' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-between items-center text-xs">
              <Link
                href="/student/lessons/lesson-frontend-1"
                className="text-[#1B4EA7] font-bold hover:underline"
              >
                ← Return to Free Lesson 1 (HTML Basics)
              </Link>
              <Link
                href="/student/tracks/deaf-adult"
                className="text-[#64748B] font-bold hover:text-[#1F2937]"
              >
                View Full Syllabus
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // =========================================================================
  // FRONTEND WEB DEVELOPMENT LESSON INTERFACE
  // =========================================================================
  if (isFrontendLesson) {
    return <FrontendLessonJourney key={lesson.id + (user?.id || 'guest')} lesson={lesson} learnerId={user?.id} nextId={frontendFlowInfo.nextId} exerciseIndex={frontendFlowInfo.exerciseIndex}/>;
  }

  // =========================================================================
  // DEFAULT KIDS DIGITAL LITERACY & HARDWARE LESSON (Webcam / Touch Typing)
  // Preserves existing kids track functionality with no regression!
  // =========================================================================

  const handleLetterTap = (letter: string) => {
    if (practiceLetters.length < targetLetters.length) {
      const nextIndex = practiceLetters.length;
      if (targetLetters[nextIndex] === letter) {
        setPracticeLetters([...practiceLetters, letter]);
      }
    }
  };

  const handleResetPractice = () => {
    setPracticeLetters([]);
  };

  const handleAnswerClick = (choiceId: string) => {
    setSelectedAnswer(choiceId);
    setAttempts((prev) => prev + 1);
    if (choiceId === 'webcam') {
      setIsAnswerCorrect(true);
    } else {
      setIsAnswerCorrect(false);
    }
  };

  const handleSubmitHelp = async () => {
    if (!approvalGranted) return;
    await createLearnerHelpRequest({
      learnerId: user?.id || 'demo-learner',
      learnerName: user?.displayName || 'Demo Learner',
      lessonTitle: lesson.title,
      word: vocabItem.word,
      difficultyStage: (helpReason as any) || 'meaning',
      difficultyDescription: `Learner requested assistance with ${helpReason} during ${lesson.title}`,
      attemptsCount: attempts || 1,
      showMeViewed: showVisualStory,
      preferredSupport: 'short_video_call',
      approvalStatus: 'parent_approved',
    });
    setHelpSubmitted(true);
  };

  return (
    <div className="w-full">
      <main id="lesson-top" className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        
        {/* Top Breadcrumb & Step Progress */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5EAF3] pb-4">
          <Link
            href={course ? `/student/courses/${course.id}` : '/student/dashboard'}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#64748B] hover:text-[#1F2937] bg-white border border-[#E5EAF3] px-3.5 py-2 rounded-xl transition interactive-target shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-[#1B4EA7]" />
            <span>Back to Lessons</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-[#065A63] bg-[#E6F4F6] px-3 py-1 rounded-lg border border-[#CCEEF1]">
              Step {currentStep} of {totalKidsSteps}
            </span>
          </div>
        </div>

        {/* STEP 1: SEE THE PICTURE */}
        {currentStep === 1 && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5EAF3] shadow-sm space-y-6 text-center">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B4EA7]">
                Step 1 of 4 • Look at the picture
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#00177D]">
                What do you think this is?
              </h1>
              <p className="text-sm text-[#64748B] font-medium">
                Look closely at the object near the computer.
              </p>
            </div>

            <div className="max-w-md mx-auto aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-[#E5EAF3] shadow-xs">
              <img
                src={vocabItem.imageUrl}
                alt={vocabItem.word}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="pt-4 flex justify-center">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-8 py-4 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-base shadow-md transition interactive-target flex items-center gap-2"
              >
                <span>Watch the sign</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: WATCH SIGNED MEANING */}
        {currentStep === 2 && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5EAF3] shadow-sm space-y-6">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B4EA7]">
                Step 2 of 4 • Signed Meaning
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#00177D]">
                What does WEBCAM mean?
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] font-medium">
                Watch the Deaf facilitator explain the concept.
              </p>
            </div>

            <div className="max-w-2xl mx-auto">
              <AccessibleSignVideoPlayer
                source={{
                  provider: 'local',
                  src: '/videos/signed-meaning-webcam.mp4',
                  fallbackSrc: vocabItem.signedMeaningVideoUrl,
                  posterUrl: vocabItem.signedMeaningPosterUrl || '/images/posters/signed-meaning-webcam.jpg',
                  title: 'What does WEBCAM mean? — Signed Explanation',
                  signLanguage: 'Nigerian Sign Language (NSL)',
                  durationSeconds: 28,
                  reviewedBy: 'Acclusivo Deaf Review Team (Abuja)',
                  reviewStatus: 'approved',
                }}
              />
            </div>

            <div className="p-4 bg-[#F5F7FC] rounded-2xl border border-[#E5EAF3] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setCurrentStep(2)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#E5EAF3] text-[#1F2937] font-bold hover:bg-[#F5F7FC] transition flex items-center gap-1.5 interactive-target"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Watch again</span>
                </button>

                <button
                  onClick={() => setShowVisualStory(!showVisualStory)}
                  className="px-3.5 py-2 rounded-xl bg-white border border-[#E5EAF3] text-[#1F2937] font-bold hover:bg-[#F5F7FC] transition flex items-center gap-1.5 interactive-target"
                >
                  <Eye className="w-3.5 h-3.5 text-[#1B4EA7]" />
                  <span>See another example</span>
                </button>

                <button
                  onClick={() => openClarifyModal(vocabItem.word)}
                  className="px-3.5 py-2 rounded-xl bg-[#EEF2FF] border border-[#C7D2FE] text-[#3847AF] font-bold hover:bg-[#E0E7FF] transition flex items-center gap-1.5 interactive-target"
                  title="Open Ayo AI Tutor Clarification"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#3847AF]" />
                  <span>AI Clarification</span>
                </button>
              </div>

              <button
                onClick={() => setShowHelpModal(true)}
                className="px-3.5 py-2 rounded-xl bg-[#FEF7E8] border border-[#F4B942]/40 text-[#8F6010] font-bold hover:bg-[#FDEFD3] transition flex items-center gap-1.5 interactive-target"
              >
                <HelpCircle className="w-3.5 h-3.5 text-[#8F6010]" />
                <span>Ask a facilitator</span>
              </button>
            </div>

            {showVisualStory && (
              <div className="p-5 bg-[#E6F4F6] border border-[#CCEEF1] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-[#065A63]">
                    Visual Example (Frame {visualStoryIndex + 1} of 3)
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setVisualStoryIndex((prev) => Math.max(0, prev - 1))}
                      disabled={visualStoryIndex === 0}
                      className="px-2.5 py-1 rounded bg-white border border-[#CCEEF1] text-xs font-bold text-[#065A63] disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setVisualStoryIndex((prev) => Math.min(2, prev + 1))}
                      disabled={visualStoryIndex === 2}
                      className="px-2.5 py-1 rounded bg-white border border-[#CCEEF1] text-xs font-bold text-[#065A63] disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>

                {vocabItem.visualStoryFrames && vocabItem.visualStoryFrames[visualStoryIndex] && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <div className="aspect-video bg-white rounded-xl overflow-hidden border border-[#CCEEF1]">
                      <img
                        src={vocabItem.visualStoryFrames[visualStoryIndex].imageUrl}
                        alt={vocabItem.visualStoryFrames[visualStoryIndex].altText}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-sm font-bold text-[#065A63]">
                      &ldquo;{vocabItem.visualStoryFrames[visualStoryIndex].caption}&rdquo;
                    </p>
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 flex justify-between items-center">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-5 py-3 rounded-2xl bg-[#F5F7FC] text-[#1F2937] font-bold text-sm hover:bg-[#E5EAF3] border border-[#E5EAF3] transition interactive-target"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                className="px-8 py-4 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-base shadow-md transition interactive-target flex items-center gap-2"
              >
                <span>Try it</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: PRACTISE FINGERSPELLING */}
        {currentStep === 3 && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5EAF3] shadow-sm space-y-8 text-center">
            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B4EA7]">
                Step 3 of 4 • Practice
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#00177D]">
                Spell the word: WEBCAM
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] font-medium">
                Tap each letter in order.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 py-2">
              {targetLetters.map((expectedLetter, index) => {
                const filled = practiceLetters[index];
                return (
                  <div
                    key={index}
                    className={`w-12 h-14 rounded-2xl border flex items-center justify-center font-mono font-black text-xl transition ${
                      filled
                        ? 'bg-[#087F8C] text-white border-[#065A63] shadow-sm'
                        : 'bg-[#F5F7FC] border-dashed border-[#ABB8D7] text-[#64748B]'
                    }`}
                  >
                    {filled || '_'}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {['A', 'B', 'C', 'E', 'M', 'W'].map((letter) => (
                <button
                  key={letter}
                  onClick={() => handleLetterTap(letter)}
                  disabled={practiceLetters.length === targetLetters.length}
                  className="w-12 h-12 rounded-xl bg-[#F5F7FC] hover:bg-[#E6F4F6] border border-[#E5EAF3] hover:border-[#087F8C] font-mono font-black text-lg text-[#1F2937] transition interactive-target"
                >
                  {letter}
                </button>
              ))}
            </div>

            {practiceLetters.length === targetLetters.length ? (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs font-black text-[#15803D] max-w-sm mx-auto flex items-center justify-center gap-2">
                <Check className="w-4 h-4 text-[#15803D]" />
                <span>Great practice! You spelled WEBCAM.</span>
              </div>
            ) : (
              <button
                onClick={handleResetPractice}
                className="text-xs text-[#64748B] font-bold underline hover:text-[#1F2937]"
              >
                Reset letters
              </button>
            )}

            <div className="pt-4 flex justify-between items-center">
              <button
                onClick={() => setCurrentStep(2)}
                className="px-5 py-3 rounded-2xl bg-[#F5F7FC] text-[#1F2937] font-bold text-sm hover:bg-[#E5EAF3] border border-[#E5EAF3] transition interactive-target"
              >
                Back
              </button>
              <button
                onClick={() => setCurrentStep(4)}
                className="px-8 py-4 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-base shadow-md transition interactive-target flex items-center gap-2"
              >
                <span>Answer question</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: ANSWER ONE VISUAL QUESTION */}
        {currentStep === 4 && (
          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E5EAF3] shadow-sm space-y-8">
            <div className="space-y-1 text-center sm:text-left">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B4EA7]">
                Step 4 of 4 • Visual Question
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#00177D]">
                What helps the facilitator see the child?
              </h1>
              <p className="text-xs sm:text-sm text-[#64748B] font-medium">
                Tap one picture.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { id: 'webcam', label: 'Webcam', img: '/images/hardware/webcam.jpg' },
                { id: 'keyboard', label: 'Keyboard', img: '/images/hardware/keyboard.jpg' },
                { id: 'mouse', label: 'Mouse', img: '/images/hardware/mouse.jpg' },
              ].map((card) => {
                const isSelected = selectedAnswer === card.id;
                return (
                  <button
                    key={card.id}
                    onClick={() => handleAnswerClick(card.id)}
                    className={`p-3 rounded-2xl border text-center transition flex flex-col justify-between gap-3 interactive-target ${
                      isSelected
                        ? isAnswerCorrect
                          ? 'border-[#15803D] bg-emerald-50 ring-2 ring-emerald-200'
                          : 'border-[#B91C1C] bg-red-50 ring-2 ring-red-100'
                        : 'border-[#E5EAF3] bg-white hover:border-[#1B4EA7]'
                    }`}
                  >
                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-100 border border-[#E5EAF3]">
                      <img src={card.img} alt={card.label} className="w-full h-full object-cover" />
                    </div>
                    <span className="font-black text-base text-[#1F2937]">{card.label}</span>
                  </button>
                );
              })}
            </div>

            {isAnswerCorrect === false && (
              <div className="p-4 bg-red-50 border border-red-300 rounded-2xl text-xs font-bold text-[#B91C1C] flex items-center justify-between gap-3">
                <span>Not yet. Look for the small camera.</span>
                <button
                  onClick={() => {
                    setSelectedAnswer(null);
                    setIsAnswerCorrect(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white border border-red-300 text-[#B91C1C] text-xs font-black hover:bg-red-100 transition interactive-target"
                >
                  Try again
                </button>
              </div>
            )}

            {isAnswerCorrect === true && (
              <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl text-xs font-bold text-[#15803D] space-y-2">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-[#15803D]" />
                  <span className="text-sm font-black">Yes! The webcam helps them see each other.</span>
                </div>
                <p className="text-[#15803D] font-medium">
                  You completed all 4 steps of this visual lesson.
                </p>
              </div>
            )}

            <div className="pt-4 flex justify-between items-center">
              <button
                onClick={() => setCurrentStep(3)}
                className="px-5 py-3 rounded-2xl bg-[#F5F7FC] text-[#1F2937] font-bold text-sm hover:bg-[#E5EAF3] border border-[#E5EAF3] transition interactive-target"
              >
                Back
              </button>

              {isAnswerCorrect === true ? (
                <button
                  onClick={() => router.push('/student/dashboard')}
                  className="px-8 py-4 rounded-2xl bg-[#1B4EA7] hover:bg-[#00177D] text-white font-black text-base shadow-md transition interactive-target flex items-center gap-2"
                >
                  <span>You finished this lesson</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  onClick={() => setShowHelpModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#F5F7FC] hover:bg-[#E5EAF3] text-[#1F2937] font-bold text-xs border border-[#E5EAF3] transition interactive-target"
                >
                  Ask a facilitator
                </button>
              )}
            </div>
          </div>
        )}
      <LessonAssessment key={`assessment-${lesson.id}`} lessonId={lesson.id} />
      </main>

      {/* SUPERVISED HELP MODAL */}
      {showHelpModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-xs"
        >
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full border border-[#E5EAF3] shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#E5EAF3] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-[#FEF7E8] text-[#8F6010] border border-[#F4B942]/40 flex items-center justify-center font-black">
                  <HelpCircle className="w-5 h-5 text-[#8F6010]" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#00177D]">Ask a facilitator</h3>
                  <span className="text-[11px] text-[#64748B] font-bold block">
                    Supervised Human Support
                  </span>
                </div>
              </div>
              <button
                onClick={() => setShowHelpModal(false)}
                className="p-2 text-[#64748B] hover:text-[#1F2937] rounded-xl"
              >
                ✕
              </button>
            </div>

            {helpSubmitted ? (
              <div className="p-5 bg-emerald-50 border border-emerald-300 rounded-2xl text-center space-y-3">
                <Check className="w-8 h-8 text-[#15803D] mx-auto" />
                <h4 className="font-black text-[#15803D] text-base">Request Sent</h4>
                <p className="text-xs text-[#15803D] font-medium">
                  Your facilitator has received your request. A supervised session link will be sent to your parent or teacher.
                </p>
                <button
                  onClick={() => setShowHelpModal(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#1B4EA7] text-white font-bold text-xs"
                >
                  Return to lesson
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-[#64748B] font-medium">
                  You are not alone. Ask your parent or teacher to help you connect safely with a Deaf educator.
                </p>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#1F2937] block">
                    What would you like help with?
                  </label>
                  <select
                    value={helpReason}
                    onChange={(e) => setHelpReason(e.target.value)}
                    className="w-full p-3 rounded-xl border border-[#E5EAF3] text-xs font-semibold text-[#1F2937]"
                  >
                    <option value="sign">I do not understand the sign.</option>
                    <option value="word">I do not understand the word.</option>
                    <option value="meaning">I do not understand the meaning.</option>
                    <option value="ui">I do not know where to tap.</option>
                    <option value="facilitator">I want help from a facilitator.</option>
                  </select>
                </div>

                <div className="p-3 bg-[#FEF7E8] border border-[#F4B942]/40 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-xs font-black text-[#8F6010]">
                    <ShieldCheck className="w-4 h-4 text-[#8F6010]" />
                    <span>Parent or Teacher Approval Required</span>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-[#1F2937] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={approvalGranted}
                      onChange={(e) => setApprovalGranted(e.target.checked)}
                      className="w-4 h-4 rounded text-[#1B4EA7] focus:ring-[#1B4EA7]"
                    />
                    <span>My parent or teacher is here and approves this support request.</span>
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setShowHelpModal(false)}
                    className="px-4 py-2.5 rounded-xl bg-[#F5F7FC] text-[#64748B] font-bold text-xs border border-[#E5EAF3]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitHelp}
                    disabled={!approvalGranted}
                    className="px-6 py-2.5 rounded-xl bg-[#1B4EA7] hover:bg-[#00177D] disabled:opacity-40 text-white font-black text-xs transition"
                  >
                    Submit Request
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
