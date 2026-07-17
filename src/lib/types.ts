export type Family = {
  id: string
  auth_user_id: string
  display_name: string
  contact_email: string
  contact_country: string
  created_at: string
}

export type Beneficiary = {
  id: string
  family_id: string
  full_name: string
  date_of_birth: string | null
  address_note: string
  baseline_conditions: string
  emergency_contact_local: string
  assigned_visitor_id: string | null
  created_at: string
}

export type Visitor = {
  id: string
  auth_user_id: string
  full_name: string
  qualification_tier: string
  nhpc_registration_number: string
  phone: string
  active: boolean
  created_at: string
}

export type Visit = {
  id: string
  beneficiary_id: string
  visitor_id: string
  visited_at: string
  blood_pressure_systolic: number | null
  blood_pressure_diastolic: number | null
  pulse_bpm: number | null
  temperature_celsius: number | null
  medication_taken: boolean | null
  mood_note: string
  general_note: string
  photo_url: string | null
  is_flagged: boolean
  flag_reason: string | null
  created_at: string
}

export type BeneficiaryWithVisitor = Beneficiary & {
  visitors: Pick<Visitor, 'full_name' | 'qualification_tier'> | null
}
