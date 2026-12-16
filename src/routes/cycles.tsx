import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute } from '@tanstack/react-router'
import { CyclesCard } from '@/components/dashboard/cards/CyclesCard'

export const Route = createFileRoute('/cycles')({
  component: CyclesPage,
})

function CyclesPage() {
  return (
    <TrackerPage title="Open World Cycles">
      <CyclesCard full />
    </TrackerPage>
  )
}

