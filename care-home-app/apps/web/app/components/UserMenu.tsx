import { createSupabaseServer } from '@/lib/supabase-server'
import { SignOutButton } from './SignOutButton'

export async function UserMenu() {
  const supabase = await createSupabaseServer()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: caregiver } = await supabase
    .from('caregiver')
    .select('first_name, last_name, role')
    .eq('user_id', user.id)
    .single()

  const name = caregiver
    ? `${caregiver.first_name} ${caregiver.last_name}`
    : user.email ?? 'Unknown'

  const initials = caregiver
    ? `${caregiver.first_name[0]}${caregiver.last_name[0]}`
    : (user.email?.[0] ?? '?').toUpperCase()

  return (
    <div className="flex items-center gap-3">
      <div className="text-right hidden sm:block">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-200 leading-tight">{name}</p>
        {caregiver?.role && (
          <p className="text-xs text-gray-400 dark:text-gray-500 capitalize">{caregiver.role}</p>
        )}
      </div>
      <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-400 flex items-center justify-center text-xs font-semibold">
        {initials}
      </div>
      <SignOutButton />
    </div>
  )
}
