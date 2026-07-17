-- 1. Add consent fields to beneficiaries
ALTER TABLE beneficiaries 
ADD COLUMN health_history_consent BOOLEAN DEFAULT FALSE,
ADD COLUMN health_history_consent_at TIMESTAMPTZ,
ADD COLUMN health_history_consent_by UUID REFERENCES families(id);

-- 2. Create family_health_history table
CREATE TABLE family_health_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    beneficiary_id UUID REFERENCES beneficiaries(id) ON DELETE CASCADE NOT NULL,
    relation_to_beneficiary TEXT NOT NULL,
    condition_reported TEXT NOT NULL,
    age_of_onset TEXT,
    is_living BOOLEAN,
    reported_by TEXT NOT NULL,
    notes TEXT,
    logged_by_supervisor_id UUID REFERENCES supervisors(id) NOT NULL,
    is_deleted BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMPTZ,
    deleted_by_supervisor_id UUID REFERENCES supervisors(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable RLS
ALTER TABLE family_health_history ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies
-- Supervisors can read all health history (excluding soft-deleted rows, unless we want them to see history of deletions)
CREATE POLICY "Supervisors can view family health history"
    ON family_health_history FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM supervisors s 
            WHERE s.auth_user_id = auth.uid()
        )
        AND is_deleted = false
    );

-- Supervisors can insert health history
CREATE POLICY "Supervisors can insert family health history"
    ON family_health_history FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM supervisors s 
            WHERE s.auth_user_id = auth.uid()
            AND s.id = family_health_history.logged_by_supervisor_id
        )
        AND EXISTS (
            SELECT 1 FROM beneficiaries b
            WHERE b.id = family_health_history.beneficiary_id
            AND b.health_history_consent = true
        )
    );

-- Supervisors can update health history (including soft-deletes)
CREATE POLICY "Supervisors can update family health history"
    ON family_health_history FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM supervisors s 
            WHERE s.auth_user_id = auth.uid()
        )
    );

-- 5. Consent RPC for family dashboard
CREATE OR REPLACE FUNCTION public.grant_health_history_consent(p_beneficiary_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $$
DECLARE
    v_family_id UUID;
BEGIN
    -- Verify caller is a family and get their family ID
    SELECT id INTO v_family_id
    FROM public.families
    WHERE auth_user_id = auth.uid();

    IF v_family_id IS NULL THEN
        RAISE EXCEPTION 'Not authorized. Caller is not a registered family account.';
    END IF;

    -- Update the specific beneficiary
    UPDATE public.beneficiaries
    SET 
        health_history_consent = true,
        health_history_consent_at = now(),
        health_history_consent_by = v_family_id
    WHERE 
        id = p_beneficiary_id 
        AND family_id = v_family_id;
        
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Beneficiary not found or does not belong to your family.';
    END IF;
END;
$$;

-- Restrict execution to authenticated users only
REVOKE EXECUTE ON FUNCTION public.grant_health_history_consent(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.grant_health_history_consent(uuid) TO authenticated;
