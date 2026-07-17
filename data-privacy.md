# Rule: Data privacy and safety

This project handles an elderly person's health information and a
family's payment relationship. Treat every decision here more
conservatively than a typical side project.

## Row Level Security (non-negotiable)
- `beneficiaries`, `visits`, and any table referencing them must have
  RLS enabled from the migration that creates them.
- Policy shape: a `families` row can only read/write `beneficiaries`
  and `visits` rows where `beneficiaries.family_id = auth.uid()`'s
  linked family — never a broader policy "for convenience during dev."
- Visitors and the supervisor need a *different* policy: a visitor can
  only read/write visits for beneficiaries currently assigned to them
  (via the `visitor_id` on the beneficiary or a join table) — not all
  beneficiaries in the system.
- Admin (you) uses the Supabase service role for admin tooling only —
  never expose the service role key to any client-side code.

## Consent and scope-of-practice boundaries in the product itself
- The visit-logging form must never present a diagnosis, suggested
  treatment, or medication change as output. It records what the
  visitor observed and flags it against clinician-provided thresholds.
- The family dashboard should present visit history, vitals trends, and
  notes as recorded — never an AI-generated interpretation of health
  status. If a "summary" feature is requested, it must summarize what
  was logged, not infer a medical conclusion.

## Secrets and environment
- `.env.local` holds `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  and `SUPABASE_SERVICE_ROLE_KEY` (server-only, never exposed to the client bundle).
- Add `.env.local` to `.gitignore` before the first commit — verify this
  is done, don't assume a template already has it.

## Seed / test data
- All local development and demo data uses clearly fake names, e.g.
  "Test Beneficiary — Bharatpur Pilot," fake phone numbers in the
  555-01xx range, and a placeholder photo asset — never a real family's
  information, even during internal testing.
- **PRE-LAUNCH CLEANUP GATE (HARD BLOCKER):** Every fake/test row 
  (e.g., `family-a@test.com`, Test Beneficiary A, and any test visits generated via scripts) 
  MUST be explicitly deleted from the live database before any real family is onboarded. 
  This is a mandatory step for go-live and is not optional cleanup.
  **Verification:** This cleanup must be proven by executing and showing the result 
  of a direct SQL query against all five tables to ensure no test data remains:
  ```sql
  SELECT 
    (SELECT count(*) FROM auth.users WHERE email LIKE '%@test.com') as auth_test,
    (SELECT count(*) FROM families WHERE contact_email LIKE '%@test.com') as families_test,
    (SELECT count(*) FROM visitors WHERE full_name LIKE 'Test%') as visitors_test,
    (SELECT count(*) FROM beneficiaries WHERE full_name LIKE 'Test%') as beneficiaries_test,
    (SELECT count(*) FROM visits WHERE mood_note LIKE 'Puppeteer%' OR mood_note LIKE 'Test%') as visits_test,
    (SELECT count(*) FROM subscriptions WHERE notes LIKE 'Test%' OR family_id IN (SELECT id FROM families WHERE contact_email LIKE '%@test.com')) as subscriptions_test,
    (SELECT count(*) FROM supervisors WHERE email LIKE '%@test.com') as supervisors_test;
  ```
  This query must return zero for all columns, not just asserted as complete.
- **TEST ARTIFACT CLEANUP:** Any files created solely for End-to-End (E2E) testing, automated verification, or simulated interactions (such as `src/app/api/test/route.ts`, `test-e2e.js`, `simulate-ui-submissions.js`, `capture-screenshots.js`, etc.) MUST be completely removed from the repository prior to onboarding any real families or pushing to a production deployment.
