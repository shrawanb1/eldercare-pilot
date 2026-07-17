'use client'

import { useState } from 'react'
import { resolveFlag } from '@/app/actions/supervisor'

export default function FlaggedVisitsList({ visits }: { visits: any[] }) {
  const [resolving, setResolving] = useState<string | null>(null)

  const handleResolve = async (id: string) => {
    setResolving(id)
    const result = await resolveFlag(id)
    if (result?.error) {
      alert(result.error)
      setResolving(null)
    }
  }

  if (visits.length === 0) {
    return (
      <div className="bg-card rounded-lg shadow-sm border border-border p-8 text-center">
        <p className="text-muted-foreground">No active flagged visits to review.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {visits.map((visit) => (
        <div key={visit.id} className="bg-card rounded-lg shadow-sm border border-flagged-border overflow-hidden">
          <div className="bg-flagged-bg px-4 py-3 border-b border-flagged-border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-destructive font-bold">⚠ Flagged</span>
                <span className="text-sm font-medium text-foreground">
                  {visit.beneficiaries?.full_name}
                </span>
              </div>
              <p className="text-sm text-destructive mt-1 font-medium">{visit.flag_reason}</p>
            </div>
            <button
              onClick={() => handleResolve(visit.id)}
              disabled={resolving === visit.id}
              className="w-full sm:w-auto px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:bg-opacity-90 disabled:opacity-50"
            >
              {resolving === visit.id ? 'Resolving...' : 'Resolve'}
            </button>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground mb-2">
                <strong>Visitor:</strong> {visit.visitors?.full_name} <br />
                <strong>Date:</strong> {new Date(visit.visited_at).toLocaleString()}
              </p>
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 sm:gap-4 text-sm mt-3">
                <div><strong>BP:</strong> {visit.blood_pressure_systolic}/{visit.blood_pressure_diastolic}</div>
                <div><strong>Pulse:</strong> {visit.pulse_bpm}</div>
                <div><strong>Temp:</strong> {visit.temperature_celsius !== null ? `${(visit.temperature_celsius * 9/5 + 32).toFixed(1)}°F` : 'Not recorded'}</div>
                <div><strong>Meds:</strong> {visit.medication_taken ? 'Yes' : 'No'}</div>
              </div>
            </div>
            <div className="text-sm">
              <p><strong>Mood:</strong> {visit.mood_note}</p>
              <p className="mt-1"><strong>Notes:</strong> {visit.general_note}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
