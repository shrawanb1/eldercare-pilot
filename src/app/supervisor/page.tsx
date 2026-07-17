import { createClient } from '@/lib/supabase/server'
import FlaggedVisitsList from './flagged-visits-list'

export default async function SupervisorPage() {
  const supabase = await createClient()

  // Fetch flagged visits
  const { data: visits, error } = await supabase
    .from('visits')
    .select(`
      id,
      visited_at,
      blood_pressure_systolic,
      blood_pressure_diastolic,
      pulse_bpm,
      temperature_celsius,
      medication_taken,
      mood_note,
      general_note,
      is_flagged,
      flag_reason,
      beneficiaries ( full_name ),
      visitors ( full_name )
    `)
    .eq('is_flagged', true)
    .eq('is_resolved', false)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching flagged visits:', error)
    return <div>Error loading visits</div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Active Flagged Visits</h2>
        <p className="text-muted-foreground mt-1">Review and resolve visits that triggered clinical thresholds.</p>
      </div>

      <FlaggedVisitsList visits={visits || []} />
    </div>
  )
}
