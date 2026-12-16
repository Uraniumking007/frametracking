import { TrackerPage } from '@/components/TrackerPage'
import { createFileRoute } from '@tanstack/react-router'
import { BountiesCard } from '@/components/dashboard/cards/BountiesCard'
import { SteelPathIncursionsCard } from '@/components/dashboard/cards/SteelPathIncursionsCard'

export const Route = createFileRoute('/bounties')({
  component: BountiesPage,
})

function BountiesPage() {
  return (
    <TrackerPage title="Bounties">
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <BountiesCard full />
        <section aria-labelledby="incursions-heading" className="min-w-0 border-t border-slate-800 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <h2 id="incursions-heading" className="mb-4 text-lg font-semibold">Steel Path Incursions</h2>
          <SteelPathIncursionsCard full />
        </section>
      </div>
    </TrackerPage>
  )
}

