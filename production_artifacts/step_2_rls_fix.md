# Step 2.5: Secure RLS Helper Functions

This migration fixes the vulnerabilities introduced by the unauthorized `fix_circular_rls_recursion` migration.

## Target Project
- **Name:** Eldercare Pilot
- **Ref:** `ubdpsrfnblzebmiwwfvv`

## Proposed Changes

I will replace all four `SECURITY DEFINER` functions to:
1. Lock the `search_path` to `public`.
2. Remove the `user_uid` parameter and enforce `auth.uid()` internally.
3. Revoke `EXECUTE` from `PUBLIC` and grant it only to the `authenticated` role.

### Exact SQL to Execute

```sql
-- 1. Fix get_assigned_visitor_ids_for_family
DROP FUNCTION IF EXISTS get_assigned_visitor_ids_for_family(uuid);

CREATE OR REPLACE FUNCTION get_assigned_visitor_ids_for_family()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT b.assigned_visitor_id
  FROM beneficiaries b
  JOIN families f ON b.family_id = f.id
  WHERE f.auth_user_id = auth.uid()
    AND b.assigned_visitor_id IS NOT NULL;
$$;
REVOKE EXECUTE ON FUNCTION get_assigned_visitor_ids_for_family() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_assigned_visitor_ids_for_family() TO authenticated;

-- 2. Fix get_beneficiary_ids_for_visitor
DROP FUNCTION IF EXISTS get_beneficiary_ids_for_visitor(uuid);

CREATE OR REPLACE FUNCTION get_beneficiary_ids_for_visitor()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT b.id
  FROM beneficiaries b
  JOIN visitors v ON b.assigned_visitor_id = v.id
  WHERE v.auth_user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION get_beneficiary_ids_for_visitor() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_beneficiary_ids_for_visitor() TO authenticated;

-- 3. Fix get_family_id_for_user
DROP FUNCTION IF EXISTS get_family_id_for_user(uuid);

CREATE OR REPLACE FUNCTION get_family_id_for_user()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT id FROM families WHERE auth_user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION get_family_id_for_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_family_id_for_user() TO authenticated;

-- 4. Fix get_visitor_id_for_user
DROP FUNCTION IF EXISTS get_visitor_id_for_user(uuid);

CREATE OR REPLACE FUNCTION get_visitor_id_for_user()
RETURNS SETOF uuid
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT id FROM visitors WHERE auth_user_id = auth.uid();
$$;
REVOKE EXECUTE ON FUNCTION get_visitor_id_for_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_visitor_id_for_user() TO authenticated;

-- 5. Update Policies to use the new parameterless functions

-- Visitors table
DROP POLICY IF EXISTS "Families can read assigned visitor" ON visitors;
CREATE POLICY "Families can read assigned visitor" ON visitors FOR SELECT USING (
  id IN (SELECT get_assigned_visitor_ids_for_family())
);

-- Beneficiaries table
DROP POLICY IF EXISTS "Families can read own beneficiaries" ON beneficiaries;
CREATE POLICY "Families can read own beneficiaries" ON beneficiaries FOR SELECT USING (
  family_id IN (SELECT get_family_id_for_user())
);

DROP POLICY IF EXISTS "Families can insert own beneficiaries" ON beneficiaries;
CREATE POLICY "Families can insert own beneficiaries" ON beneficiaries FOR INSERT WITH CHECK (
  family_id IN (SELECT get_family_id_for_user())
);

DROP POLICY IF EXISTS "Families can update own beneficiaries" ON beneficiaries;
CREATE POLICY "Families can update own beneficiaries" ON beneficiaries FOR UPDATE USING (
  family_id IN (SELECT get_family_id_for_user())
);

DROP POLICY IF EXISTS "Visitors can read assigned beneficiaries" ON beneficiaries;
CREATE POLICY "Visitors can read assigned beneficiaries" ON beneficiaries FOR SELECT USING (
  assigned_visitor_id IN (SELECT get_visitor_id_for_user())
);

-- Visits table
DROP POLICY IF EXISTS "Families can read visits for own beneficiaries" ON visits;
CREATE POLICY "Families can read visits for own beneficiaries" ON visits FOR SELECT USING (
  beneficiary_id IN (
    SELECT b.id FROM beneficiaries b
    WHERE b.family_id IN (SELECT get_family_id_for_user())
  )
);

DROP POLICY IF EXISTS "Visitors can insert their own visits" ON visits;
CREATE POLICY "Visitors can insert their own visits" ON visits FOR INSERT WITH CHECK (
  visitor_id IN (SELECT get_visitor_id_for_user())
  AND
  beneficiary_id IN (SELECT get_beneficiary_ids_for_visitor())
);

DROP POLICY IF EXISTS "Visitors can update their own visits" ON visits;
CREATE POLICY "Visitors can update their own visits" ON visits FOR UPDATE USING (
  visitor_id IN (SELECT get_visitor_id_for_user())
  AND
  beneficiary_id IN (SELECT get_beneficiary_ids_for_visitor())
);
```

## User Review Required
> [!CAUTION]
> Please review the exact SQL provided above. I will not execute this without your explicit "yes, run it" confirmation.
