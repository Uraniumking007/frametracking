import { Link, useSearch } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { Pause, Play, RefreshCw } from 'lucide-react'
import { useHydrated } from '@/hooks/use-hydrated'
import { formatTimeRemaining, useTime } from '@/hooks/use-time'
import { getUtcCycleKeys } from '@/lib/store/checklistStore'
import { togglePref, useDashboardPrefs } from '@/lib/store/dashboardPrefs'
import { validatePlatform } from '@/lib/warframe/platform'
import { useCycles } from '@/lib/warframe/queries'
import { CyclePhaseGlyph } from '@/components/artwork/WarframeSigils'

export function WorldstateTopBar() {
  const hydrated = useHydrated()

  if (!hydrated) {
    return (
      <div className="border-b border-border bg-sidebar text-xs text-muted-foreground">
        <div className="mx-auto flex max-w-[92rem] items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-10">
          <span className="font-hud tracking-wider uppercase text-primary">
            Origin System Telemetry
          </span>
          <span>Synchronizing orbiter feed…</span>
        </div>
      </div>
    )
  }

  return <WorldstateTopBarClient />
}

function WorldstateTopBarClient() {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const cycles = useCycles(platform)
  const now = useTime()
  const qc = useQueryClient()
  const prefs = useDashboardPrefs()
  const cycleKeys = getUtcCycleKeys(now)

  const cetusRemaining =
    formatTimeRemaining(cycles.data?.cetus.expiry, now) ||
    cycles.data?.cetus.timeLeft ||
    '--'

  const vallisRemaining =
    formatTimeRemaining(cycles.data?.vallis.expiry, now) ||
    cycles.data?.vallis.timeLeft ||
    '--'

  const cambionRemaining =
    formatTimeRemaining(cycles.data?.cambion.expiry, now) ||
    cycles.data?.cambion.timeLeft ||
    '--'

  const pills = [
    {
      label: 'Cetus',
      state: cycles.data?.cetus.state || 'Pending',
      remaining: cetusRemaining,
      tone:
        cycles.data?.cetus.state === 'night'
          ? 'text-void'
          : 'text-primary',
    },
    {
      label: 'Vallis',
      state: cycles.data?.vallis.state || 'Pending',
      remaining: vallisRemaining,
      tone:
        cycles.data?.vallis.state === 'warm'
          ? 'text-steel'
          : 'text-void',
    },
    {
      label: 'Deimos',
      state: cycles.data?.cambion.state || 'Pending',
      remaining: cambionRemaining,
      tone:
        cycles.data?.cambion.state === 'fass'
          ? 'text-steel'
          : 'text-primary',
    },
  ]

  return (
    <div className="border-b border-border bg-sidebar/95 text-xs text-secondary-foreground">
      <div className="mx-auto flex max-w-[92rem] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-1.5 sm:px-6 lg:px-10">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="hidden items-center gap-1.5 font-hud text-[11px] font-semibold tracking-widest uppercase text-primary md:inline-flex">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-void void-pulse"
            />
            Origin Cycles
          </span>
          {pills.map((pill) => (
            <Link
              key={pill.label}
              to="/cycles"
              search={(prev) => prev}
              className="inline-flex items-center gap-1.5 rounded border border-border/70 bg-card/70 px-2 py-0.5 transition-colors hover:border-primary/60 hover:text-foreground"
            >
              <CyclePhaseGlyph
                phase={pill.state}
                className={`size-3.5 shrink-0 ${pill.tone}`}
              />
              <span className="font-medium text-foreground">{pill.label}</span>
              <span className="capitalize text-muted-foreground">
                {pill.state}
              </span>
              <span className="tabular-nums text-primary">{pill.remaining}</span>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 tabular-nums text-muted-foreground sm:inline-flex">
            <span className="font-hud text-[11px] uppercase tracking-wider text-secondary-foreground">
              Daily UTC
            </span>
            <span className="text-foreground">{cycleKeys.dailyResetIn}</span>
            <span aria-hidden="true" className="text-border">
              |
            </span>
            <span className="font-hud text-[11px] uppercase tracking-wider text-secondary-foreground">
              Weekly
            </span>
            <span className="text-foreground">{cycleKeys.weeklyResetIn}</span>
          </span>

          <button
            type="button"
            onClick={() => void qc.invalidateQueries()}
            className="inline-flex min-h-6 cursor-pointer items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <RefreshCw className="size-3" aria-hidden="true" />
            <span>Sync</span>
          </button>

          <button
            type="button"
            onClick={() => togglePref('pauseMotion')}
            className="inline-flex min-h-6 cursor-pointer items-center gap-1 rounded border border-border bg-card px-2 py-0.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-primary/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {prefs.pauseMotion ? (
              <>
                <Play className="size-3" aria-hidden="true" />
                <span>Play motion</span>
              </>
            ) : (
              <>
                <Pause className="size-3" aria-hidden="true" />
                <span>Pause motion</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
