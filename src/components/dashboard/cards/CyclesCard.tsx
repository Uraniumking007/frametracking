import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'
import { CyclePhaseGlyph } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { useHydrated } from '@/hooks/use-hydrated'
import { useTime, useTimeRemaining } from '@/hooks/use-time'
import { fetchCycles, type Platform } from '@/lib/warframe/api'
import { validatePlatform } from '@/lib/warframe/platform'
import type { CyclesResponse } from '@/lib/warframe/types'

export function CyclesCard({ full = false }: { full?: boolean }) {
  const isClient = useHydrated()

  if (!isClient) {
    return (
      <ExpandableCard
        cardId="cycles"
        inline={full}
        href="/cycles"
        title="Open World Cycles"
      >
        <div className="space-y-3 p-4">
          <Skeleton className="h-5 w-40 bg-secondary" />
          <Skeleton className="h-12 w-full bg-secondary" />
          <Skeleton className="h-12 w-full bg-secondary" />
        </div>
      </ExpandableCard>
    )
  }

  return <CyclesCardClient full={full} />
}

function CyclesCardClient({ full }: { full: boolean }) {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const cycles = useQuery({
    queryKey: ['wf', platform, 'cycles'],
    queryFn: () => fetchCycles(platform),
    staleTime: 15_000,
    refetchInterval: 15_000,
  })

  if (full && cycles.isError && !cycles.data) {
    return (
      <TrackerLoadError
        subject="world cycles"
        retry={() => void cycles.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="cycles"
      inline={full}
      href="/cycles"
      title="Open World Cycles"
      expanded={
        <CyclesExpanded
          isLoading={cycles.isLoading}
          data={cycles.data}
          platform={platform}
        />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-primary void-pulse"
            />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Open World Cycles
            </h4>
          </div>
          <span className="font-hud text-[11px] uppercase tracking-wider text-muted-foreground">
            Horologium
          </span>
        </div>

        <div className="p-4">
          {cycles.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full bg-secondary" />
              <Skeleton className="h-12 w-full bg-secondary" />
              <Skeleton className="h-12 w-full bg-secondary" />
            </div>
          ) : (
            <CyclesList data={cycles.data} platform={platform} />
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function CyclesExpanded({
  isLoading,
  data,
  platform,
}: {
  isLoading: boolean
  data?: CyclesResponse
  platform: Platform
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-14 w-full bg-secondary" />
        <Skeleton className="h-14 w-full bg-secondary" />
      </div>
    )
  }

  return <CyclesList data={data} platform={platform} />
}

function CyclesList({
  data,
  platform,
}: {
  data?: CyclesResponse
  platform: Platform
}) {
  const qc = useQueryClient()
  const vallisTimeLeft = useTimeRemaining(data?.vallis.expiry)
  const cetusTimeLeft = useTimeRemaining(data?.cetus.expiry)
  const cambionTimeLeft = useTimeRemaining(data?.cambion.expiry)

  const cycleExpired = [
    vallisTimeLeft,
    cetusTimeLeft,
    cambionTimeLeft,
  ].includes('0m 0s')

  useEffect(() => {
    if (cycleExpired)
      void qc.invalidateQueries({ queryKey: ['wf', platform, 'cycles'] })
  }, [cycleExpired, platform, qc])

  return (
    <div className="divide-y divide-border/70">
      <CycleRow
        toneClass={
          data?.cetus.state === 'night' ? 'text-void' : 'text-primary'
        }
        title="Cetus (Earth)"
        expiry={data?.cetus.expiry}
        state={data?.cetus.state}
        timeLeft={cetusTimeLeft || data?.cetus.timeLeft}
      />
      <CycleRow
        toneClass={
          data?.vallis.state === 'warm' ? 'text-steel' : 'text-void'
        }
        title="Orb Vallis (Venus)"
        expiry={data?.vallis.expiry}
        state={data?.vallis.state}
        timeLeft={vallisTimeLeft || data?.vallis.timeLeft}
      />
      <CycleRow
        toneClass={
          data?.cambion.state === 'fass' ? 'text-steel' : 'text-primary'
        }
        title="Cambion Drift (Deimos)"
        expiry={data?.cambion.expiry}
        state={data?.cambion.state}
        timeLeft={cambionTimeLeft || data?.cambion.timeLeft}
      />
    </div>
  )
}

const phaseMap = new Map<string, [number, string]>([
  ['day', [6000, 'Night']],
  ['night', [3000, 'Day']],
  ['warm', [400, 'Cold']],
  ['cold', [1200, 'Warm']],
  ['fass', [1800, 'Vome']],
  ['vome', [1800, 'Fass']],
])

function CycleRow({
  expiry,
  toneClass,
  title,
  state,
  timeLeft,
}: {
  expiry?: string
  toneClass: string
  title: string
  state?: string
  timeLeft?: string
}) {
  const phase = state ? phaseMap.get(state) : undefined
  const left = Date.parse(expiry ?? '') - useTime().getTime()

  const progress =
    phase && Number.isFinite(left)
      ? Math.min(100, Math.max(0, 100 - left / (phase[0] * 10)))
      : null

  return (
    <div className="space-y-2 py-3 first:pt-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
          <CyclePhaseGlyph
            phase={state}
            className={`size-4 shrink-0 ${toneClass}`}
          />
          <span>{title}</span>
        </h3>
        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="border-border bg-background/60 px-2 py-0 text-xs capitalize text-foreground"
          >
            {state || 'Unknown'}
          </Badge>
          <span className="text-xs font-semibold tabular-nums text-primary">
            {timeLeft || '--'}
          </span>
        </div>
      </div>
      {progress !== null && (
        <Progress
          aria-label={`${title} phase elapsed`}
          value={progress}
          className="h-1.5"
        />
      )}
      {phase && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Active phase</span>
          <span>Next · {phase[1]}</span>
        </div>
      )}
    </div>
  )
}
