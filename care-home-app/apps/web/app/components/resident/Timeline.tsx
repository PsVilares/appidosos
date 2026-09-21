import type { TimelineEntry } from '@/lib/resident-data'
import type { MealStatus, MoodLevel } from '@/lib/types'

// ── Shared helpers ─────────────────────────────────────────────────────────

const MOOD_EMOJI: Record<MoodLevel, string> = {
  1: '😞', 2: '😕', 3: '😐', 4: '🙂', 5: '😄',
}
const MOOD_COLOR: Record<MoodLevel, string> = {
  1: 'text-red-500 dark:text-red-400', 2: 'text-orange-500', 3: 'text-yellow-500 dark:text-yellow-400',
  4: 'text-green-500', 5: 'text-emerald-500 dark:text-emerald-400',
}
const MEAL_DOT: Record<MealStatus, string> = {
  full: 'bg-emerald-400', partial: 'bg-amber-400',
  refused: 'bg-red-400', na: 'bg-gray-200 dark:bg-gray-700',
}
const MEAL_LABEL: Record<MealStatus, string> = {
  full: 'Full', partial: 'Partial', refused: 'Refused', na: 'N/A',
}
const OCC_TYPE_LABEL: Record<string, string> = {
  fall: 'Fall', medication_missed: 'Medication missed',
  behavioral: 'Behavioural', health: 'Health concern', other: 'Other',
}
const OCC_SEVERITY_STYLE: Record<string, string> = {
  critical: 'bg-red-100 dark:bg-red-900/40 border-red-400 text-red-900 dark:text-red-300 font-semibold',
  high: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400',
  medium: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-400',
  low: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-400',
}
const OCC_SEVERITY_DOT: Record<string, string> = {
  critical: 'bg-red-600', high: 'bg-red-400', medium: 'bg-amber-400', low: 'bg-blue-400',
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)

  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

function formatTime(isoStr: string) {
  return new Date(isoStr).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

// ── DailyRecordCard ────────────────────────────────────────────────────────

function DailyRecordCard({ entry }: { entry: Extract<TimelineEntry, { kind: 'record' }> }) {
  const r = entry.data
  const caregiverName = r.caregiver
    ? `${r.caregiver.first_name} ${r.caregiver.last_name}`
    : 'Unknown caregiver'

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 hover:border-gray-200 dark:hover:border-gray-600 transition-colors">
      {/* Card header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-teal-50 dark:bg-teal-950/40 flex items-center justify-center flex-shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#0f766e" strokeWidth="2" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">Daily record</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 dark:text-gray-500">by {caregiverName}</span>
          <a
            href={`/residents/${r.resident_id}/daily-record/${r.id}/edit`}
            className="text-xs text-gray-300 dark:text-gray-600 hover:text-teal-600 transition-colors"
            title="Edit record"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </a>
        </div>
      </div>

      {/* Mood + hydration */}
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-1.5">
          <span className="text-xl">{MOOD_EMOJI[r.mood]}</span>
          <span className={`text-sm font-semibold ${MOOD_COLOR[r.mood]}`}>{r.mood}/5</span>
        </div>
        <div className="h-4 w-px bg-gray-100 dark:bg-gray-800" />
        <div className="flex items-center gap-1">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
          </svg>
          <span className="text-sm text-gray-600 dark:text-gray-300">{r.hydration_ml} ml</span>
        </div>
        {r.sleep_hours != null && (
          <>
            <div className="h-4 w-px bg-gray-100 dark:bg-gray-800" />
            <div className="flex items-center gap-1">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
              <span className="text-sm text-gray-600 dark:text-gray-300">{r.sleep_hours}h sleep</span>
            </div>
          </>
        )}
        {r.weight_kg != null && (
          <>
            <div className="h-4 w-px bg-gray-100 dark:bg-gray-800" />
            <span className="text-sm text-gray-600 dark:text-gray-300">{r.weight_kg} kg</span>
          </>
        )}
      </div>

      {/* Meals */}
      <div className="flex gap-2 mb-3">
        {(['breakfast', 'lunch', 'dinner'] as const).map((meal) => (
          <div key={meal} className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-800 rounded-lg px-2.5 py-1.5">
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${MEAL_DOT[r[meal]]}`} />
            <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">{meal}</span>
            <span className="text-xs font-medium text-gray-400 dark:text-gray-500">{MEAL_LABEL[r[meal]]}</span>
          </div>
        ))}
      </div>

      {/* Activity & hygiene badges */}
      <div className="flex gap-1.5 mb-3">
        <span className={`text-xs px-2 py-1 rounded-lg border font-medium ${r.hygiene_done ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-teal-100 dark:border-teal-900' : 'bg-gray-50 dark:bg-gray-800 text-gray-300 dark:text-gray-600 border-gray-100 dark:border-gray-800'}`}>
          {r.hygiene_done ? '✓' : '✗'} Hygiene
        </span>
        <span className={`text-xs px-2 py-1 rounded-lg border font-medium ${r.physical_activity ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-400 border-teal-100 dark:border-teal-900' : 'bg-gray-50 dark:bg-gray-800 text-gray-300 dark:text-gray-600 border-gray-100 dark:border-gray-800'}`}>
          {r.physical_activity ? '✓' : '✗'} Activity
        </span>
      </div>

      {/* Notes */}
      {r.notes && (
        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{r.notes}</p>
        </div>
      )}
    </div>
  )
}

// ── OccurrenceCard ─────────────────────────────────────────────────────────

function OccurrenceCard({ entry }: { entry: Extract<TimelineEntry, { kind: 'occurrence' }> }) {
  const o = entry.data
  const caregiverName = o.caregiver
    ? `${o.caregiver.first_name} ${o.caregiver.last_name}`
    : 'Unknown caregiver'

  return (
    <div className={`rounded-2xl border p-4 ${OCC_SEVERITY_STYLE[o.severity]}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${OCC_SEVERITY_DOT[o.severity]}`} />
          <span className="text-xs font-semibold">
            {OCC_TYPE_LABEL[o.type] ?? o.type}
          </span>
          <span className="text-xs opacity-60 capitalize">{o.severity} severity</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs opacity-60">{formatTime(o.occurred_at)}</span>
          <span className="text-xs opacity-60">· {caregiverName}</span>
        </div>
      </div>
      <p className="text-sm leading-relaxed opacity-90">{o.description}</p>
    </div>
  )
}

// ── Timeline ───────────────────────────────────────────────────────────────

function groupByDate(entries: TimelineEntry[]): Map<string, TimelineEntry[]> {
  const map = new Map<string, TimelineEntry[]>()
  for (const entry of entries) {
    const date = entry.kind === 'occurrence'
      ? entry.data.occurred_at.split('T')[0]!
      : entry.date
    if (!map.has(date)) map.set(date, [])
    map.get(date)!.push(entry)
  }
  return map
}

type Props = { entries: TimelineEntry[]; residentId: string }

export function Timeline({ entries, residentId }: Props) {
  if (entries.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">No activity yet</p>
        <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">Records and occurrences will appear here.</p>
        <a
          href={`/residents/${residentId}/daily-record/new`}
          className="inline-block text-sm font-medium text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 px-4 py-2 rounded-xl hover:bg-teal-100 dark:hover:bg-teal-900/50 transition-colors"
        >
          Log first record
        </a>
      </div>
    )
  }

  const grouped = groupByDate(entries)

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
          Timeline · last 30 days
        </h2>
        <span className="text-xs text-gray-300 dark:text-gray-600">{entries.length} entries</span>
      </div>

      <div className="space-y-6">
        {Array.from(grouped.entries()).map(([date, dayEntries]) => (
          <div key={date}>
            {/* Date separator */}
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">{formatDate(date)}</span>
              <div className="flex-1 h-px bg-gray-100 dark:bg-gray-800" />
              <span className="text-xs text-gray-300 dark:text-gray-600">
                {new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>

            {/* Day's entries */}
            <div className="space-y-2.5">
              {dayEntries.map((entry) =>
                entry.kind === 'record' ? (
                  <DailyRecordCard key={`r-${entry.data.id}`} entry={entry as Extract<TimelineEntry, { kind: 'record' }>} />
                ) : (
                  <OccurrenceCard key={`o-${entry.data.id}`} entry={entry as Extract<TimelineEntry, { kind: 'occurrence' }>} />
                )
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
