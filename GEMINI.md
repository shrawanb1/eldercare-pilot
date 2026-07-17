# GEMINI.md — Antigravity-specific overrides

This project's real standing instructions live in AGENTS.md at the
project root — read that first, every session. This file only holds
Antigravity-specific behavior that AGENTS.md (a cross-tool format) can't express.

## Autonomy
- Default to Planning Mode for schema, auth, RLS, and payment-related work.
- Fast/agent-driven mode is acceptable for isolated frontend components
  that don't touch Supabase tables containing beneficiary data.
- Always pause for explicit approval before running a database migration,
  before any `git push`, and before any deploy command.

## Multi-agent use (Manager view)
If running more than one agent at once, isolate them by domain, not by
file — e.g. one agent owns `app/(dashboard)/`, another owns
`app/(visitor)/`, another owns `lib/db/` and Supabase migrations. Never
run two agents against `lib/db/` or the Supabase schema at the same time.

## Artifacts
Save implementation plans and any generated technical spec to
`production_artifacts/` before writing code, so there's a reviewable
checkpoint. This matters more than usual on this project because a
schema or RLS mistake affects real people's data later, not just code quality.

## Model selection
Antigravity's model quotas are separate per model — don't default to one
model for everything. Task-based guidance for this project:
- Schema, RLS policy design, and anything via `.agents/rules/mcp-supabase-safety.md`:
  use Claude Opus 4.6 (Thinking). This is the highest-stakes step in the
  project — a wrong RLS policy exposes one family's data to another —
  and it's worth the extra quota cost.
- Frontend work (visit-logging form, family dashboard, any React/Tailwind
  component): use Claude Sonnet 4.6.
- Boilerplate, scaffolding, seed data, docs: use Gemini 3 Flash — cheap
  and fast, don't spend premium quota here.
- Large cross-codebase reasoning once the app has grown: Gemini 3.1 Pro (High).

## Supabase MCP
Supabase MCP is connected, meaning schema and data changes can be
executed directly against a live project through tool calls, not just
written to migration files for manual review. Treat every MCP write as
a real, immediate action — see `.agents/rules/mcp-supabase-safety.md`
for the full rule set. The short version: show the SQL before running
it, confirm which project it's targeting, and never chain "show" and
"execute" into a single uninterrupted step for anything that creates,
alters, or drops a table or policy.
