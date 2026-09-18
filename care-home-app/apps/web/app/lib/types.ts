export type MoodLevel = 1 | 2 | 3 | 4 | 5

export type MealStatus = 'full' | 'partial' | 'refused' | 'na'

export type ResidentStatus = 'active' | 'on_leave' | 'discharged'

export type CaregiverRole = 'nurse' | 'auxiliary' | 'director'

export type Shift = 'morning' | 'afternoon' | 'night'

export type OccurrenceSeverity = 'low' | 'medium' | 'high' | 'critical'

export type OccurrenceType =
  | 'fall'
  | 'medication_missed'
  | 'behavioral'
  | 'health'
  | 'other'

export type AppRole = 'caregiver' | 'director' | 'family'

export type Resident = {
  id: string
  first_name: string
  last_name: string
  date_of_birth: string
  room_number: string
  photo_url: string | null
  admission_date: string
  status: ResidentStatus
  allergies: string[]
  medication_notes: string | null
  created_at: string
}

export type Caregiver = {
  id: string
  first_name: string
  last_name: string
  role: CaregiverRole
  shift: Shift
  user_id: string
  is_active: boolean
  created_at: string
}

export type FamilyMember = {
  id: string
  resident_id: string
  user_id: string
  first_name: string
  last_name: string
  relationship: string
  phone: string | null
  email: string | null
  created_at: string
}

export type CareAssignment = {
  id: string
  resident_id: string
  caregiver_id: string
  assigned_at: string
  notes: string | null
}

export type DailyRecord = {
  id: string
  resident_id: string
  caregiver_id: string
  date: string
  mood: MoodLevel
  breakfast: MealStatus
  lunch: MealStatus
  dinner: MealStatus
  hydration_ml: number
  hygiene_done: boolean
  physical_activity: boolean
  medication_given: boolean
  sleep_hours: number | null
  weight_kg: number | null
  notes: string | null
  created_at: string
}

export type Medication = {
  id: string
  resident_id: string
  name: string
  dosage: string
  frequency: string
  prescribed_by: string | null
  is_active: boolean
  created_at: string
}

export type Occurrence = {
  id: string
  resident_id: string
  caregiver_id: string
  type: OccurrenceType
  severity: OccurrenceSeverity
  description: string
  occurred_at: string
  created_at: string
}

export type Message = {
  id: string
  resident_id: string
  from_user_id: string
  to_user_id: string
  content: string
  is_read: boolean
  read_at: string | null
  created_at: string
}
