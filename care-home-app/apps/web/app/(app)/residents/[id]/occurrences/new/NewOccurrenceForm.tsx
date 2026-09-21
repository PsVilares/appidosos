'use client'

import { useActionState } from 'react'
import { createOccurrence, type CreateOccurrenceState } from './actions'

const inputClass =
  'w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400'

const labelClass =
  'block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5'

export function NewOccurrenceForm({ residentId }: { residentId: string }) {
  const boundAction = createOccurrence.bind(null, residentId)
  const [state, formAction, pending] = useActionState<CreateOccurrenceState, FormData>(
    boundAction,
    { error: null }
  )

  return (
    <form action={formAction} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-5">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="type" className={labelClass}>Type</label>
          <select id="type" name="type" required defaultValue="" className={inputClass}>
            <option value="" disabled>Select type</option>
            <option value="fall">Fall</option>
            <option value="medication_missed">Medication missed</option>
            <option value="behavioral">Behavioral</option>
            <option value="health">Health</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="severity" className={labelClass}>Severity</label>
          <select id="severity" name="severity" required defaultValue="" className={inputClass}>
            <option value="" disabled>Select severity</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>Description</label>
        <textarea id="description" name="description" rows={4} required className={inputClass} />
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
          {pending ? 'Saving…' : 'Log occurrence'}
        </button>
        <a href={`/residents/${residentId}`} className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          Cancel
        </a>
      </div>
    </form>
  )
}
