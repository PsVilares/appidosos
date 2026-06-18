export type MoodLevel = 1 | 2 | 3 | 4 | 5

export type MealStatus = 'full' | 'partial' | 'refused' | 'na'

export type OccurrenceSeverity = 'low' | 'medium' | 'high'

export type OccurrenceType =
  | 'fall'
  | 'medication_missed'
  | 'behavioral'
  | 'health'
  | 'other'

export type DailyRecord = {
  id: string
  elderly_id: string
  caregiver_id: string
  date: string
  mood: MoodLevel
  breakfast: MealStatus
  lunch: MealStatus
  dinner: MealStatus
  hydration_ml: number
  hygiene_done: boolean
  physical_activity: boolean
  sleep_hours: number | null
  weight_kg: number | null
  notes: string | null
  created_at: string
}

export type Occurrence = {
  id: string
  elderly_id: string
  caregiver_id: string
  type: OccurrenceType
  severity: OccurrenceSeverity
  description: string
  occurred_at: string
  created_at: string
}
