import { createFileRoute, useSearch } from '@tanstack/react-router'
import type { Platform } from '@/lib/warframe/api'
import { useEffect, useState } from 'react'
import { useDashboardPrefs } from '@/lib/store/dashboardPrefs'
import { NewsCard } from '@/components/dashboard/cards/NewsCard'
import { ArbitrationCard } from '@/components/dashboard/cards/ArbitrationCard'
import { AlertsCard } from '@/components/dashboard/cards/AlertsCard'
import { EventsCard } from '@/components/dashboard/cards/EventsCard'
import { NormalFissuresCard } from '@/components/dashboard/cards/NormalFissuresCard'
import { SteelPathFissuresCard } from '@/components/dashboard/cards/SteelPathFissuresCard'
import { BountiesCard } from '@/components/dashboard/cards/BountiesCard'
import { SteelPathIncursionsCard } from '@/components/dashboard/cards/SteelPathIncursionsCard'
import { SortieCard } from '@/components/dashboard/cards/SortieCard'
import { ArchonCard } from '@/components/dashboard/cards/ArchonCard'
import { InvasionsCard } from '@/components/dashboard/cards/InvasionsCard'
import { CyclesCard } from '@/components/dashboard/cards/CyclesCard'

export const Route = createFileRoute('/')({
  component: Dashboard,
})

function Dashboard() {
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Don't render anything during SSR to avoid router hook issues
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-white mb-4">Loading...</h1>
            <div className="animate-pulse">
              <div className="h-4 bg-slate-700 rounded w-1/4 mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return <DashboardClient />
}

function DashboardClient() {
  const prefs = useDashboardPrefs()
  const search = useSearch({ strict: false }) as { platform?: Platform }
  const platform = (search.platform ?? 'pc') as Platform

  const hasMissions = prefs.showSortie || prefs.showFissures || prefs.showAlerts ||
    prefs.showBounties || prefs.showArchon || prefs.showInvasions
  const hasIntel = prefs.showArbitration || prefs.showCycles || prefs.showNews || prefs.showEvents

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-[92rem] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
        <h1 className="mb-6 text-balance text-3xl font-semibold tracking-tight sm:text-4xl">
          Warframe dashboard
        </h1>
        <div className="dashboard-split">
          {hasMissions && (
            <section aria-labelledby="missions-heading" className="dashboard-missions min-w-0">
              <h2 id="missions-heading" className="mb-2 text-lg font-semibold">Mission board</h2>
              {prefs.showSortie && <SortieCard platform={platform} />}
              {prefs.showFissures && (
                <div className="dashboard-fissures">
                  <NormalFissuresCard />
                  <SteelPathFissuresCard />
                </div>
              )}
              {prefs.showAlerts && <AlertsCard platform={platform} />}
              {prefs.showBounties && <BountiesCard />}
              {prefs.showBounties && <SteelPathIncursionsCard />}
              {prefs.showArchon && <ArchonCard />}
              {prefs.showInvasions && <InvasionsCard />}
            </section>
          )}
          {hasIntel && (
            <aside aria-labelledby="intel-heading" className="dashboard-intel min-w-0">
              <h2 id="intel-heading" className="mb-2 text-lg font-semibold">Intel & rotations</h2>
              {prefs.showArbitration && <ArbitrationCard />}
              {prefs.showCycles && <CyclesCard />}
              {prefs.showNews && <NewsCard platform={platform} />}
              {prefs.showEvents && <EventsCard />}
            </aside>
          )}
          {!hasMissions && !hasIntel && (
            <p className="text-sm text-slate-300">Enable dashboard sections in Settings to see live activity.</p>
          )}
        </div>
      </div>
    </main>
  )
}
