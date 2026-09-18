import { createSupabaseServer } from './supabase-server'
import type { MealStatus, MoodLevel } from './types'

export type ResidentSummary = {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  room_number: string
  photo_url: string | null
  age: number
  todayRecord: {
    id: string
    mood: MoodLevel
    breakfast: MealStatus
    lunch: MealStatus
    dinner: MealStatus
    hydration_ml: number
    hygiene_done: boolean
    physical_activity: boolean
    notes: string | null
  } | null
  recentOccurrences: {
    id: string
    type: string
    severity: 'low' | 'medium' | 'high' | 'critical'
    occurred_at: string
  }[]
}

function calcAge(dob: string): number {
  const birth = new Date(dob)
  const today = new Date()
  let age = today.getFullYear() - birth.getFullYear()
  const m = today.getMonth() - birth.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--
  return age
}

export async function getResidentsDashboard(): Promise<ResidentSummary[]> {
  const supabase = await createSupabaseServer()
  const today = new Date().toISOString().split('T')[0]
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const [{ data: residents }, { data: records }, { data: occurrences }] = await Promise.all([
    supabase
      .from('resident')
      .select('id, first_name, last_name, date_of_birth, room_number, photo_url')
      .order('last_name'),

    supabase
      .from('daily_record')
      .select('id, resident_id, mood, breakfast, lunch, dinner, hydration_ml, hygiene_done, physical_activity, notes')
      .eq('date', today),

    supabase
      .from('occurrence')
      .select('id, resident_id, type, severity, occurred_at')
      .gte('occurred_at', sevenDaysAgo)
      .order('occurred_at', { ascending: false }),
  ])

  if (!residents) return []

  const recordsByResident = Object.fromEntries(
    (records ?? []).map((r) => [r.resident_id, r])
  )

  const occurrencesByResident: Record<string, typeof occurrences> = {}
  for (const occ of occurrences ?? []) {
    if (!occurrencesByResident[occ.resident_id]) {
      occurrencesByResident[occ.resident_id] = []
    }
    occurrencesByResident[occ.resident_id]!.push(occ)
  }

  return residents.map((e) => ({
    ...e,
    age: calcAge(e.date_of_birth),
    todayRecord: recordsByResident[e.id] ?? null,
    recentOccurrences: occurrencesByResident[e.id] ?? [],
  }))
}

export async function getDashboardStats(residents: ResidentSummary[]) {
  const total = residents.length
  const recordedToday = residents.filter((r) => r.todayRecord !== null).length
  const withAlerts = residents.filter((r) =>
    r.recentOccurrences.some((o) => o.severity === 'high' || o.severity === 'critical')
  ).length
  const lowMood = residents.filter(
    (r) => r.todayRecord && r.todayRecord.mood <= 2
  ).length

  return { total, recordedToday, withAlerts, lowMood }
}
