import { useSyncExternalStore } from 'react'
import { Link } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { useArbitrationStore } from '@/lib/store/arbitrationStore'
import {
  TrackerArtworkScene,
  type ArtworkScene,
} from '@/components/artwork/WarframeArtwork'

type BannerMeta = {
  heading: string
  scene: ArtworkScene
  category: string
  kicker: string
  subtitle: string
}

const bannerCatalog = new Map<string, BannerMeta>([
  [
    'Warframe dashboard',
    {
      heading: 'Origin System Command Deck',
      scene: 'astrolabe',
      category: 'Command Deck',
      kicker: 'ORBITER NAVIGATION // LIVE TELEMETRY',
      subtitle:
        'Live Star-Chart fissures, Archon hunts, open-world cycles, and your personal Tenno farming watchlists in one command center.',
    },
  ],
  [
    'Void Fissures',
    {
      heading: 'Void Fissures',
      scene: 'fissures',
      category: 'Relic Operations',
      kicker: 'VOID TEAR SURVEILLANCE // NORMAL & STEEL PATH',
      subtitle:
        'Track active Normal and Steel Path Void storms, filter by relic era or mission speed, and highlight watched farms.',
    },
  ],
  [
    'Archon Hunt',
    {
      heading: 'Weekly Archon Hunt',
      scene: 'archon',
      category: 'Endgame Hunts',
      kicker: 'NARMER PRIORITY INTERCEPT',
      subtitle:
        'Three-stage weekly Narmer incursion culminating in an Archon showdown for guaranteed Archon Shards.',
    },
  ],
  [
    'Sortie',
    {
      heading: 'Daily Sortie',
      scene: 'tactical',
      category: 'Endgame Hunts',
      kicker: 'HIGH-THREAT SECTOR DIRECTIVE',
      subtitle:
        'Daily three-mission escalation with active faction modifiers and endgame sortie reward pool tracking.',
    },
  ],
  [
    'Arbitration',
    {
      heading: 'Arbitration Schedule',
      scene: 'tactical',
      category: 'Endgame Hunts',
      kicker: 'ARBITERS OF HEXIS // VITALITY PROTOCOL',
      subtitle:
        'Hourly endless Arbitration node telemetry and upcoming 12-hour sector forecasts for Vitus Essence runs.',
    },
  ],
  [
    'Open World Cycles',
    {
      heading: 'Open World Cycles',
      scene: 'cycles',
      category: 'Origin System',
      kicker: 'PLANETARY HOROLOGIUM',
      subtitle:
        'Synchronized day/night, thermal, and Wyrm cycle timers across Plains of Eidolon, Orb Vallis, and Cambion Drift.',
    },
  ],
  [
    'Bounties',
    {
      heading: 'Syndicate Bounties & Incursions',
      scene: 'cycles',
      category: 'Origin System',
      kicker: 'HUB CONTRACTS // ROTATION DROP TABLES',
      subtitle:
        'Live syndicate contracts for Cavia, Holdfasts, and The Hex alongside open-world bounty rotation loot tables.',
    },
  ],
  [
    'Invasions',
    {
      heading: 'Faction Invasions',
      scene: 'tactical',
      category: 'System Conflict',
      kicker: 'SOLAR RAIL CONFLICT MONITOR',
      subtitle:
        'Track active Grineer, Corpus, and Infested territorial battles with Mutagen Mass, Fieldron, Detonite, and weapon parts.',
    },
  ],
  [
    'Alerts',
    {
      heading: 'Active Alerts',
      scene: 'tactical',
      category: 'System Conflict',
      kicker: 'LOTUS PRIORITY TRANSMISSIONS',
      subtitle:
        'Time-limited tactical alerts, Gift of the Lotus drops, and urgent Origin System reward dispatches.',
    },
  ],
  [
    'Events',
    {
      heading: 'Special Events',
      scene: 'astrolabe',
      category: 'System Conflict',
      kicker: 'OPERATION & WORLD EVENT TELEMETRY',
      subtitle:
        'Ongoing community milestones, Plague Star or Thermia operations, and global faction health metrics.',
    },
  ],
  [
    'News',
    {
      heading: 'Codex Newsroom',
      scene: 'astrolabe',
      category: 'Codex Dispatches',
      kicker: 'OFFICIAL TRANSMISSIONS & COMMUNITY WIRE',
      subtitle:
        'Filter official Digital Extremes announcements, Prime Access dispatches, hotfixes, and community spotlights.',
    },
  ],
])

function updated(at: number) {
  return at
    ? 'Synced ' +
        new Date(at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
    : 'Awaiting telemetry'
}

function ScheduleStatus() {
  const { data, isLoading } = useArbitrationStore()

  return (
    <>
      {isLoading
        ? 'Refreshing…'
        : data.error
          ? 'Refresh failed'
          : updated(data.lastUpdated ?? 0)}
    </>
  )
}

function FeedStatus() {
  const cache = useQueryClient().getQueryCache()

  const status = useSyncExternalStore(
    (notify) => cache.subscribe(notify),
    () => {
      const feeds = cache.findAll({
        type: 'active',
        predicate: (q) =>
          ['wf', 'oracle', 'browse'].includes(String(q.queryKey[0])),
      })

      if (feeds.some((q) => q.state.fetchStatus === 'fetching'))
        return 'Refreshing…'

      if (feeds.some((q) => q.state.fetchStatus === 'paused'))
        return 'Refresh paused'

      if (feeds.some((q) => q.state.status === 'error'))
        return 'Some data unavailable'

      return feeds.length
        ? updated(Math.min(...feeds.map((q) => q.state.dataUpdatedAt)))
        : ''
    },
    () => '',
  )

  return <>{status}</>
}

export function TrackerBanner({ title }: { title: string }) {
  const meta = bannerCatalog.get(title) ?? {
    heading: title,
    scene: 'astrolabe' as const,
    category: 'Codex Tracker',
    kicker: 'ORIGIN SYSTEM TELEMETRY',
    subtitle: 'Live Warframe mission and worldstate tracking.',
  }

  const isDashboard = title === 'Warframe dashboard'

  return (
    <section
      aria-labelledby="main-heading"
      className="tracker-banner"
    >
      <TrackerArtworkScene
        scene={meta.scene}
        className="tracker-banner-art pointer-events-none absolute inset-y-0 right-0 h-full w-auto max-w-none"
      />
      <div className="relative z-10 max-w-2xl space-y-3">
        {!isDashboard && (
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
          >
            <Link
              to="/"
              search={(prev) => prev}
              className="font-medium text-primary hover:underline"
            >
              Origin Deck
            </Link>
            <span aria-hidden="true" className="text-orokin/70">
              ◆
            </span>
            <span>{meta.category}</span>
            <span aria-hidden="true" className="text-orokin/70">
              ◆
            </span>
            <span className="text-foreground">{meta.heading}</span>
          </nav>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <span className="codex-kicker">{meta.kicker}</span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-2.5 py-0.5 text-xs tabular-nums text-secondary-foreground">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-void void-pulse"
            />
            {title === 'Arbitration' ? <ScheduleStatus /> : <FeedStatus />}
          </span>
        </div>

        <h1
          id="main-heading"
          tabIndex={-1}
          className="font-display text-balance text-2xl font-semibold tracking-wide text-foreground sm:text-4xl focus:outline-none"
        >
          {meta.heading}
        </h1>

        <p className="text-pretty max-w-xl text-sm leading-relaxed text-secondary-foreground">
          {meta.subtitle}
        </p>
      </div>
    </section>
  )
}
