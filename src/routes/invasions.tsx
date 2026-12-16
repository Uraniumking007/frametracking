import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute } from '@tanstack/react-router'
import { InvasionsCard } from '@/components/dashboard/cards/InvasionsCard'

export const Route = createFileRoute('/invasions')({
  component: InvasionsPage,
})

function InvasionsPage() {
  return (
    <TrackerPage title="Invasions">
      <InvasionsCard full />
    </TrackerPage>
  )
}

