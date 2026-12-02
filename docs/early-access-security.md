# Founding Learner access: deployment and verification

## Current launch decision
All seven Module 1 lessons are free for verified signed-in learners from 1 December through 31 December 2026 in Africa/Lagos. The offer ends at 2026-12-31T23:00:00Z. Payments are paused and remain disabled after the offer until explicitly enabled with NEXT_PUBLIC_EARLY_ACCESS_PAYMENTS_ENABLED=true and complete paid terms. Free access does not create a paid enrolment or payment record. Approved bank details and the three-day refund policy are saved only in local environment configuration.

## Implemented
- Supabase getUser verifies bearer tokens for payment and lesson APIs. Portal middleware verifies an HttpOnly Supabase access-token cookie and reads the approved database role. Local role cookies are no longer authorization.
- Session creation finishes before password/magic-link portal navigation. Auth changes refresh the server cookie. Demo login no longer grants protected access.
- Registration uses one client Auth signup request, fails on errors and does not sign in an unconfirmed account. A database trigger creates student/parent profiles without trusting elevated role metadata.
- Manual transfer submission uses the verified user's identity, NGN 5,000 and pending status. No uploaded receipt or URL success parameter activates access.
- Administrator review locks the payment row and confirms payment plus enrolment in one transaction. Repeated decisions are idempotent; finalized decisions cannot be changed through this RPC.
- The existing lesson content was moved to lib/server/lesson-content.ts; the browser fallback now contains previews only. /api/lessons/[id] checks active database enrolment before returning paid Module 1 content and then loads existing CMS content. Lesson 1 remains free. Responses are private/no-store.
- Provider webhooks remain disabled until authentic provider reconciliation is implemented. Manual transfer is the supported payment path.
- `components/student/LessonActivity.tsx` is mounted in `app/(student)/student/lessons/[id]/page.tsx` for Frontend Web Development Module 1 lessons to record `started`/`completed` events via `/api/activity` and milestone feedback via `/api/feedback`.
- `app/(admin)/admin/traction/page.tsx` (linked from `AdminSidebar` and `/admin/dashboard`) displays `/api/admin/traction` investor/funder metrics, CSV export (`acclusivo-investor-traction.csv`), and aggregate verified learner signup counts. Exports always exclude personal data; there is no unmasking toggle.

## Required deployment work
1. Review existing admin roles and confirmed payments against trusted records: the previous public policies allowed untrusted changes. Existing accounts/content are preserved, but historical entitlements need audit.
2. Apply supabase/migrations/202612010001_payment_security.sql and 202612010002_lesson_access.sql in order through Supabase SQL Editor or your migration deployment process. Applied through the Supabase SQL Editor on 2 December 2026; both transactions returned success. Post-deployment checks confirmed nine RLS-enabled tables, zero unconditional policies, both security functions and both triggers. Do not rerun schema.sql afterward: it reinstates unsafe policies. Traction migrations `202612020003_traction.sql` and `202612020004_activity_self_read.sql` were also applied on 2 December 2026. The live report function returned successfully. A rollback-only test under the authenticated learner role verified duplicate start suppression (two rows: start + completion) and intro feedback acceptance (one row). Test writes were rolled back.
3. Configure the five NEXT_PUBLIC_EARLY_ACCESS_* values documented in .env.local.example. Bank details, access duration and refund terms require the owner's actual values; collection remains closed without them. Duration is displayed policy text; timed expiration is not implemented (the existing active enrolment status controls access).
4. For paid CMS content, use a private Sanity dataset and server-only SANITY_API_READ_TOKEN. A public dataset bypasses the application gate. Existing public catalogue queries will fall back to local previews with a private dataset; test the catalogue after changing visibility.
5. Configure private/signed video hosting. Public video URLs remain accessible outside the app; moving metadata server-side does not make public media private. This repository change does not claim DRM or signed playback.
6. Verify actual learner and administrator accounts against a staging Supabase project. Check approval/rejection, duplicate references, retry/concurrent approval, expired sessions and direct REST access with anon/learner/admin credentials.

## Validation
- TypeScript passed during implementation; final validation results are reported in the delivery message.
- node scripts/test-access-boundaries.cjs: ten regression tests cover free intro access, forged identity, unpaid/paid enrolment, server-owned price/identity, and role-cookie rejection, the Lagos month cutoff, and paused payment submission. They mock database calls and do not replace live RLS/transaction tests.
- Production build passed using NEXT_BUILD_DIR=.next-validation to avoid the existing .next/trace lock.
- Built-server smoke tests: forged role cookie could not enter /admin/dashboard (redirected to admin login); unauthenticated lesson 2 and payment approval returned 401; unknown lesson returned 404; checkout returned 200.

Remote security migrations are deployed and their database objects verified. No live bank transaction, private media configuration, or complete live learner journey has been verified. Do not open payment collection until deployment checks pass.

