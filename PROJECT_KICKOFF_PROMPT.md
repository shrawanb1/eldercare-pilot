# Project kickoff prompt

Paste this into Antigravity's agent chat (Planning Mode on) after you've
placed AGENTS.md, GEMINI.md, and the `.agents/` folder in your project
root. Do this as the very first message in a fresh workspace.

---

Read AGENTS.md, GEMINI.md, and everything under `.agents/rules/` and
`.agents/skills/` before doing anything else — including
`.agents/rules/mcp-supabase-safety.md`, since Supabase MCP is connected
in this workspace and can execute schema changes directly against a
live project. Confirm you've read them by summarizing the five data
model tables, the two non-negotiable rules (diagnostic-logic boundary
and RLS-from-first-migration), and the MCP approval process back to me
in your own words before we continue. Also tell me which Supabase
project MCP is currently pointed at.

Once confirmed, do the following, pausing for my approval between each
numbered step — do not skip ahead:

1. Scaffold a new Next.js 14 (App Router) + TypeScript + Tailwind
   project. Set up the Supabase client (browser + server) following
   Next.js App Router conventions, with environment variables read from
   `.env.local` per the data-privacy rule. Do not write real credentials
   anywhere — use placeholder values in `.env.local.example`.

2. Using Supabase MCP, prepare the schema for all five tables from the
   visit-logging skill, with RLS policies included in the same action
   per `.agents/rules/mcp-supabase-safety.md`. Show me the exact SQL and
   which project it targets, and wait for my explicit go-ahead before
   executing anything via MCP. After it runs, explain in plain language
   exactly what each RLS policy allows and denies, and run the
   family-A/family-B proof query to show it actually works.

3. Seed the local database with obviously fake test data: two test
   families, two test beneficiaries, one test visitor, a handful of
   test visits including at least one flagged visit. Use the fake-data
   convention from the data-privacy rule.

4. Build authentication: family login, visitor login, and a simple
   admin view gated to my account only. Use Supabase Auth. Keep it
   minimal — email/password is fine for the pilot, no need for social login.

5. Follow the build order in `.agents/workflows/build-feature.md` for
   the remaining P0 features — use `/build-feature` for each one rather
   than building them all in one pass.

Ask me before installing any dependency that isn't already implied by
the stack in AGENTS.md (Next.js, TypeScript, Tailwind, Supabase client,
Zod). If you think something else is genuinely needed (e.g. a date
formatting library), name it and explain why before adding it.
