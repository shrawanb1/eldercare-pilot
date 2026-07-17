---
name: visit-logging
description: Defines the core data model (families, beneficiaries, visitors, visits, subscriptions) and the visit-logging form spec. Use when creating or modifying the Supabase schema, the visit-logging form, the family dashboard, or the beneficiary/visitor profile pages.
---

# Skill: Visit logging and data model

## Data model (build exactly this for the MVP — do not add tables without approval)

### families
The paying diaspora account.
- id (uuid, pk)
- auth_user_id (uuid, fk to Supabase auth.users)
- display_name (text)
- contact_email (text)
- contact_country (text) — for currency/timezone context, not billing logic yet
- created_at (timestamptz)

### beneficiaries
The elderly parent being cared for. One family can have more than one beneficiary in theory, but the pilot assumes one-to-one.
- id (uuid, pk)
- family_id (uuid, fk to families)
- full_name (text)
- date_of_birth (date, nullable)
- address_note (text) — free text, e.g. neighborhood in Bharatpur, not a precise GPS pin
- baseline_conditions (text) — free text list of known conditions/medications, entered at onboarding
- emergency_contact_local (text) — a local Nepal contact/neighbor, separate from the family abroad
- assigned_visitor_id (uuid, fk to visitors, nullable)
- created_at (timestamptz)

### visitors
The Care Visitor staff profile.
- id (uuid, pk)
- auth_user_id (uuid, fk to Supabase auth.users)
- full_name (text)
- qualification_tier (text) — one of 'HA', 'ANM', 'CMA', 'staff_nurse'
- nhpc_registration_number (text)
- phone (text)
- active (boolean, default true)
- created_at (timestamptz)

### supervisors
The Supervisor staff profile. Supervisors monitor flagged visits and resolve them.
- id (uuid, pk)
- auth_user_id (uuid, fk to Supabase auth.users)
- full_name (text)
- email (text)
- created_at (timestamptz)

### visits
The core record — one row per visit.
- id (uuid, pk)
- beneficiary_id (uuid, fk to beneficiaries)
- visitor_id (uuid, fk to visitors)
- visited_at (timestamptz)
- blood_pressure_systolic (int, nullable)
- blood_pressure_diastolic (int, nullable)
- pulse_bpm (int, nullable)
- temperature_celsius (numeric, nullable)
- medication_taken (boolean, nullable)
- mood_note (text) — visitor's short observation of mood/engagement
- general_note (text)
- photo_url (text, nullable) — Supabase Storage path
- is_flagged (boolean, default false) — see threshold rules below
- flag_reason (text, nullable)
- is_resolved (boolean, default false)
- resolved_at (timestamptz, nullable)
- resolved_by (uuid, fk to supervisors, nullable)
- created_at (timestamptz)

### subscriptions
Manual/lightweight for the pilot — no payment automation yet.
- id (uuid, pk)
- family_id (uuid, fk to families)
- tier (text) — one of 'check_in', 'care_plus', 'full_peace_of_mind'
- status (text) — one of 'active', 'paused', 'cancelled'
- started_at (date)
- notes (text) — e.g. manual payment reference, until billing is automated

## Red-flag threshold rules (do not invent your own — ask a clinician before changing these)
Placeholder thresholds for MVP — these MUST be reviewed and adjusted by
a qualified clinician (see project notes on using an RN advisor) before
any real family relies on them:
- Systolic BP > 160 or < 90 → flag
- Diastolic BP > 100 or < 60 → flag
- Pulse > 100 or < 50 bpm → flag
- Temperature > 38.0°C or < 35.5°C → flag
- `medication_taken = false` → flag
- Visitor manually checks "needs follow-up" → flag, regardless of vitals

When any condition is met, set `is_flagged = true`, populate
`flag_reason`, and the record should appear at the top of the
supervisor's review view. This is a simple deterministic rule, not a
model — do not replace it with an AI-generated risk score in the MVP.

## Visit-logging form requirements
- Must work on a low-end Android phone browser, usable one-handed
- Fields in order: visited_at (default now), vitals (BP/pulse/temp),
  medication_taken toggle, mood_note (short text), general_note
  (longer text), one photo upload, "needs follow-up" checkbox
- Submitting the form should feel fast — optimistic UI update, then sync
- No field should require typing more than necessary; use number inputs
  with steppers for vitals, not free-text number fields

## Family dashboard requirements
- Default view: reverse-chronological visit timeline, each entry shows
  date, vitals at a glance, note excerpt, and photo thumbnail
- Flagged visits are visually distinct (do not just rely on color —
  also add a text label, since color alone isn't accessible)
- No page in the dashboard should ever show another family's beneficiary data — this is an RLS test, not just a UI concern

## Language support (Nepali/English toggle)
Not every Care Visitor or every diaspora family member is equally
comfortable in an all-English interface — this is a real usability
requirement, not a nice-to-have, for the two user-facing surfaces below.

- **Care Visitor app: build this first.** This is the highest-stakes
  surface — a visitor hesitating over an unfamiliar English label
  during a quick field visit directly threatens data quality, which is
  the core product. Default the toggle to Nepali.
- **Family dashboard: build this next, shortly after.** Don't assume
  diaspora = English-fluent — that assumption skews toward
  English-speaking countries (Australia, UK) and away from Gulf-based
  migrant workers, who make up a large share of the diaspora. Default
  by browser locale if available, otherwise English.
- **Admin/supervisor view: skip for now.** Small, already-bilingual user base.

Implementation: use a lightweight language context + flat JSON
translation dictionary per language (`lib/i18n/en.json`, `lib/i18n/ne.json`),
persisted in local storage. Do not pull in a full i18n routing framework
for this MVP — the surface area is small enough that it adds more
complexity than it saves.

**Medical terminology needs clinician review before translation, not a
generic translation pass.** Nepali healthcare speech is heavily
code-mixed — terms like "BP," "pulse," and similar are commonly used
as loanwords even in otherwise Nepali conversation, rather than fully
translated. Confirm with a clinician which terms should stay in
English within the Nepali locale and which should be translated,
before finalizing `ne.json` for any vitals-related field.