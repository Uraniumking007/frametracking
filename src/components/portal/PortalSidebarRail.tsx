import { Link } from '@tanstack/react-router'
import { ExternalLink } from 'lucide-react'
import { CyclePhaseGlyph } from '@/components/artwork/WarframeSigils'
import { FarmingWatchlist } from '@/components/portal/FarmingWatchlist'
import { TennoChecklist } from '@/components/portal/TennoChecklist'
import { formatTimeRemaining, useTime } from '@/hooks/use-time'
import type { Platform } from '@/lib/warframe/api'
import { useCycles } from '@/lib/warframe/queries'

const quickTrackers = [
  { label: 'Command Deck', to: '/' },
  { label: 'Void Fissures', to: '/fissures' },
  { label: 'Daily Sortie', to: '/sortie' },
  { label: 'Weekly Archon Hunt', to: '/archon-hunt' },
  { label: 'Arbitration Schedule', to: '/arbitration' },
  { label: 'Syndicate Bounties', to: '/bounties' },
  { label: 'Faction Invasions', to: '/invasions' },
  { label: 'Codex Newsroom', to: '/news' },
]

function CompactCyclesWidget({ platform }: { platform: Platform }) {
  const cycles = useCycles(platform)
  const now = useTime()

  const rows = [
    {
      name: 'Cetus (Earth)',
      state: cycles.data?.cetus.state || 'Pending',
      remaining:
        formatTimeRemaining(cycles.data?.cetus.expiry, now) ||
        cycles.data?.cetus.timeLeft ||
        '--',
    },
    {
      name: 'Orb Vallis (Venus)',
      state: cycles.data?.vallis.state || 'Pending',
      remaining:
        formatTimeRemaining(cycles.data?.vallis.expiry, now) ||
        cycles.data?.vallis.timeLeft ||
        '--',
    },
    {
      name: 'Cambion Drift (Deimos)',
      state: cycles.data?.cambion.state || 'Pending',
      remaining:
        formatTimeRemaining(cycles.data?.cambion.expiry, now) ||
        cycles.data?.cambion.timeLeft ||
        '--',
    },
  ]

  return (
    <section aria-labelledby="rail-cycles-heading" className="codex-panel p-4">
      <div className="flex items-center justify-between border-b border-border pb-2.5">
        <div>
          <span className="codex-kicker">Planetary Dial</span>
          <h3
            id="rail-cycles-heading"
            className="font-display mt-0.5 text-base font-semibold tracking-wide text-foreground"
          >
            World Cycles
          </h3>
        </div>
        <Link
          to="/cycles"
          search={(prev) => prev}
          className="font-hud text-xs font-semibold uppercase tracking-wider text-primary hover:underline"
        >
          Expand →
        </Link>
      </div>
      <div className="mt-2 divide-y divide-border/70">
        {rows.map((row) => (
          <div
            key={row.name}
            className="flex items-center justify-between gap-2 py-2.5 text-sm"
          >
            <div className="flex min-w-0 items-center gap-2">
              <CyclePhaseGlyph
                phase={row.state}
                className="size-4 shrink-0 text-primary"
              />
              <div className="min-w-0">
                <div className="truncate font-medium text-foreground">
                  {row.name}
                </div>
                <div className="text-xs capitalize text-muted-foreground">
                  {row.state}
                </div>
              </div>
            </div>
            <span className="shrink-0 text-xs tabular-nums text-primary">
              {row.remaining}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function PortalSidebarRail({
  platform,
  currentTitle,
}: {
  platform: Platform
  currentTitle?: string
}) {
  return (
    <div className="space-y-5 lg:sticky lg:top-4">
      <FarmingWatchlist platform={platform} compact />

      {currentTitle !== 'Open World Cycles' && (
        <CompactCyclesWidget platform={platform} />
      )}

      <TennoChecklist />

      <section aria-labelledby="rail-directory-heading" className="codex-panel p-4">
        <span className="codex-kicker">Codex Directory</span>
        <h3
          id="rail-directory-heading"
          className="font-display mt-0.5 border-b border-border pb-2.5 text-base font-semibold tracking-wide text-foreground"
        >
          Sector Trackers
        </h3>
        <nav aria-label="Sidebar trackers" className="mt-2.5 grid grid-cols-2 gap-1.5">
          {quickTrackers.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              search={(prev) => prev}
              activeOptions={{ exact: true }}
              activeProps={{
                className: 'border-primary/70 bg-primary/15 text-primary',
              }}
              className="rounded border border-border bg-background/55 px-2.5 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-3 flex flex-wrap gap-3 border-t border-border pt-3 text-xs text-muted-foreground">
          <a
            href="https://www.warframe.com/droptables"
            className="inline-flex items-center gap-1 hover:text-primary"
          >
            Drop Tables <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <a
            href="https://wiki.warframe.com/"
            className="inline-flex items-center gap-1 hover:text-primary"
          >
            Wiki <ExternalLink className="size-3" aria-hidden="true" />
          </a>
          <a
            href="https://warframe.market/"
            className="inline-flex items-center gap-1 hover:text-primary"
          >
            Market <ExternalLink className="size-3" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}
