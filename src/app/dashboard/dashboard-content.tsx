'use client'

import type { Family, Visit, BeneficiaryWithVisitor } from '@/lib/types'

function getAge(dateOfBirth: string | null) {
  if (!dateOfBirth) return 'Unknown'
  const today = new Date()
  const birthDate = new Date(dateOfBirth)
  let age = today.getFullYear() - birthDate.getFullYear()
  const m = today.getMonth() - birthDate.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--
  }
  return age
}

export default function DashboardContent({
  family,
  beneficiary,
  visits,
}: {
  family: Family
  beneficiary: BeneficiaryWithVisitor
  visits: Visit[]
}) {
  return (
    <div className="space-y-6">
      <div className="bg-card shadow-sm rounded-lg border border-border overflow-hidden p-6">
        <h2 className="text-2xl font-bold text-foreground mb-4">
          {beneficiary.full_name}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground mb-1">Age</p>
            <p className="font-medium">{getAge(beneficiary.date_of_birth)}</p>
          </div>
          <div>
            <p className="text-muted-foreground mb-1">Assigned Visitor</p>
            <p className="font-medium">
              {beneficiary.visitors ? (
                <>
                  {beneficiary.visitors.full_name} (
                  {beneficiary.visitors.qualification_tier})
                </>
              ) : (
                'Unassigned'
              )}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground mb-1">Baseline Conditions</p>
            <p className="font-medium">{beneficiary.baseline_conditions}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-foreground">Visit History</h3>
        {visits.length === 0 ? (
          <div className="bg-card rounded-md border border-border p-8 text-center text-muted-foreground">
            No visits have been logged yet.
          </div>
        ) : (
          <div className="space-y-4">
            {visits.map((visit) => (
              <div
                key={visit.id}
                className={`bg-card rounded-lg border shadow-sm p-4 sm:p-5 relative overflow-hidden ${
                  visit.is_flagged ? 'border-l-4 border-l-flagged-border bg-flagged-bg/30' : 'border-border'
                }`}
              >
                {visit.is_flagged && (
                  <div className="mb-3 text-destructive font-semibold flex items-center gap-2">
                    <span>⚠️</span> Flagged Visit
                  </div>
                )}
                
                <div className="flex justify-between items-start mb-4">
                  <div className="text-sm text-muted-foreground font-medium">
                    {new Date(visit.visited_at).toLocaleString(undefined, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4 text-sm">
                  <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1 break-words">Blood Pressure</span>
                    <span className="font-medium">
                      {visit.blood_pressure_systolic}/{visit.blood_pressure_diastolic}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1 break-words">Pulse</span>
                    <span className="font-medium">{visit.pulse_bpm} bpm</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1 break-words">Temp</span>
                    <span className="font-medium">
                      {visit.temperature_celsius !== null 
                        ? `${(visit.temperature_celsius * 9/5 + 32).toFixed(1)}°F` 
                        : 'Not recorded'}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs uppercase tracking-wider mb-1 break-words">Medication</span>
                    <span className="font-medium">
                      {visit.medication_taken ? 'Taken' : 'Not Taken'}
                    </span>
                  </div>
                </div>

                {visit.is_flagged && visit.flag_reason && (
                  <div className="mb-4 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                    <span className="font-semibold block mb-1">Flag Reason:</span>
                    {visit.flag_reason}
                  </div>
                )}

                <div className="space-y-3 text-sm border-t border-border pt-4">
                  <div>
                    <span className="font-semibold text-foreground">Mood: </span>
                    <span className="text-muted-foreground">{visit.mood_note}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-foreground">General Note: </span>
                    <span className="text-muted-foreground">{visit.general_note}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
