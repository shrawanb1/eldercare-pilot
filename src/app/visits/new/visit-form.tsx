'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { createVisit, type VisitFormState } from '@/app/actions/visits'
import { useLanguage } from '@/lib/i18n/LanguageContext'

const initialState: VisitFormState = { error: undefined, success: undefined }

function toLocalDatetimeString(date: Date) {
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export default function VisitForm({
  beneficiaries,
  visitorId,
  visitorName,
}: {
  beneficiaries: { id: string; full_name: string }[]
  visitorId: string
  visitorName: string
}) {
  const [state, action, pending] = useActionState(createVisit, initialState)
  const formRef = useRef<HTMLFormElement>(null)
  const { t } = useLanguage()
  const [celsius, setCelsius] = useState('')

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset()
      // Scroll to top to see success message
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [state])

  const defaultDatetime = toLocalDatetimeString(new Date())

  return (
    <>
      <div className="mb-4">
        <p className="text-sm text-muted-foreground">
          {t('visitor.label')} <span className="font-medium text-foreground">{visitorName}</span>
        </p>
      </div>
      <div className="bg-card rounded-lg shadow-sm border border-border p-4">
        {state?.success && (
          <div className="mb-6 p-4 bg-green-50 text-green-800 rounded-md border border-green-200">
            <p className="font-semibold text-center">{t('form.success')}</p>
          </div>
        )}

        {state?.error && (
          <div className="mb-6 p-4 bg-flagged-bg text-destructive rounded-md border border-flagged-border text-center">
            <p className="font-semibold">{state.error}</p>
          </div>
        )}

        <form action={action} ref={formRef} className="space-y-5">
          <input type="hidden" name="visitor_id" value={visitorId} />

          {/* Beneficiary Selection */}
          <div>
            <label htmlFor="beneficiary_id" className="block text-sm font-medium text-foreground mb-1">
              {t('form.beneficiaryLabel')}
            </label>
            <select
              id="beneficiary_id"
              name="beneficiary_id"
              required
              className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              defaultValue={beneficiaries.length === 1 ? beneficiaries[0].id : ''}
            >
              {beneficiaries.length !== 1 && <option value="" disabled>{t('form.selectBeneficiary')}</option>}
              {beneficiaries.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.full_name}
                </option>
              ))}
            </select>
            {state?.fieldErrors?.beneficiary_id && (
              <p className="mt-1 text-sm text-destructive">{state.fieldErrors.beneficiary_id[0]}</p>
            )}
          </div>

          {/* Date and Time */}
          <div>
            <label htmlFor="visited_at" className="block text-sm font-medium text-foreground mb-1">
              {t('form.dateLabel')}
            </label>
            <input
              type="datetime-local"
              id="visited_at"
              name="visited_at"
              required
              defaultValue={defaultDatetime}
              className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            {state?.fieldErrors?.visited_at && (
              <p className="mt-1 text-sm text-destructive">{state.fieldErrors.visited_at[0]}</p>
            )}
          </div>

          {/* Vitals Section */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t('form.vitalsHeading')}</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="blood_pressure_systolic" className="block text-sm font-medium text-foreground mb-1">
                  {t('form.sysBpLabel')}
                </label>
                <input
                  type="number"
                  id="blood_pressure_systolic"
                  name="blood_pressure_systolic"
                  placeholder="120"
                  min="0"
                  max="300"
                  required
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {state?.fieldErrors?.blood_pressure_systolic && (
                  <p className="mt-1 text-sm text-destructive">{state.fieldErrors.blood_pressure_systolic[0]}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="blood_pressure_diastolic" className="block text-sm font-medium text-foreground mb-1">
                  {t('form.diaBpLabel')}
                </label>
                <input
                  type="number"
                  id="blood_pressure_diastolic"
                  name="blood_pressure_diastolic"
                  placeholder="80"
                  min="0"
                  max="200"
                  required
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {state?.fieldErrors?.blood_pressure_diastolic && (
                  <p className="mt-1 text-sm text-destructive">{state.fieldErrors.blood_pressure_diastolic[0]}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label htmlFor="pulse_bpm" className="block text-sm font-medium text-foreground mb-1">
                  {t('form.pulseLabel')}
                </label>
                <input
                  type="number"
                  id="pulse_bpm"
                  name="pulse_bpm"
                  placeholder="75"
                  min="0"
                  max="300"
                  required
                  inputMode="numeric"
                  pattern="[0-9]*"
                  className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {state?.fieldErrors?.pulse_bpm && (
                  <p className="mt-1 text-sm text-destructive">{state.fieldErrors.pulse_bpm[0]}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="temperature_fahrenheit" className="block text-sm font-medium text-foreground mb-1">
                  {t('form.tempLabel')}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  id="temperature_fahrenheit"
                  placeholder="98.6"
                  required
                  onChange={(e) => {
                    const f = parseFloat(e.target.value)
                    if (!isNaN(f)) {
                      setCelsius(((f - 32) * 5 / 9).toFixed(1))
                    } else {
                      setCelsius('')
                    }
                  }}
                  className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <input type="hidden" name="temperature_celsius" value={celsius} />
                {state?.fieldErrors?.temperature_celsius && (
                  <p className="mt-1 text-sm text-destructive">{state.fieldErrors.temperature_celsius[0]}</p>
                )}
              </div>
            </div>
          </div>

          {/* Observation Section */}
          <div className="pt-4 border-t border-border">
            <h3 className="text-lg font-semibold text-foreground mb-4">{t('form.observationHeading')}</h3>
            
            <div className="mb-5">
              <span className="block text-sm font-medium text-foreground mb-2">{t('form.medsLabel')}</span>
              <div className="flex gap-4">
                <label className="flex-1">
                  <input
                    type="radio"
                    name="medication_taken"
                    value="true"
                    defaultChecked
                    className="peer sr-only"
                  />
                  <div className="px-4 py-3 text-center border border-border rounded-md cursor-pointer peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:border-primary transition-colors">
                    {t('form.yes')}
                  </div>
                </label>
                <label className="flex-1">
                  <input
                    type="radio"
                    name="medication_taken"
                    value="false"
                    className="peer sr-only"
                  />
                  <div className="px-4 py-3 text-center border border-border rounded-md cursor-pointer peer-checked:bg-primary peer-checked:text-primary-foreground peer-checked:border-primary transition-colors">
                    {t('form.no')}
                  </div>
                </label>
              </div>
              {state?.fieldErrors?.medication_taken && (
                <p className="mt-1 text-sm text-destructive">{state.fieldErrors.medication_taken[0]}</p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="mood_note" className="block text-sm font-medium text-foreground mb-1">
                {t('form.moodLabel')}
              </label>
              <input
                type="text"
                id="mood_note"
                name="mood_note"
                maxLength={200}
                placeholder={t('form.moodPlaceholder')}
                required
                className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {state?.fieldErrors?.mood_note && (
                <p className="mt-1 text-sm text-destructive">{state.fieldErrors.mood_note[0]}</p>
              )}
            </div>

            <div className="mb-4">
              <label htmlFor="general_note" className="block text-sm font-medium text-foreground mb-1">
                {t('form.generalNoteLabel')}
              </label>
              <textarea
                id="general_note"
                name="general_note"
                rows={4}
                placeholder={t('form.generalNotePlaceholder')}
                required
                className="w-full rounded-md border border-border px-3 py-3 text-base text-foreground bg-background focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-y"
              ></textarea>
              {state?.fieldErrors?.general_note && (
                <p className="mt-1 text-sm text-destructive">{state.fieldErrors.general_note[0]}</p>
              )}
            </div>

            <div className="mb-4 mt-6">
              <label className="flex items-start gap-3 bg-flagged-bg p-4 rounded-md border border-flagged-border">
                <input
                  type="checkbox"
                  name="needs_follow_up"
                  className="mt-1 h-5 w-5 text-primary focus:ring-primary border-border rounded"
                />
                <span className="text-sm font-medium text-destructive">
                  {t('form.flagLabel')}
                  <span className="block font-normal mt-1 opacity-90">
                    {t('form.flagDescription')}
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div className="pt-6 border-t border-border mt-6">
            <button
              type="submit"
              disabled={pending}
              className="w-full flex justify-center py-4 px-4 border border-transparent rounded-md shadow-sm text-lg font-bold text-primary-foreground bg-primary hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {pending ? t('form.submitting') : t('form.submit')}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}
