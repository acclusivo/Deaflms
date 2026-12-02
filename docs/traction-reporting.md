# Traction reporting

## Release status

The tracking schema and own-activity read policy were applied to Supabase on 2 December 2026. The application changes still require deployment to the public Next.js host. Payments remain paused during the free month.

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

After deployment: create and confirm a learner account, open a lesson, mark it complete, send introductory feedback, then use an approved admin account to check the report and CSV. Repeat the same lesson to confirm unique counts remain stable. Complete the seven lessons to verify module totals. Keep payments paused until the separate paid-launch security checks in `early-access-security.md` are complete.
