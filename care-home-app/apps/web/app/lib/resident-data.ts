import { createSupabaseServer } from './supabase-server'
import type { DailyRecord, Occurrence, MoodLevel } from './types'

export type ResidentProfile = {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  room_number: string
  photo_url: string | null
  age: number
}

export type TimelineRecord = {
  kind: 'record'
  date: string
  data: DailyRecord & {
    caregiver: { first_name: string; last_name: string } | null
  }
}

export type TimelineOccurrence = {
  kind: 'occurrence'
  date: string
  data: Occurrence & {
    caregiver: { first_name: string; last_name: string } | null
  }
}

export type TimelineEntry = TimelineRecord | TimelineOccurrence

export type ResidentStats = {
  avgMood: number
  totalRecords: number
  moodTrend: { date: string; mood: MoodLevel }[]
  hydrationAvg: number
  hygieneRate: number
  activityRate: number
  occurrenceCount: number
  highSeverityCount: number
}

function calcAge(dob: string): number {
  const birth = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export async function getResidentTimeline(residentId: string): Promise<{
  resident: ResidentProfile | null
  timeline: TimelineEntry[]
  stats: ResidentStats
}> {
  const supabase = await createSupabaseServer()

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

  const [
    { data: residentRow },
    { data: records },
    { data: occurrences },
  ] = await Promise.all([
    supabase
      .from('resident')
      .select('id, first_name, last_name, date_of_birth, room_number, photo_url')
      .eq('id', residentId)
      .single(),

    supabase
      .from('daily_record')
      .select(`
        *,
        caregiver:caregiver_id (first_name, last_name)
      `)
      .eq('resident_id', residentId)
      .gte('date', thirtyDaysAgo.split('T')[0])
      .order('date', { ascending: false }),

    supabase
      .from('occurrence')
      .select(`
        *,
        caregiver:caregiver_id (first_name, last_name)
      `)
      .eq('resident_id', residentId)
      .gte('occurred_at', thirtyDaysAgo)
      .order('occurred_at', { ascending: false }),
  ])

  if (!residentRow) return { resident: null, timeline: [], stats: emptyStats() }

  const resident: ResidentProfile = { ...residentRow, age: calcAge(residentRow.date_of_birth) }

  // Merge and sort timeline entries by date descending
  const recordEntries: TimelineRecord[] = (records ?? []).map((r) => ({
    kind: 'record',
    date: r.date,
    data: r,
  }))

  const occurrenceEntries: TimelineOccurrence[] = (occurrences ?? []).map((o) => ({
    kind: 'occurrence',
    date: o.occurred_at.split('T')[0],
    data: o,
  }))

  const timeline: TimelineEntry[] = [...recordEntries, ...occurrenceEntries].sort(
    (a, b) => {
      const dateA = a.kind === 'occurrence' ? a.data.occurred_at : a.date
      const dateB = b.kind === 'occurrence' ? b.data.occurred_at : b.date
      return dateB.localeCompare(dateA)
    }
  )

  // Compute stats from last 30 days of records
  const r = records ?? []
  const stats: ResidentStats = {
    totalRecords: r.length,
    avgMood: r.length
      ? Math.round((r.reduce((s, x) => s + x.mood, 0) / r.length) * 10) / 10
      : 0,
    moodTrend: r
      .slice(0, 14)
      .reverse()
      .map((x) => ({ date: x.date, mood: x.mood as MoodLevel })),
    hydrationAvg: r.length
      ? Math.round(r.reduce((s, x) => s + x.hydration_ml, 0) / r.length)
      : 0,
    hygieneRate: r.length
      ? Math.round((r.filter((x) => x.hygiene_done).length / r.length) * 100)
      : 0,
    activityRate: r.length
      ? Math.round((r.filter((x) => x.physical_activity).length / r.length) * 100)
      : 0,
    occurrenceCount: occurrences?.length ?? 0,
    highSeverityCount: occurrences?.filter((o) => o.severity === 'high' || o.severity === 'critical').length ?? 0,
  }

  return { resident, timeline, stats }
}

function emptyStats(): ResidentStats {
  return {
    avgMood: 0, totalRecords: 0, moodTrend: [],
    hydrationAvg: 0, hygieneRate: 0, activityRate: 0,
    occurrenceCount: 0, highSeverityCount: 0,
  }
}
