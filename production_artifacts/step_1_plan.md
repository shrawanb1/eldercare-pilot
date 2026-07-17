# Step 1: Scaffold Next.js & Supabase Setup

This plan covers Step 1 of the kickoff process: scaffolding the frontend and setting up the Supabase data access layer.

## Proposed Changes

### Scaffold Project
I will run `npx create-next-app@latest . --typescript --tailwind --eslint --app --use-npm --src-dir --import-alias "@/*"` to create the Next.js 14 project in the current directory (`d:\prototypes\healthcare webapp`).

### Dependencies
- `@supabase/ssr`: For setting up Supabase in Next.js App Router.
- `@supabase/supabase-js`: The core Supabase client library.
- `zod`: For input validation, per the data model rules.

### File Structure

#### [NEW] .env.local.example
Placeholder environment variables:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

#### [NEW] .env.local
Will be generated locally with real values from the new `ubdpsrfnblzebmiwwfvv` project, but gitignored.

#### [NEW] src/lib/supabase/client.ts
Supabase client for browser/client components.

#### [NEW] src/lib/supabase/server.ts
Supabase client for server components, API routes, and server actions using `@supabase/ssr`.

#### [NEW] src/lib/supabase/middleware.ts
Middleware to manage Supabase auth sessions across requests.

#### [MODIFY] src/middleware.ts
Integrate the Supabase auth middleware.

#### [NEW] production_artifacts/step_1_scaffold.md
I will save this plan here to fulfill the `GEMINI.md` artifact persistence requirement.

## User Review Required
> [!IMPORTANT]
> Please review this plan to confirm the tech stack and folder structure (`src/lib/supabase/`). Once approved, I will scaffold the project, set up these files, populate `.env.local` with the new "Eldercare Pilot" credentials, and stop to await your approval for Step 2.
