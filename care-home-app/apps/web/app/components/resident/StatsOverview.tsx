import type { ResidentStats } from '@/lib/resident-data'

type Props = { stats: ResidentStats }

function MoodSparkline({ trend }: { trend: { date: string; mood: number }[] }) {
  if (trend.length < 2) return null

  const W = 120
  const H = 28
  const pad = 3
  const max = 5
  const min = 1

  const points = trend.map((t, i) => {
    const x = pad + (i / (trend.length - 1)) * (W - pad * 2)
    const y = H - pad - ((t.mood - min) / (max - min)) * (H - pad * 2)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="overflow-visible">
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke="#0d9488"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      {trend.map((t, i) => {
        const [x, y] = points[i]!.split(',').map(Number)
        return (
          <circle key={i} cx={x} cy={y} r="2" fill="#0d9488" opacity="0.8" />
        )
      })}
    </svg>
  )
}

function RateBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2 mt-1.5">
      <div className="flex-1 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium text-gray-500 dark:text-gray-400 w-8 text-right">{pct}%</span>
    </div>
  )
}

export function StatsOverview({ stats }: Props) {
  if (stats.totalRecords === 0) {
    return (
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 mb-6 text-center">
        <p className="text-sm text-gray-400 dark:text-gray-500">No records in the last 30 days.</p>
      </div>
    )
  }

  const moodColor =
    stats.avgMood >= 4 ? 'text-emerald-600 dark:text-emerald-400' :
    stats.avgMood >= 3 ? 'text-yellow-500 dark:text-yellow-400' :
    'text-red-500 dark:text-red-400'

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
          Last 30 days
        </h2>
        <span className="text-xs text-gray-300 dark:text-gray-600">{stats.totalRecords} records</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

        {/* Mood */}
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Avg mood</p>
          <div className="flex items-end gap-2">
            <span className={`text-2xl font-semibold leading-none ${moodColor}`}>
              {stats.avgMood.toFixed(1)}
            </span>
            <span className="text-xs text-gray-300 dark:text-gray-600 pb-0.5">/ 5</span>
          </div>
          {stats.moodTrend.length > 1 && (
            <div className="mt-2">
              <MoodSparkline trend={stats.moodTrend} />
            </div>
          )}
        </div>

        {/* Hydration */}
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Avg hydration</p>
          <div className="flex items-end gap-1">
            <span className="text-2xl font-semibold text-gray-800 dark:text-gray-200 leading-none">
              {stats.hydrationAvg}
            </span>
            <span className="text-xs text-gray-300 dark:text-gray-600 pb-0.5">ml/day</span>
          </div>
          <div className="mt-2.5">
            <RateBar
              pct={Math.min(100, Math.round((stats.hydrationAvg / 2000) * 100))}
              color="bg-blue-400"
            />
          </div>
        </div>

        {/* Hygiene */}
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Hygiene rate</p>
          <div className="flex items-end gap-1">
            <span className="text-2xl font-semibold text-gray-800 dark:text-gray-200 leading-none">
              {stats.hygieneRate}
            </span>
            <span className="text-xs text-gray-300 dark:text-gray-600 pb-0.5">%</span>
          </div>
          <RateBar
            pct={stats.hygieneRate}
            color={stats.hygieneRate >= 80 ? 'bg-teal-400' : stats.hygieneRate >= 50 ? 'bg-amber-400' : 'bg-red-400'}
          />
        </div>

        {/* Occurrences */}
        <div>
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-1">Occurrences</p>
          <div className="flex items-end gap-2">
            <span className={`text-2xl font-semibold leading-none ${stats.highSeverityCount > 0 ? 'text-red-500 dark:text-red-400' : 'text-gray-800 dark:text-gray-200'}`}>
              {stats.occurrenceCount}
            </span>
          </div>
          {stats.highSeverityCount > 0 && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-1.5">
              {stats.highSeverityCount} high severity
            </p>
          )}
          {stats.occurrenceCount === 0 && (
            <p className="text-xs text-gray-300 dark:text-gray-600 mt-1.5">none logged</p>
          )}
        </div>
      </div>
    </div>
  )
}
