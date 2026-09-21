'use client'

import { useActionState } from 'react'
import { createDailyRecord, type CreateDailyRecordState } from './actions'

const inputClass =
  'w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400'

const labelClass =
  'block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5'

const MEAL_OPTIONS: { value: string; label: string }[] = [
  { value: 'full', label: 'Full' },
  { value: 'partial', label: 'Partial' },
  { value: 'refused', label: 'Refused' },
  { value: 'na', label: 'N/A' },
]

export function NewDailyRecordForm({ residentId }: { residentId: string }) {
  const boundAction = createDailyRecord.bind(null, residentId)
  const [state, formAction, pending] = useActionState<CreateDailyRecordState, FormData>(
    boundAction,
    { error: null }
  )

  return (
    <form action={formAction} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-5">
      <div>
        <label htmlFor="mood" className={labelClass}>Mood (1–5)</label>
        <select id="mood" name="mood" required defaultValue="" className={inputClass}>
          <option value="" disabled>Select mood</option>
          <option value="1">1 — Very low</option>
          <option value="2">2 — Low</option>
          <option value="3">3 — Neutral</option>
          <option value="4">4 — Good</option>
          <option value="5">5 — Great</option>
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => (
          <div key={meal}>
            <label htmlFor={meal} className={labelClass}>{meal[0]!.toUpperCase() + meal.slice(1)}</label>
            <select id={meal} name={meal} defaultValue="na" className={inputClass}>
              {MEAL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="hydration_ml" className={labelClass}>Hydration (ml)</label>
          <input id="hydration_ml" name="hydration_ml" type="number" min="0" step="50" defaultValue="0" className={inputClass} />
        </div>
        <div>
          <label htmlFor="sleep_hours" className={labelClass}>Sleep (hours)</label>
          <input id="sleep_hours" name="sleep_hours" type="number" min="0" max="24" step="0.5" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="weight_kg" className={labelClass}>Weight (kg)</label>
        <input id="weight_kg" name="weight_kg" type="number" min="0" step="0.1" className={inputClass} />
      </div>

      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" name="hygiene_done" className="rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-400" />
          Hygiene done
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" name="physical_activity" className="rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-400" />
          Physical activity
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
          <input type="checkbox" name="medication_given" className="rounded border-gray-300 dark:border-gray-600 text-teal-600 focus:ring-teal-400" />
          Medication given
        </label>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>Notes</label>
        <textarea id="notes" name="notes" rows={3} className={inputClass} />
      </div>

      {state.error && (
        <p className="text-sm text-red-600 dark:text-red-400">{state.error}</p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <button
          type="submit"
          disabled={pending}
          className="px-4 py-2.5 bg-teal-700 text-white text-sm font-semibold rounded-xl hover:bg-teal-800 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending ? 'Saving…' : 'Log record'}
        </button>
        <a href={`/residents/${residentId}`} className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          Cancel
        </a>
      </div>
    </form>
  )
}
