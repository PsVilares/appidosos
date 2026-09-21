'use server'

import { createSupabaseServer } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import type { MealStatus } from '@/lib/types'

export type CreateDailyRecordState = { error: string | null }

export async function createDailyRecord(
  residentId: string,
  _prevState: CreateDailyRecordState,
  formData: FormData
): Promise<CreateDailyRecordState> {
  const mood = Number(formData.get('mood'))
  const breakfast = formData.get('breakfast') as MealStatus
  const lunch = formData.get('lunch') as MealStatus
  const dinner = formData.get('dinner') as MealStatus
  const hydrationMl = Number(formData.get('hydration_ml') ?? 0)
  const hygieneDone = formData.get('hygiene_done') === 'on'
  const physicalActivity = formData.get('physical_activity') === 'on'
  const medicationGiven = formData.get('medication_given') === 'on'
  const sleepHoursRaw = formData.get('sleep_hours') as string
  const weightKgRaw = formData.get('weight_kg') as string
  const notes = (formData.get('notes') as string)?.trim() || null

  if (!mood || mood < 1 || mood > 5) {
    return { error: 'Mood is required and must be between 1 and 5.' }
  }

  const supabase = await createSupabaseServer()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'Your session has expired. Please sign in again.' }
  }

  const { data: caregiver, error: caregiverError } = await supabase
    .from('caregiver')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (caregiverError || !caregiver) {
    return { error: 'Could not find a caregiver profile linked to your account.' }
  }

  const today = new Date().toISOString().split('T')[0]

  const { error } = await supabase.from('daily_record').insert({
    resident_id: residentId,
    caregiver_id: caregiver.id,
    date: today,
    mood,
    breakfast,
    lunch,
    dinner,
    hydration_ml: hydrationMl,
    hygiene_done: hygieneDone,
    physical_activity: physicalActivity,
    medication_given: medicationGiven,
    sleep_hours: sleepHoursRaw ? Number(sleepHoursRaw) : null,
    weight_kg: weightKgRaw ? Number(weightKgRaw) : null,
    notes,
  })

  if (error) {
    if (error.code === '23505') {
      return { error: 'A record for this resident already exists for today.' }
    }
    if (error.code === '42501') {
      return { error: 'You are not permitted to log records for this resident.' }
    }
    return { error: `Could not save record: ${error.message}` }
  }

  redirect(`/residents/${residentId}`)
}
