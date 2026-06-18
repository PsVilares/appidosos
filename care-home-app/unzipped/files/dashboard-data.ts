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
    severity: 'low' | 'medium' | 'high'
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

  const [{ data: elderly }, { data: records }, { data: occurrences }] = await Promise.all([
    supabase
      .from('elderly')
      .select('id, first_name, last_name, date_of_birth, room_number, photo_url')
      .order('last_name'),

    supabase
      .from('daily_record')
      .select('id, elderly_id, mood, breakfast, lunch, dinner, hydration_ml, hygiene_done, physical_activity, notes')
      .eq('date', today),

    supabase
      .from('occurrence')
      .select('id, elderly_id, type, severity, occurred_at')
      .gte('occurred_at', sevenDaysAgo)
      .order('occurred_at', { ascending: false }),
  ])

  if (!elderly) return []

  const recordsByElderly = Object.fromEntries(
    (records ?? []).map((r) => [r.elderly_id, r])
  )

  const occurrencesByElderly: Record<string, typeof occurrences> = {}
  for (const occ of occurrences ?? []) {
    if (!occurrencesByElderly[occ.elderly_id]) {
      occurrencesByElderly[occ.elderly_id] = []
    }
    occurrencesByElderly[occ.elderly_id]!.push(occ)
  }

  return elderly.map((e) => ({
    ...e,
    age: calcAge(e.date_of_birth),
    todayRecord: recordsByElderly[e.id] ?? null,
    recentOccurrences: occurrencesByElderly[e.id] ?? [],
  }))
}

export async function getDashboardStats(residents: ResidentSummary[]) {
  const total = residents.length
  const recordedToday = residents.filter((r) => r.todayRecord !== null).length
  const withAlerts = residents.filter((r) =>
    r.recentOccurrences.some((o) => o.severity === 'high')
  ).length
  const lowMood = residents.filter(
    (r) => r.todayRecord && r.todayRecord.mood <= 2
  ).length

  return { total, recordedToday, withAlerts, lowMood }
}
