import { createFileRoute } from '@tanstack/react-router'
import { TrackerPage } from '@/components/TrackerPage'
import { BountiesCard } from '@/components/dashboard/cards/BountiesCard'
import { SteelPathIncursionsCard } from '@/components/dashboard/cards/SteelPathIncursionsCard'

export const Route = createFileRoute('/bounties')({
  component: BountiesPage,
})

function BountiesPage() {
  return (
    <TrackerPage title="Bounties">
      <div className="space-y-8">
        <BountiesCard full />
        <section
          aria-labelledby="incursions-heading"
          className="border-t border-border pt-6"
        >
          <div className="orokin-divider">
            <h2
              id="incursions-heading"
              className="font-hud shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-steel"
            >
              Daily Steel Path Incursions
            </h2>
            <span aria-hidden="true" className="orokin-divider-line" />
          </div>
          <SteelPathIncursionsCard full />
        </section>
      </div>
    </TrackerPage>
  )
}
