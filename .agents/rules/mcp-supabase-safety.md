# Rule: Supabase MCP execution safety

Supabase MCP is connected in this workspace, so the agent can create
tables, alter schema, write RLS policies, and run queries directly
against a live Supabase project through tool calls — not just generate
a migration file for you to review by hand later. This is more
convenient and more dangerous than file-based migrations, so it gets
its own rule file.

## Before every schema-writing MCP call
1. Print the exact SQL (or the exact MCP tool call and its arguments)
   it is about to run.
2. State which Supabase project it is targeting (project ref or name)
   out loud, so a mismatch is obvious before anything runs — not after.
3. Wait for an explicit "yes, run it" from me. Do not treat "show me
   the SQL" as implicit permission to then immediately execute it in
   the same turn — those are two separate approvals.

This applies to: `CREATE TABLE`, `ALTER TABLE`, any RLS policy
(`CREATE POLICY` / `ALTER POLICY` / `DROP POLICY`), and any migration
that changes existing structure. It does not apply to plain read-only
`SELECT` queries used to verify something — those can run without
a pause.

## Project isolation
Confirm at the start of every session that the Supabase project
connected via MCP is the dedicated project for this eldercare pilot —
not a project shared with or reused from another Everonix product
(ClinicOS, the restaurant SaaS, Rajschool, etc.). If you are not sure
which project is connected, ask before the first write of the session.
A schema mistake here should never be able to touch unrelated data or
unrelated real users.

## Absolutely never via MCP without a separate, explicit, table-named confirmation
- `DROP TABLE`
- `TRUNCATE`
- `DELETE` without a `WHERE` clause
- Any RLS policy change on a table that already holds real (non-seed) data

## RLS is not optional and not a follow-up step
Every table created via MCP that holds beneficiary or visit data must
have its RLS policy created in the *same* approved action as the table
itself — per AGENTS.md rule 2. "Create the table now, add RLS later" is
not an acceptable sequence, even for a quick prototype.

## Verify, don't assume
After any MCP schema or policy change, run a read-only proof query
before calling the step done — e.g. authenticate as test family A and
confirm a query for family B's beneficiary returns nothing. State the
result of that check explicitly rather than assuming the policy is
correct because it was written correctly.

## Result reporting
Any message that reports the result of a database write MUST contain the write's SQL and the write's proof output as pasted text in that same message — no exceptions, no "I'll show you if you ask."
