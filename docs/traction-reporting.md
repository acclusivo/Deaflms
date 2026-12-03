# Traction reporting

## Release status

The tracking schema and own-activity read policy were applied to Supabase on 2 December 2026. Application commit `8908338` was deployed to `https://deaflms.acclusivo.com` through Vercel project `acclusivo/deaflms-bonb`; Vercel reported Ready in production. Payments remain paused during the free month.

## What is recorded

Authenticated student/parent accounts generate a lesson-start event when a Module 1 lesson is visible. The completion button records a learner-reported completion. The database controls identity and timestamps and deduplicates each lesson/event/account per Lagos calendar day. Module completion means all seven distinct lessons have been marked complete. This does not measure video watch time, learning mastery or unique people across multiple accounts.

Optional six-question ratings are accepted after the introductory lesson or all seven lessons. No public testimonial permission is implied. Records are linked internally to the account and cascade on account deletion.

## Administrator report

Open `/admin/traction` with an approved administrator account. Choose inclusive Lagos dates, then Apply dates. Counts include verified learner signups, activity, returning accounts, first lesson/module completions, feedback and administrator-confirmed manual payments. Daily signup/activity tables are admin-only. No historical activity is fabricated. Collection failures display an error, not zero traction.

Investor CSV contains aggregate period totals only. It omits account IDs, contact information, individual ratings and daily breakdowns. Satisfaction is suppressed below five responses. This limits disclosure but is not a formal statistical anonymity guarantee; do not combine narrow reports with publicly identifiable learner cohorts.

Revenue is gross confirmed one-time Module 1 bank-transfer revenue, not recurring revenue or net revenue after refunds. Acquisition attribution, sponsorship and interest-to-paid cohort conversion are not implemented in this release. Free registration does not create payment revenue or a waiting-list record.

## Verification

- 16 automated access/export/date-validation regression checks passed.
- TypeScript and production build passed during implementation.
- Live report function returned aggregate data successfully.
- Transactional learner-role test verified duplicate-start suppression, completion and feedback insertion; all test writes rolled back.
- A full browser journey with a real learner account remains a post-deployment release check.
- Production checks on 2 December 2026: campaign and signup returned HTTP 200; unauthenticated lesson 2 returned 401; traction API returned 403; a forged admin-role cookie redirected to admin login; payment submission without authentication returned 401. Browser verification confirmed all seven lesson titles, immediate registration wording, the December free offer and paused checkout.

After deployment: create and confirm a learner account, open a lesson, mark it complete, send introductory feedback, then use an approved admin account to check the report and CSV. Repeat the same lesson to confirm unique counts remain stable. Complete the seven lessons to verify module totals. Keep payments paused until the separate paid-launch security checks in `early-access-security.md` are complete.

## Admin dashboard refresh — 3 December 2026

The overview and traction pages now share one database-driven report component. Removed fixed revenue, star-based activity estimates, seeded dashboard accounts, generated profile details and personal-data exports. Admin account reads use only the protected profiles endpoint; admin course reads fail visibly instead of loading demo courses. Existing database records are preserved, including any historical test accounts; identifying and deleting those requires a separate explicit review. The overview has date filters, four primary metrics, daily counts, completion/feedback summaries and verified one-time revenue. CSV exports remain aggregate-only.

Validation: 20 access, reporting and account-source checks passed; empty and failed account reads cannot silently become demo data.
