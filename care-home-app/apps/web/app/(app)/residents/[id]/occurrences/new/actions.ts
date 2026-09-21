'use server'

import { createSupabaseServer } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'
import type { OccurrenceType, OccurrenceSeverity } from '@/lib/types'

export type CreateOccurrenceState = { error: string | null }

export async function createOccurrence(
  residentId: string,
  _prevState: CreateOccurrenceState,
  formData: FormData
): Promise<CreateOccurrenceState> {
  const type = formData.get('type') as OccurrenceType
  const severity = formData.get('severity') as OccurrenceSeverity
  const description = (formData.get('description') as string)?.trim()

  if (!type || !severity || !description) {
    return { error: 'Type, severity, and description are all required.' }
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

  const { error } = await supabase.from('occurrence').insert({
    resident_id: residentId,
    caregiver_id: caregiver.id,
    type,
    severity,
    description,
    occurred_at: new Date().toISOString(),
  })

  if (error) {
    if (error.code === '42501') {
      return { error: 'You are not permitted to log occurrences for this resident.' }
    }
    return { error: `Could not save occurrence: ${error.message}` }
  }

  redirect(`/residents/${residentId}`)
}
