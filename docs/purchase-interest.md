# Purchase-interest survey

Offer `module1-jan2027-v1`: one payment of NGN 5,000 for the same seven Module 1 lessons during 1–31 January 2027. No new content, recurring charge or payment commitment is implied. Payment collection remains paused.

Approved student/parent accounts become eligible after recording introductory lesson completion. The optional survey is displayed inside lesson activity, including for returning learners with an existing completion. It asks Yes / Maybe / No, requires permission for account-linked storage and anonymous investor totals, and allows answers to be changed. No notification subscription is created.

The database identifies respondents using `auth.uid()`, enforces eligibility and choice/version constraints, sets timestamps on the server and upserts a single response per account and offer version. Clients can read only their own answer and cannot write the table directly. The admin report returns aggregates only and excludes the traction exclusion register.

Date filters define the cohort: learners who first completed the intro within the selected dates. Survey metrics describe that cohort's CURRENT latest answers, not historical answer snapshots. Eligible learners include nonrespondents. Yes percentage is Yes/respondents; response rate is respondents/eligible. Zero denominators produce null, not 0%. Changed opinions replace earlier opinions. CSV includes the offer version, price, access description and cohort definition; it never exports respondent identifiers.

Deployment: apply `202612030006_purchase_interest.sql` before releasing the application. Then test duplicate submission/update, self-only reads, ineligible rejection, admin-only aggregate access, exclusions and CSV. Use rolled-back SQL tests to avoid fabricating investor evidence. Keep existing test identities out of investor reports.

Local validation: production build, TypeScript and 24 access/traction tests pass. Production migration and live verification pending: Supabase dashboard remained on its Taking longer than expected loading error after retries. Application changes have not been pushed, because the new reporting RPC must be installed before release.
