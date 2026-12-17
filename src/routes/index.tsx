import type { ReactNode } from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { AlertsCard } from '@/components/dashboard/cards/AlertsCard'
import { ArbitrationCard } from '@/components/dashboard/cards/ArbitrationCard'
import { ArchonCard } from '@/components/dashboard/cards/ArchonCard'
import { BountiesCard } from '@/components/dashboard/cards/BountiesCard'
import { CyclesCard } from '@/components/dashboard/cards/CyclesCard'
import { EventsCard } from '@/components/dashboard/cards/EventsCard'
import { InvasionsCard } from '@/components/dashboard/cards/InvasionsCard'
import { NewsCard } from '@/components/dashboard/cards/NewsCard'
import { NormalFissuresCard } from '@/components/dashboard/cards/NormalFissuresCard'
import { SortieCard } from '@/components/dashboard/cards/SortieCard'
import { SteelPathFissuresCard } from '@/components/dashboard/cards/SteelPathFissuresCard'
import { SteelPathIncursionsCard } from '@/components/dashboard/cards/SteelPathIncursionsCard'
import { DeckCustomizerBar } from '@/components/portal/DeckCustomizerBar'
import { EditorialSpotlight } from '@/components/portal/EditorialSpotlight'
import { FarmingWatchlist } from '@/components/portal/FarmingWatchlist'
import { TennoChecklist } from '@/components/portal/TennoChecklist'
import { TrackerBanner } from '@/components/TrackerBanner'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useHydrated } from '@/hooks/use-hydrated'
import {
  useDashboardPrefs,
  type DashboardPrefs,
} from '@/lib/store/dashboardPrefs'
import {
  isCardPinned,
  useDeckLayout,
  type DeckCardId,
} from '@/lib/store/deckLayoutStore'
import { validatePlatform } from '@/lib/warframe/platform'
import type { Platform } from '@/lib/warframe/api'

export const Route = createFileRoute('/')({
  component: Dashboard,
})

function SectionDivider({ id, title }: { id: string; title: string }) {
  return (
    <div className="orokin-divider">
      <h3
        id={id}
        className="font-hud shrink-0 text-xs font-semibold uppercase tracking-[0.18em] text-primary"
      >
        {title}
      </h3>
      <span aria-hidden="true" className="orokin-divider-line" />
      <span aria-hidden="true" className="text-[10px] text-orokin/80">
        ◆
      </span>
    </div>
  )
}

function isDeckCardEnabled(id: DeckCardId, prefs: DashboardPrefs): boolean {
  switch (id) {
    case 'normal-fissures':
    case 'steel-fissures':
      return prefs.showFissures
    case 'sortie':
      return prefs.showSortie
    case 'archon':
      return prefs.showArchon
    case 'bounties':
    case 'incursions':
      return prefs.showBounties
    case 'invasions':
      return prefs.showInvasions
    case 'alerts':
      return prefs.showAlerts
    case 'events':
      return prefs.showEvents
    case 'watchlist':
      return prefs.showWatchlist
    case 'cycles':
      return prefs.showCycles
    case 'arbitration':
      return prefs.showArbitration
    case 'news':
      return prefs.showNews
  }
}

function renderDeckCard(id: DeckCardId, platform: Platform): ReactNode {
  switch (id) {
    case 'normal-fissures':
      return <NormalFissuresCard key={id} />
    case 'steel-fissures':
      return <SteelPathFissuresCard key={id} />
    case 'sortie':
      return <SortieCard key={id} platform={platform} />
    case 'archon':
      return <ArchonCard key={id} />
    case 'bounties':
      return <BountiesCard key={id} />
    case 'incursions':
      return <SteelPathIncursionsCard key={id} />
    case 'invasions':
      return <InvasionsCard key={id} />
    case 'alerts':
      return <AlertsCard key={id} platform={platform} />
    case 'events':
      return <EventsCard key={id} />
    case 'watchlist':
      return <FarmingWatchlist key={id} platform={platform} />
    case 'cycles':
      return <CyclesCard key={id} />
    case 'arbitration':
      return <ArbitrationCard key={id} />
    case 'news':
      return <NewsCard key={id} platform={platform} />
  }
}

function Dashboard() {
  const isClient = useHydrated()

  if (!isClient) {
    return (
      <main
        aria-label="Loading dashboard"
        aria-busy="true"
        className="mx-auto min-h-screen max-w-[92rem] px-4 py-8 sm:px-6 lg:px-10"
      >
        <Skeleton className="mb-7 h-44 rounded-xl bg-muted" />
        <div className="portal-grid">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-5 motion-safe:animate-pulse">
              <Skeleton className="h-6 w-40 rounded bg-secondary" />
              {Array.from({ length: 5 }, (_, j) => (
                <Skeleton key={j} className="h-24 rounded bg-muted/60" />
              ))}
            </div>
          ))}
        </div>
      </main>
    )
  }

  return <DashboardClient />
}

function DashboardClient() {
  const prefs = useDashboardPrefs()
  const { pinnedIds } = useDeckLayout()
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const activePinnedIds = pinnedIds.filter((id) =>
    isDeckCardEnabled(id, prefs),
  )

  const showNormalFissure =
    prefs.showFissures && !isCardPinned(activePinnedIds, 'normal-fissures')

  const showSteelFissure =
    prefs.showFissures && !isCardPinned(activePinnedIds, 'steel-fissures')

  const showSortieCard =
    prefs.showSortie && !isCardPinned(activePinnedIds, 'sortie')

  const showArchonCard =
    prefs.showArchon && !isCardPinned(activePinnedIds, 'archon')

  const showBountiesCard =
    prefs.showBounties && !isCardPinned(activePinnedIds, 'bounties')

  const showIncursionsCard =
    prefs.showBounties && !isCardPinned(activePinnedIds, 'incursions')

  const showInvasionsCard =
    prefs.showInvasions && !isCardPinned(activePinnedIds, 'invasions')

  const showAlertsCard =
    prefs.showAlerts && !isCardPinned(activePinnedIds, 'alerts')

  const showEventsCard =
    prefs.showEvents && !isCardPinned(activePinnedIds, 'events')

  const showWatchlistCard =
    prefs.showWatchlist && !isCardPinned(activePinnedIds, 'watchlist')

  const showCyclesCard =
    prefs.showCycles && !isCardPinned(activePinnedIds, 'cycles')

  const showArbitrationCard =
    prefs.showArbitration && !isCardPinned(activePinnedIds, 'arbitration')

  const showNewsCard =
    prefs.showNews && !isCardPinned(activePinnedIds, 'news')

  const hasMissions =
    showNormalFissure ||
    showSteelFissure ||
    showSortieCard ||
    showArchonCard ||
    showBountiesCard ||
    showIncursionsCard ||
    showInvasionsCard ||
    showAlertsCard ||
    showEventsCard

  const hasIntel =
    showWatchlistCard ||
    showCyclesCard ||
    showArbitrationCard ||
    showNewsCard

  return (
    <main className="min-h-screen text-foreground">
      <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
        <TrackerBanner title="Warframe dashboard" />

        <DeckCustomizerBar />

        {activePinnedIds.length > 0 && (
          <section
            aria-labelledby="pinned-deck-heading"
            className="pinned-deck mb-7 rounded-lg border border-primary/45 bg-primary/5 p-4 sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="codex-kicker">Priority Deck</span>
                <h2
                  id="pinned-deck-heading"
                  className="font-display text-lg font-semibold tracking-wide text-foreground"
                >
                  Pinned Trackers
                </h2>
              </div>
              <Badge
                variant="outline"
                className="border-primary/45 bg-primary/15 px-2 py-0.5 text-xs tabular-nums text-primary"
              >
                {activePinnedIds.length} pinned
              </Badge>
            </div>
            <div className="grid items-start gap-5 md:grid-cols-2">
              {activePinnedIds.map((cardId) => renderDeckCard(cardId, platform))}
            </div>
          </section>
        )}

        {prefs.showChecklist && <TennoChecklist variant="deck" />}

        {prefs.showSpotlight && <EditorialSpotlight platform={platform} />}

        {(hasMissions || hasIntel) && (
          <div className="portal-grid">
            {hasMissions && (
              <section
                aria-labelledby="missions-heading"
                className="min-w-0 space-y-7"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2
                    id="missions-heading"
                    className="font-display text-xl font-semibold tracking-wide text-foreground"
                  >
                    Live Star-Chart Operations
                  </h2>
                  <span className="font-hud text-[11px] uppercase tracking-wider text-muted-foreground">
                    Platform: {platform.toUpperCase()}
                  </span>
                </div>

                {(showNormalFissure || showSteelFissure) && (
                  <div>
                    <SectionDivider
                      id="fissures-section"
                      title="Void Fissure Operations"
                    />
                    <div className="dashboard-fissures">
                      {showNormalFissure && <NormalFissuresCard />}
                      {showSteelFissure && <SteelPathFissuresCard />}
                    </div>
                  </div>
                )}

                {(showSortieCard || showArchonCard) && (
                  <div>
                    <SectionDivider
                      id="hunts-section"
                      title="Endgame Hunts & Directives"
                    />
                    <div className="grid gap-5 md:grid-cols-2">
                      {showSortieCard && <SortieCard platform={platform} />}
                      {showArchonCard && <ArchonCard />}
                    </div>
                  </div>
                )}

                {(showBountiesCard || showIncursionsCard) && (
                  <div>
                    <SectionDivider
                      id="bounties-section"
                      title="Syndicate Contracts & Steel Path"
                    />
                    <div className="grid gap-5 md:grid-cols-2">
                      {showBountiesCard && <BountiesCard />}
                      {showIncursionsCard && <SteelPathIncursionsCard />}
                    </div>
                  </div>
                )}

                {(showInvasionsCard || showAlertsCard || showEventsCard) && (
                  <div>
                    <SectionDivider
                      id="conflicts-section"
                      title="Origin System Conflicts"
                    />
                    <div className="space-y-5">
                      {showInvasionsCard && <InvasionsCard />}
                      {(showAlertsCard || showEventsCard) && (
                        <div className="grid gap-5 md:grid-cols-2">
                          {showAlertsCard && <AlertsCard platform={platform} />}
                          {showEventsCard && <EventsCard />}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )}

            {hasIntel && (
              <aside
                aria-labelledby="intel-heading"
                className="min-w-0 space-y-5"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2
                    id="intel-heading"
                    className="font-display text-xl font-semibold tracking-wide text-foreground"
                  >
                    Orbiter Intel &amp; Tools
                  </h2>
                </div>

                {showWatchlistCard && <FarmingWatchlist platform={platform} />}
                {showCyclesCard && <CyclesCard />}
                {showArbitrationCard && <ArbitrationCard />}
                {showNewsCard && <NewsCard platform={platform} />}
              </aside>
            )}
          </div>
        )}

        {!hasMissions && !hasIntel && activePinnedIds.length === 0 && !prefs.showChecklist && !prefs.showSpotlight && (
          <div className="codex-panel p-6 text-sm text-secondary-foreground">
            Enable portal widgets or tracker feeds in{' '}
            <strong className="text-foreground">Settings</strong> to populate
            your Origin System Command Deck.
          </div>
        )}
      </div>
    </main>
  )
}
