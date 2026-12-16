import { TrackerLoadError } from '@/components/TrackerPage'
import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { formatDistance } from 'date-fns'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { useTime } from '@/hooks/use-time'
import {
  resolveNodeLabel,
  resolveNodeMeta,
  formatArbitrationLine,
} from '@/lib/helpers/helpers'
import { useArbitrationStore } from '@/lib/store/arbitrationStore'

// Cache for node resolution results
const nodeResolutionCache = new Map<
  string,
  {
    label: string
    meta: { enemy?: string; type?: string }
    timestamp: number
  }
>()

// Helper function to get cached node resolution
async function getCachedNodeResolution(code: string) {
  const cacheKey = code
  const cached = nodeResolutionCache.get(cacheKey)

  // Cache for 5 minutes
  if (cached && Date.now() - cached.timestamp < 5 * 60_000) {
    return cached
  }

  const [label, meta] = await Promise.all([
    resolveNodeLabel(code),
    resolveNodeMeta(code),
  ])

  const result = { label, meta, timestamp: Date.now() }
  nodeResolutionCache.set(cacheKey, result)

  return result
}

export function ArbitrationCard({ full = false }: { full?: boolean }) {
  const arbitrationStore = useArbitrationStore()
  const { data, isLoading } = arbitrationStore

  const scheduleText = data.scheduleText

  if (full && data.error && !scheduleText) {
    return (
      <TrackerLoadError
        subject="the Arbitration schedule"
        retry={() => void arbitrationStore.refreshSchedule()}
      />
    )
  }

  return (
    <ExpandableCard
      inline={full}
      title="Arbitration"
      expanded={
        <ArbitrationExpanded
          isLoading={isLoading}
          scheduleText={scheduleText || undefined}
        />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="relative">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2 h-2 bg-orange-300 rounded-full animate-ping opacity-30"></div>
            </div>
            <span className="text-sm font-medium">Arbitration</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-3">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-5 w-3/4 bg-secondary/50" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 bg-secondary/50" />
                <Skeleton className="h-6 w-24 bg-secondary/50" />
              </div>
            </div>
          ) : (
            <ArbitrationContent scheduleText={scheduleText || undefined} />
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  )
}

function useRotations(scheduleText: string | undefined, limit: number) {
  const { data } = useArbitrationStore()
  const now = useTime()

  // Use store's parsed rotations if available, otherwise parse from scheduleText
  const rotations = React.useMemo(() => {
    if (data.parsedRotations.length > 0) {
      return data.parsedRotations
    }

    if (!scheduleText) return []

    return scheduleText
      .split('\n')
      .filter(Boolean)
      .map((r) => r.split(','))
      .map(([tsStr, code = '']) => ({
        ts: Number(tsStr) * 1000,
        code: code.trim() || '',
        label: undefined,
        meta: undefined,
      }))
      .filter((x) => Number.isFinite(x.ts) && x.code)
      .sort((a, b) => a.ts - b.ts)
  }, [data.parsedRotations, scheduleText])

  const current = rotations.filter((r) => r.ts <= now.getTime()).pop()
  const upcoming = rotations.filter((r) => r.ts > now.getTime()).slice(0, limit)

  const result = useQuery({
    queryKey: ['arbitration-labels', current, upcoming],
    enabled: !!current || upcoming.length > 0,
    staleTime: 300_000,
    queryFn: async () => {
      let line = ''

      if (current) {
        const { label, meta } =
          current.label && current.meta
            ? current
            : await getCachedNodeResolution(current.code)

        line = formatArbitrationLine(
          meta?.type,
          meta?.enemy,
          label ?? current.code,
        )
      }

      const next = await Promise.all(
        upcoming.map(async (r) => ({
          ts: r.ts,
          label: r.label || (await getCachedNodeResolution(r.code)).label,
        })),
      )

      return { line, next }
    },
  })

  return {
    line: result.data?.line ?? '',
    loading: result.isLoading,
    next: (result.data?.next ?? []).map(({ ts, label }) => ({
      label,
      ts, eta: formatDistance(new Date(ts), now, { addSuffix: true }),
    })),
  }
}

const ArbitrationContent = React.memo(function ArbitrationContent({
  scheduleText,
}: {
  scheduleText?: string
}) {
  const { line, next } = useRotations(scheduleText, 3)

  return (
    <div className="space-y-3">
      <div className="bg-secondary/30 rounded-lg p-2 border border-border">
        <div className="text-xl font-semibold text-foreground leading-relaxed">
          {line || '—'}
        </div>
      </div>

      {!!next.length && <ArbitrationRotations next={next} />}
    </div>
  )
})

function ArbitrationRotations({
  next,
}: {
  next: { ts: number; label: string; eta: string }[]
}) {
  return (
    <div className="space-y-1.5">
      <div className="text-xs font-medium text-secondary-foreground uppercase tracking-wide">
        Upcoming Rotations
      </div>
      <div className="space-y-1.5">
        {next.map((rotation) => (
          <div
            key={rotation.ts}
            className="flex items-center justify-between p-2 rounded-lg bg-secondary/20 border border-border/20 hover:bg-secondary/30 transition-colors"
          >
            <span className="text-sm text-foreground font-medium">
              {rotation.label}
            </span>
            {rotation.eta && (
              <span className="text-sm tabular-nums text-muted-foreground-md">
                {rotation.eta}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

const ArbitrationExpanded = React.memo(function ArbitrationExpanded({
  isLoading,
  scheduleText,
}: {
  isLoading: boolean
  scheduleText?: string
}) {
  const { line: current, next, loading } = useRotations(scheduleText, 12)

  if (!current && !next.length)
    return isLoading || loading ? (
      <Skeleton className="h-24" />
    ) : (
      <p className="text-muted-foreground">No schedule available.</p>
    )

  return (
    <div className="space-y-4">
      {current && (
        <div className="space-y-3">
          <div className="text-sm font-medium text-foreground border-b border-border pb-2">
            Current Arbitration
          </div>
          <div className="border-l-2 border-primary bg-card p-5">
            <div className="text-xl font-semibold text-foreground leading-relaxed">
              {current}
            </div>
          </div>
        </div>
      )}

      {!!next.length && (
        <div className="space-y-3">
          <div className="text-sm font-medium text-foreground border-b border-border pb-2">
            Upcoming rotations
          </div>
          <div className="grid divide-y">
            {next.map((rotation) => (
              <div
                key={rotation.ts}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="text-sm text-foreground">
                  {rotation.label}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">
                  {rotation.eta}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
})
