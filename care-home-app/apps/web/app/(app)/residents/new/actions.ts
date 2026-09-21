'use server'

import { createSupabaseServer } from '@/lib/supabase-server'
import { redirect } from 'next/navigation'

export type CreateResidentState = { error: string | null }

export async function createResident(
  _prevState: CreateResidentState,
  formData: FormData
): Promise<CreateResidentState> {
  const firstName = (formData.get('first_name') as string)?.trim()
  const lastName = (formData.get('last_name') as string)?.trim()
  const dateOfBirth = formData.get('date_of_birth') as string
  const roomNumber = (formData.get('room_number') as string)?.trim()
  const allergiesRaw = (formData.get('allergies') as string) ?? ''
  const medicationNotes = (formData.get('medication_notes') as string)?.trim() || null

  if (!firstName || !lastName || !dateOfBirth || !roomNumber) {
    return { error: 'First name, last name, date of birth, and room number are required.' }
  }

  const allergies = allergiesRaw
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean)

  const supabase = await createSupabaseServer()

  const { data, error } = await supabase
    .from('resident')
    .insert({
      first_name: firstName,
      last_name: lastName,
      date_of_birth: dateOfBirth,
      room_number: roomNumber,
      allergies,
      medication_notes: medicationNotes,
    })
    .select('id')
    .single()

  if (error) {
    // RLS blocks non-directors from inserting; surface that plainly rather
    // than a raw Postgres error.
    if (error.code === '42501') {
      return { error: 'Only directors can add residents.' }
    }
    return { error: `Could not create resident: ${error.message}` }
  }

  redirect(`/residents/${data.id}`)
}
