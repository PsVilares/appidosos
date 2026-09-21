import { notFound } from 'next/navigation'
import { getResidentTimeline } from '@/lib/resident-data'
import { ResidentHeader } from '@/components/resident/ResidentHeader'
import { StatsOverview } from '@/components/resident/StatsOverview'
import { Timeline } from '@/components/resident/Timeline'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export default async function ResidentTimelinePage({ params }: Props) {
  const { id } = await params
  const { resident, timeline, stats } = await getResidentTimeline(id)

  if (!resident) notFound()

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <ResidentHeader resident={resident} />
      <StatsOverview stats={stats} />
      <Timeline entries={timeline} residentId={id} />
    </div>
  )
}
