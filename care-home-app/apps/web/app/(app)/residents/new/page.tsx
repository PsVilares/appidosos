import { NewResidentForm } from './NewResidentForm'

export default function NewResidentPage() {
  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <a
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500 hover:text-teal-600 dark:hover:text-teal-400 transition-colors mb-5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5M12 5l-7 7 7 7" />
        </svg>
        All residents
      </a>
      <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6">Add resident</h1>
      <NewResidentForm />
    </div>
  )
}
