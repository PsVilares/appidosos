type Stats = {
  total: number
  recordedToday: number
  withAlerts: number
  lowMood: number
}

export function StatsBar({ stats, total }: { stats: Stats; total: number }) {
  const pct = total > 0 ? Math.round((stats.recordedToday / total) * 100) : 0

  const cards = [
    {
      label: 'Total residents',
      value: stats.total,
      sub: 'currently admitted',
      color: 'text-gray-800',
      bg: 'bg-white',
    },
    {
      label: "Recorded today",
      value: `${stats.recordedToday} / ${total}`,
      sub: `${pct}% complete`,
      color: pct === 100 ? 'text-teal-700' : 'text-amber-600',
      bg: pct === 100 ? 'bg-teal-50' : 'bg-amber-50',
      border: pct === 100 ? 'border-teal-100' : 'border-amber-100',
    },
    {
      label: 'High-severity alerts',
      value: stats.withAlerts,
      sub: 'last 7 days',
      color: stats.withAlerts > 0 ? 'text-red-600' : 'text-gray-800',
      bg: stats.withAlerts > 0 ? 'bg-red-50' : 'bg-white',
      border: stats.withAlerts > 0 ? 'border-red-100' : undefined,
    },
    {
      label: 'Low mood today',
      value: stats.lowMood,
      sub: 'mood score ≤ 2',
      color: stats.lowMood > 0 ? 'text-orange-600' : 'text-gray-800',
      bg: stats.lowMood > 0 ? 'bg-orange-50' : 'bg-white',
      border: stats.lowMood > 0 ? 'border-orange-100' : undefined,
    },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
      {cards.map((c) => (
        <div
          key={c.label}
          className={`rounded-2xl border px-4 py-3.5 ${c.bg} ${c.border ?? 'border-gray-100'}`}
        >
          <p className="text-xs font-medium text-gray-400 mb-1">{c.label}</p>
          <p className={`text-2xl font-semibold leading-tight ${c.color}`}>{c.value}</p>
          <p className="text-xs text-gray-400 mt-0.5">{c.sub}</p>
        </div>
      ))}
    </div>
  )
}
