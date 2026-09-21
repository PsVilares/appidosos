'use client'

import { useActionState } from 'react'
import { createResident, type CreateResidentState } from './actions'

const inputClass =
  'w-full border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:border-teal-400 placeholder:text-gray-300 dark:placeholder:text-gray-600'

const labelClass =
  'block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5'

export function NewResidentForm() {
  const [state, formAction, pending] = useActionState<CreateResidentState, FormData>(
    createResident,
    { error: null }
  )

  return (
    <form action={formAction} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="first_name" className={labelClass}>First name</label>
          <input id="first_name" name="first_name" type="text" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="last_name" className={labelClass}>Last name</label>
          <input id="last_name" name="last_name" type="text" required className={inputClass} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="date_of_birth" className={labelClass}>Date of birth</label>
          <input id="date_of_birth" name="date_of_birth" type="date" required className={inputClass} />
        </div>
        <div>
          <label htmlFor="room_number" className={labelClass}>Room number</label>
          <input id="room_number" name="room_number" type="text" required placeholder="e.g. 204B" className={inputClass} />
        </div>
      </div>

      <div>
        <label htmlFor="allergies" className={labelClass}>Allergies (comma-separated)</label>
        <input id="allergies" name="allergies" type="text" placeholder="e.g. penicillin, shellfish" className={inputClass} />
      </div>

      <div>
        <label htmlFor="medication_notes" className={labelClass}>Medication notes</label>
        <textarea id="medication_notes" name="medication_notes" rows={3} className={inputClass} />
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
          {pending ? 'Saving…' : 'Add resident'}
        </button>
        <a href="/dashboard" className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
          Cancel
        </a>
      </div>
    </form>
  )
}
