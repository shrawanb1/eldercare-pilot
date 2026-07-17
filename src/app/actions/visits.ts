'use server'

import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

export type VisitFormState =
  | {
      success?: boolean
      error?: string
      fieldErrors?: { [key: string]: string[] }
    }
  | undefined

const VisitSchema = z.object({
  beneficiary_id: z.string().uuid(),
  visitor_id: z.string().uuid(),
  visited_at: z.string(),
  blood_pressure_systolic: z.preprocess((a) => parseInt(z.string().parse(a), 10), z.number().min(0).max(300)),
  blood_pressure_diastolic: z.preprocess((a) => parseInt(z.string().parse(a), 10), z.number().min(0).max(200)),
  pulse_bpm: z.preprocess((a) => parseInt(z.string().parse(a), 10), z.number().min(0).max(300)),
  temperature_celsius: z.preprocess((a) => parseFloat(z.string().parse(a)), z.number().min(30).max(45)),
  medication_taken: z.enum(['true', 'false']).transform((v) => v === 'true'),
  mood_note: z.string().max(200),
  general_note: z.string(),
  needs_follow_up: z.enum(['on', 'off']).optional().transform((v) => v === 'on'),
})

const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function createVisit(
  prevState: VisitFormState,
  formData: FormData
): Promise<VisitFormState> {
  const supabase = await createClient()

  // 1. Verify Authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Unauthorized' }
  }

  // 2. Validate input fields
  const rawData = Object.fromEntries(formData.entries())
  console.log('rawData received:', rawData)
  const validatedFields = VisitSchema.safeParse(rawData)

  if (!validatedFields.success) {
    console.log('Validation Error:', validatedFields.error.flatten())
    return {
      fieldErrors: validatedFields.error.flatten().fieldErrors,
      error: 'Please correct the errors in the form.',
    }
  }

  const data = validatedFields.data

  // 2b. Validate optional photo
  const photo = formData.get('photo')
  const hasPhoto = photo instanceof File && photo.size > 0

  if (hasPhoto) {
    const file = photo as File
    if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      return { error: 'Photo must be a JPEG, PNG, or WEBP image.' }
    }
    if (file.size > MAX_PHOTO_BYTES) {
      return { error: 'Photo must be smaller than 5MB.' }
    }
  }

  // 3. Application-layer authorization backstop (RLS will also reject if invalid)
  const { data: visitor } = await supabase
    .from('visitors')
    .select('id')
    .eq('auth_user_id', user.id)
    .single()

  if (!visitor || visitor.id !== data.visitor_id) {
    return { error: 'Forbidden: Invalid visitor identity.' }
  }

  const { data: beneficiary } = await supabase
    .from('beneficiaries')
    .select('id')
    .eq('id', data.beneficiary_id)
    .eq('assigned_visitor_id', visitor.id)
    .single()

  if (!beneficiary) {
    return { error: 'Forbidden: Not assigned to this beneficiary.' }
  }

  // 4. Threshold Logic for Flagging
  let is_flagged = false
  const flagReasons: string[] = []

  if (data.blood_pressure_systolic > 160 || data.blood_pressure_systolic < 90) {
    is_flagged = true
    flagReasons.push(`Systolic BP (${data.blood_pressure_systolic}) out of normal range.`)
  }
  if (data.blood_pressure_diastolic > 100 || data.blood_pressure_diastolic < 60) {
    is_flagged = true
    flagReasons.push(`Diastolic BP (${data.blood_pressure_diastolic}) out of normal range.`)
  }
  if (data.pulse_bpm > 100 || data.pulse_bpm < 50) {
    is_flagged = true
    flagReasons.push(`Pulse (${data.pulse_bpm} bpm) out of normal range.`)
  }
  if (data.temperature_celsius > 38.0 || data.temperature_celsius < 35.5) {
    is_flagged = true
    flagReasons.push(`Temperature (${(data.temperature_celsius * 9/5 + 32).toFixed(1)}°F) out of normal range.`)
  }
  if (!data.medication_taken) {
    is_flagged = true
    flagReasons.push('Medication not taken.')
  }
  if (data.needs_follow_up) {
    is_flagged = true
    flagReasons.push('Visitor requested follow-up.')
  }

  const flag_reason = is_flagged ? flagReasons.join(' ') : null

  // 5. Upload photo, if provided
  let photo_url: string | null = null
  if (hasPhoto) {
    const file = photo as File
    const ext = file.name.split('.').pop() || 'jpg'
    const path = `${data.beneficiary_id}/${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('visit-photos')
      .upload(path, file, { contentType: file.type })

    if (uploadError) {
      return { error: 'Failed to upload photo. Please try again.' }
    }
    photo_url = path
  }

  // 6. Insert into Database
  const { error } = await supabase.from('visits').insert({
    beneficiary_id: data.beneficiary_id,
    visitor_id: data.visitor_id,
    visited_at: new Date(data.visited_at).toISOString(),
    blood_pressure_systolic: data.blood_pressure_systolic,
    blood_pressure_diastolic: data.blood_pressure_diastolic,
    pulse_bpm: data.pulse_bpm,
    temperature_celsius: data.temperature_celsius,
    medication_taken: data.medication_taken,
    mood_note: data.mood_note,
    general_note: data.general_note,
    photo_url,
    is_flagged,
    flag_reason,
  })

  if (error) {
    return { error: 'Failed to create visit record. Please try again.' }
  }

  return { success: true }
}
