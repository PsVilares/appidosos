import { getResidentsDashboard, getDashboardStats } from '@/lib/dashboard-data'
import { StatsBar } from '@/components/StatsBar'
import { ResidentGrid } from '@/components/ResidentGrid'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const residents = await getResidentsDashboard()
  const stats = await getDashboardStats(residents)
  const today = new Date().toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Page header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Residents</h1>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-0.5">{today}</p>
        </div>
        <a
          href="/residents/new"
          className="flex items-center gap-1.5 px-3.5 py-2 bg-teal-700 text-white text-sm font-medium rounded-xl hover:bg-teal-800 transition-colors flex-shrink-0"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          Add resident
        </a>
      </div>

      {/* Stats */}
      <StatsBar stats={stats} total={residents.length} />

      {/* Resident grid */}
      <ResidentGrid residents={residents} />
    </div>
  )
}
