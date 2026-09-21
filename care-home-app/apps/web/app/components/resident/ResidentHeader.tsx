import type { ResidentProfile } from '@/lib/resident-data'

type Props = { resident: ResidentProfile }

export function ResidentHeader({ resident }: Props) {
  const initials = `${resident.first_name[0]}${resident.last_name[0]}`.toUpperCase()
  const dob = new Date(resident.date_of_birth).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="mb-6">
      {/* Back link */}
      <a
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 hover:text-teal-600 transition-colors mb-5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
        All residents
      </a>

      {/* Profile card */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5">
        <div className="flex items-start gap-4">
          {/* Avatar */}
          <div className="w-14 h-14 rounded-full bg-teal-100 dark:bg-teal-900/50 text-teal-700 dark:text-teal-400 flex items-center justify-center text-lg font-semibold flex-shrink-0">
            {initials}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 leading-tight">
              {resident.first_name} {resident.last_name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
              <span className="text-sm text-gray-500 dark:text-gray-400">Room {resident.room_number}</span>
              <span className="text-gray-200 dark:text-gray-700">·</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">{resident.age} years old</span>
              <span className="text-gray-200 dark:text-gray-700">·</span>
              <span className="text-sm text-gray-500 dark:text-gray-400">Born {dob}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 flex-shrink-0">
            <a
              href={`/residents/${resident.id}/daily-record/new`}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 text-white text-xs font-semibold rounded-xl hover:bg-teal-800 transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Log today
            </a>
            <a
              href={`/residents/${resident.id}/occurrences/new`}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-xs font-medium rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-500 transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              Log occurrence
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
