# Progress Report: Diaspora Eldercare Pilot (MVP)

This report details the implementation progress, identified technical gaps, pending decisions, compliance requirements, and pre-launch blockers for the Diaspora Eldercare Pilot subscription platform MVP.

---

## 1. Tech Stack Overview
* **Frontend Framework:** Next.js 14+ (App Router), TypeScript (Strict Mode).
* **Database & Auth:** Supabase (Postgres, GoTrue Auth, Storage, Row Level Security).
* **Styling:** Tailwind CSS (designed with responsive support for visitor-facing phone browsers).
* **Localization:** Light-weight context-based dictionary implementation (`src/lib/i18n/`) for English/Nepali.

---

## 2. Completed Features & Implementation Progress

### A. Database Schema & Row Level Security (RLS)
The database contains six core tables configured to isolate family records strictly and enable secure supervisory workflows:
* **Tables Created:** `families`, `beneficiaries`, `visitors`, `supervisors`, `visits`, `subscriptions`.
* **Security Architecture:** Circular recursion vulnerabilities were resolved by replacing the old security model with secure parameterless `SECURITY DEFINER` functions enforcing `auth.uid()` internally:
  - `get_assigned_visitor_ids_for_family()`
  - `get_beneficiary_ids_for_visitor()`
  - `get_family_id_for_user()`
  - `get_visitor_id_for_user()`
* **RLS Policies Enforced:**
  - **Families:** Can only view/insert/update profiles, beneficiaries, and visits linked to their own accounts.
  - **Visitors:** Can only read assigned beneficiary profiles and read/insert/update visits they log.
  - **Supervisors:** Can query all visits and beneficiaries for quality monitoring.
* **Family Health History Additions:**
  - Column fields for `health_history_consent`, `health_history_consent_at`, and `health_history_consent_by` added to the `beneficiaries` table.
  - New table `family_health_history` created with supervisor-only permissions, requiring consent to insert records.
  - RPC function `grant_health_history_consent()` registered for family consent management.

### B. Authentication & Session Routing (`src/app/actions/auth.ts`)
* Implemented minimal login flow using email/password via Supabase Auth.
* Auth middleware handles user session preservation.
* Session routing checks the user's role:
  - Care Visitors redirect to `/visits/new`
  - Supervisors redirect to `/supervisor`
  - Family members redirect to `/dashboard`

### C. Care Visitor Visit Form (`src/app/visits/new/`)
* **Responsive Layout:** A clean, mobile-first interface optimized for lower-end Android browser viewports.
* **Vitals Logs:** Form includes input fields (with numeric pads) for:
  - Systolic BP, Diastolic BP, Pulse (BPM), and Temperature (Fahrenheit input converting to Celsius internally).
* **Compliance Checks:** Checkboxes for medication compliance, mood notes (max 200 chars), general notes, and a flagged-visit box.
* **Localization:** Language toggle (Nepali/English) translates form fields. Visitor view defaults to Nepali.

### D. Family Dashboard (`src/app/dashboard/`)
* Displays visit history, logs, and vitals.
* Visual distinctions for flagged visits (`is_flagged = true`) with warning tags ("⚠️ Flagged Visit") and the specific clinical flag reasons clearly displayed.

### E. Supervisor Flagged-Visits Dashboard (`src/app/supervisor/`)
* Lists unresolved flagged visits.
* Allows supervisor review of logged data (BP, Pulse, Temp, Meds, Notes).
* Integrated "Resolve" action utilizing the `resolve_visit_flag()` Postgres RPC function to securely flag visits as resolved.

---

## 3. Technical Gaps & Database Drift

| Issue Type | File/Table | Description |
| :--- | :--- | :--- |
| **Code-Spec Gap** | `src/app/visits/new/visit-form.tsx` | Missing `<input type="file" name="photo">` in the UI form. The backend server action (`createVisit` in `src/app/actions/visits.ts`) is already programmed to process, validate, upload to the `visit-photos` bucket, and record the path. |
| **DB Schema Drift** | `subscriptions` table | The live database contains a `created_at` column (`timestamp with time zone`) that is not documented in the schema specification (`SKILL.md`). |
| **Test Artifacts** | `scripts-debug/` | Development test scripts (e.g., `capture-screenshots.js`, `simulate-ui-submissions.js`, `verify-db.js`, `test-auth.js`) are still present in the repository and must be deleted before production. |

---

## 4. Pending Decisions & Compliance Items

### A. Clinical & Translation Sign-off (Pre-Launch Hard Blockers)
* **Vitals Thresholds:** Current thresholds (Systolic >160/<90, Diastolic >100/<60, Pulse >100/<50, Temp >38.0/<35.5°C) are placeholders. They require human validation by a qualified clinician before live launch.
* **Nepali UI Register:** The dictionary translations (`ne.json`) require native-speaker review to balance formal vs. conversational tone.

### B. Legal & Operational Questions
* **Licensing:** Verification that the platform's "monitoring and escalation" scope keeps it outside the licensing requirements of a formal "health institution" under the Nepal Public Health Service Act.
* **Tax/Forex:** Tax treatment and Nepal Rastra Bank (NRB) regulations regarding incoming foreign-currency subscriptions.
* **Liability & Insurance:** Sourcing operational insurance for home-visit care providers in Nepal.
* **Labor Relations:** Deciding employment vs. independent contracting engagement structures for care visitors.
* **Hiring:** Verification of Nepal Health Professional Council (NHPC) registration for care visitor candidates.

### C. Deferred Features (Post-Pilot Scope)
* Admin dashboards for visitor/beneficiary account creation (currently managed via SQL/MCP).
* Automated SOS/emergency notifications (relying on manual phone tree for visitor-to-supervisor alerts).
* Automated recurring subscription billing (managed via manual invoicing for pilot families).
* Push notifications (using email/WhatsApp digests in the interim).
* Nepali toggle for the Family Dashboard (Care Visitor interface was prioritized for P0).

---

## 5. Pre-Launch Checklist

- [ ] Complete clinical validation of vitals thresholds.
- [ ] Complete native-speaker sign-off on Nepali JSON dictionaries.
- [ ] Add the missing file-input element for visitor photo uploads in `visit-form.tsx`.
- [ ] Delete all debug scripts under `scripts-debug/`.
- [ ] Run the database cleanup script to wipe all test database records (families, visitors, beneficiaries, visits) before onboarding real clients.
- [ ] Execute `npm run build` to verify production type safety.
