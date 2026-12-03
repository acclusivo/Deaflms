# Traction integrity audit — 3 December 2026

## Verified sources

Read-only production Supabase queries found 21 authentication accounts, 16 profiles, 11 student profiles (all with confirmed authentication email), one approved teacher, two accounts with activity, seven unique learner/lesson completions, one module completer, and one feedback submission. These are stored records, not proof of unique real-world customers. One student name explicitly contains a test label.

Two legacy `selar_instant` payment rows total NGN 10,000 and have status `confirmed`, but no reviewer or review timestamp. They remain unreconciled. Do not claim this as verified collected revenue. The traction report already requires reviewed manual bank transfers, so these legacy rows are excluded. Preserve payment history until reconciliation with the provider.

The profiles table has no onboarding completion timestamp. Populated age, education and interface fields can be defaults; do not report them as completed onboarding.

## Sanity and Mux

A live read of the configured Sanity dataset found all seven canonical lesson documents (`lesson-frontend-1` through `lesson-frontend-7`) with Mux playback references, plus three additional non-draft lesson documents for headings, links and images. No course or module documents were returned. Playback references are inventory evidence, not an independent streaming health check.

The empty Supabase lessons table is not evidence that the learning content is missing. The protected lesson endpoint resolves canonical IDs against Sanity. Do not delete or duplicate Sanity lessons or Mux assets to populate Supabase.

## Prepared correction

Migration `202612030005_traction_integrity.sql` corrects Frontend metadata to seven lessons and one module; retains the three unavailable catalogue records as unpublished drafts; creates an admin-readable, RLS-protected exclusion register; and excludes registered test accounts consistently from signups, activity, completion, payments, feedback and daily reporting. It initially registers only profiles explicitly beginning with `Test ` (case-insensitive). Other accounts still require human review; absence of this label is not proof of authenticity.

Accounts, learning history and payment history are preserved. Exclusions can be reversed by an authorized database administrator without deleting users. Ordinary authenticated clients cannot write exclusions.

Deployment status: applied to production through the signed-in Supabase SQL Editor on 3 December 2026. The equivalent guarded function-definition patch checked for exactly six exclusion filters before committing. Verified afterward: one published course, Frontend seven lessons/one module, one excluded account, RLS enabled, authenticated INSERT denied. No Sanity or Mux mutations were performed.

The December 1?31 report returned two verified signups, two active learners, one intro completer, one module completer, seven lesson completions, one feedback response, zero returning learners, zero verified payments and NGN 0 collected one-time revenue. These are date-filtered recorded activities, not independently verified unique people. The two legacy Selar records remain preserved for reconciliation.

Existing 20 access/traction tests passed before application. The live SQL report executed successfully after application.
