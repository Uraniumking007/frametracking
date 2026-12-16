import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute } from '@tanstack/react-router'
import { ArbitrationCard } from '@/components/dashboard/cards/ArbitrationCard'

export const Route = createFileRoute('/arbitration')({
  component: ArbitrationPage,
})

function ArbitrationPage() {
  return (
    <TrackerPage title="Arbitration">
      <ArbitrationCard full />
    </TrackerPage>
  )
}
