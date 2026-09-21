'use client'

import type { ResidentSummary } from '@/lib/dashboard-data'
import type { MealStatus, MoodLevel } from '@/lib/types'

// ── helpers ──────────────────────────────────────────────────────────────────

const MOOD_EMOJI: Record<MoodLevel, string> = {
  1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄',
}

const MOOD_COLOR: Record<MoodLevel, string> = {
  1: 'text-red-500',
  2: 'text-orange-500',
  3: 'text-yellow-500',
  4: 'text-green-500',
  5: 'text-emerald-500',
}

const MEAL_DOT: Record<MealStatus, string> = {
  full: 'bg-emerald-400',
  partial: 'bg-amber-400',
  refused: 'bg-red-400',
  na: 'bg-gray-200',
}

const MEAL_LABEL: Record<MealStatus, string> = {
  full: 'Full',
  partial: 'Partial',
  refused: 'Refused',
  na: 'N/A',
}

const SEVERITY_STYLE: Record<string, string> = {
  critical: 'bg-red-200 text-red-900 border-red-400 font-semibold',
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-blue-100 text-blue-700 border-blue-200',
}

const OCC_LABEL: Record<string, string> = {
  fall: 'Fall',
  medication_missed: 'Medication',
  behavioral: 'Behavioural',
  health: 'Health',
  other: 'Other',
}

function initials(first: string, last: string) {
  return `${first[0]}${last[0]}`.toUpperCase()
}

// ── ResidentCard ─────────────────────────────────────────────────────────────

function ResidentCard({ resident }: { resident: ResidentSummary }) {
  const { todayRecord: rec, recentOccurrences: occs } = resident
  const highOccs = occs.filter((o) => o.severity === 'high' || o.severity === 'critical')
  const hasRecord = rec !== null

  return (
    <a
      href={`/residents/${resident.id}`}
      className="block bg-white rounded-2xl border border-gray-100 hover:border-teal-200 hover:shadow-sm transition-all group"
    >
      {/* Card top */}
      <div className="p-4 pb-3">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center text-sm font-semibold flex-shrink-0 group-hover:bg-teal-100 transition-colors">
              {initials(resident.first_name, resident.last_name)}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900 leading-tight">
                {resident.first_name} {resident.last_name}
              </p>
              <p className="text-xs text-gray-400">
                Room {resident.room_number} · {resident.age} yrs
              </p>
            </div>
          </div>

          {/* Status badge */}
          <span className={`flex-shrink-0 text-xs font-medium px-2 py-1 rounded-lg border ${
            hasRecord
              ? 'bg-teal-50 text-teal-700 border-teal-100'
              : 'bg-gray-50 text-gray-400 border-gray-100'
          }`}>
            {hasRecord ? 'Recorded' : 'Pending'}
          </span>
        </div>

        {/* Today's record data */}
        {hasRecord ? (
          <>
            {/* Mood + hydration row */}
            <div className="flex items-center gap-3 mb-3">
              <div className="flex items-center gap-1">
                <span className="text-base">{MOOD_EMOJI[rec.mood]}</span>
                <span className={`text-xs font-medium ${MOOD_COLOR[rec.mood]}`}>
                  {rec.mood}/5
                </span>
              </div>
              <div className="h-3 w-px bg-gray-200" />
              <div className="flex items-center gap-1">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>
                <span className="text-xs text-gray-500">{rec.hydration_ml} ml</span>
              </div>
              <div className="h-3 w-px bg-gray-200" />
              <div className="flex items-center gap-1.5">
                {rec.hygiene_done && (
                  <span title="Hygiene done" className="text-xs text-teal-600">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                  </span>
                )}
                {rec.physical_activity && (
                  <span title="Physical activity" className="text-xs text-teal-600">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v6l-3 3m3-3 3 3M9 10h6"/></svg>
                  </span>
                )}
              </div>
            </div>

            {/* Meals row */}
            <div className="flex gap-1.5">
              {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => (
                <div
                  key={meal}
                  className="flex items-center gap-1 bg-gray-50 rounded-lg px-2 py-1"
                  title={`${meal.charAt(0).toUpperCase() + meal.slice(1)}: ${MEAL_LABEL[rec[meal]]}`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${MEAL_DOT[rec[meal]]}`} />
                  <span className="text-xs text-gray-500 capitalize">{meal.slice(0, 1).toUpperCase() + meal.slice(1, 3)}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2 py-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <span className="text-xs text-gray-300">No record logged yet today</span>
          </div>
        )}
      </div>

      {/* Occurrences footer */}
      {occs.length > 0 && (
        <div className="border-t border-gray-50 px-4 py-2.5 flex items-center gap-1.5 flex-wrap">
          {highOccs.length > 0 && (
            <span className="text-xs font-medium bg-red-50 text-red-600 border border-red-100 px-2 py-0.5 rounded-lg">
              {highOccs.length} high alert{highOccs.length > 1 ? 's' : ''}
            </span>
          )}
          {occs.slice(0, 2).map((occ) => (
            <span
              key={occ.id}
              className={`text-xs font-medium px-2 py-0.5 rounded-lg border ${SEVERITY_STYLE[occ.severity]}`}
            >
              {OCC_LABEL[occ.type] ?? occ.type}
            </span>
          ))}
          {occs.length > 2 && (
            <span className="text-xs text-gray-400">+{occs.length - 2} more</span>
          )}
        </div>
      )}

      {/* Quick actions footer */}
      <div className="border-t border-gray-50 px-4 py-2.5 flex items-center justify-between">
        <span className="text-xs text-gray-400 group-hover:text-teal-600 transition-colors">
          View timeline →
        </span>
        {!hasRecord && (
          <a
            href={`/residents/${resident.id}/daily-record/new`}
            onClick={(e) => e.stopPropagation()}
            className="text-xs font-medium text-teal-700 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-2.5 py-1 rounded-lg transition-colors"
          >
            + Add record
          </a>
        )}
      </div>
    </a>
  )
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 text-center">
      <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="1.5" strokeLinecap="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
      </div>
      <p className="text-sm font-medium text-gray-600 mb-1">No residents yet</p>
      <p className="text-xs text-gray-400 mb-4">Add the first resident to get started.</p>
      <a
        href="/residents/new"
        className="text-sm font-medium text-teal-700 hover:text-teal-800 bg-teal-50 px-4 py-2 rounded-xl hover:bg-teal-100 transition-colors"
      >
        Add resident
      </a>
    </div>
  )
}

// ── ResidentGrid ──────────────────────────────────────────────────────────────

export function ResidentGrid({ residents }: { residents: ResidentSummary[] }) {
  const pending = residents.filter((r) => !r.todayRecord)
  const recorded = residents.filter((r) => r.todayRecord)

  if (residents.length === 0) {
    return (
      <div className="grid grid-cols-1">
        <EmptyState />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {pending.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Pending · {pending.length}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pending.map((r) => <ResidentCard key={r.id} resident={r} />)}
          </div>
        </section>
      )}

      {recorded.length > 0 && (
        <section>
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            Recorded today · {recorded.length}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {recorded.map((r) => <ResidentCard key={r.id} resident={r} />)}
          </div>
        </section>
      )}
    </div>
  )
}
