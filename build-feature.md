# Workflow: build-feature

Trigger with `/build-feature <name>`. Use this for every P0 feature
rather than open-ended requests — it enforces the plan-first discipline
this project needs.

Steps the agent must follow, in order:
1. Restate the feature request in 2-3 sentences and confirm it against
   AGENTS.md and the visit-logging skill — flag any conflict before proceeding.
2. Write a short implementation plan to `production_artifacts/` (schema
   changes needed, files to create/modify, RLS impact if any) and pause
   for approval before writing code.
3. If the feature touches the database: write the migration first,
   including the RLS policy in the same migration, and state how you
   verified the policy (e.g. "queried as family A, confirmed family B's
   row is not returned").
4. Implement the feature in small commits.
5. Write or update tests for any new `lib/` logic.
6. Summarize what changed and explicitly flag anything that still needs
   human review (e.g. "the red-flag thresholds are placeholders per the
   visit-logging skill — confirm with a clinician before real use").

## Build order for this project's P0 scope
1. Supabase schema + RLS for all five tables (do this once, carefully)
2. Auth: family login, visitor login, admin view
3. Beneficiary + visitor profile creation (admin-only screens)
4. Visit-logging form (visitor-facing)
5. Family dashboard (visit timeline)
6. Supervisor flagged-visit review view

Do not start feature 4 before 1-3 are working end-to-end with real
(fake) test data flowing through RLS correctly.
