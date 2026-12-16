import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute } from '@tanstack/react-router'
import { EventsCard } from '@/components/dashboard/cards/EventsCard'

export const Route = createFileRoute('/events')({
  component: EventsPage,
})

function EventsPage() {
  return (
    <TrackerPage title="Events">
      <EventsCard full />
    </TrackerPage>
  )
}

