import * as React from 'react'
import { useQuery } from '@tanstack/react-query'
import { formatDistance } from 'date-fns'
import { ShieldAlert } from 'lucide-react'
import { TrackerLoadError } from '@/components/TrackerPage'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import { useTime } from '@/hooks/use-time'
import {
  formatArbitrationLine,
  resolveNodeLabel,
  resolveNodeMeta,
} from '@/lib/helpers/helpers'
import { useArbitrationStore } from '@/lib/store/arbitrationStore'

const nodeResolutionCache = new Map<
  string,
  {
    label: string
    meta: { enemy?: string; type?: string }
    timestamp: number
  }
>()

async function getCachedNodeResolution(code: string) {
  const cached = nodeResolutionCache.get(code)

  if (cached && Date.now() - cached.timestamp < 5 * 60_000) {
    return cached
  }

  const [label, meta] = await Promise.all([
    resolveNodeLabel(code),
    resolveNodeMeta(code),
  ])

  const result = { label, meta, timestamp: Date.now() }

  nodeResolutionCache.set(code, result)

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
      cardId="arbitration"
      inline={full}
      href="/arbitration"
      title="Arbitration"
      expanded={
        <ArbitrationExpanded
          isLoading={isLoading}
          scheduleText={scheduleText || undefined}
        />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="size-4 text-void" aria-hidden="true" />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Arbitration
            </h4>
          </div>
          <span className="font-hud text-[11px] uppercase tracking-wider text-void">
            Vitus Alert
          </span>
        </div>

        <div className="p-4">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-12 w-full bg-secondary/50" />
              <Skeleton className="h-8 w-full bg-secondary/50" />
            </div>
          ) : (
            <ArbitrationContent scheduleText={scheduleText || undefined} />
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function useRotations(scheduleText: string | undefined, limit: number) {
  const { data } = useArbitrationStore()
  const now = useTime()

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
        code: code.trim(),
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
    enabled: Boolean(current) || upcoming.length > 0,
    staleTime: 300_000,
    queryFn: async () => {
      let line = ''

      if (current) {
        const resolved =
          current.label && current.meta
            ? { label: current.label, meta: current.meta }
            : await getCachedNodeResolution(current.code)

        line = formatArbitrationLine(
          resolved.meta.type,
          resolved.meta.enemy,
          resolved.label || current.code,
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
      ts,
      eta: formatDistance(new Date(ts), now, { addSuffix: true }),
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
      <div className="rounded-md border border-void/35 bg-void/10 px-3 py-2.5">
        <div className="font-hud text-[10px] uppercase tracking-widest text-void">
          Active Sector
        </div>
        <div className="mt-0.5 text-base font-semibold text-foreground">
          {line || 'Pending'}
        </div>
      </div>

      {next.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-hud text-[11px] uppercase tracking-wider text-muted-foreground">
            Upcoming Rotations
          </div>
          <div className="divide-y divide-border/70">
            {next.map((rotation) => (
              <div
                key={rotation.ts}
                className="flex items-center justify-between gap-2 py-2 text-sm"
              >
                <span className="truncate font-medium text-foreground">
                  {rotation.label}
                </span>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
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

const ArbitrationExpanded = React.memo(function ArbitrationExpanded({
  isLoading,
  scheduleText,
}: {
  isLoading: boolean
  scheduleText?: string
}) {
  const { line: current, next, loading } = useRotations(scheduleText, 12)

  if (!current && !next.length) {
    return isLoading || loading ? (
      <Skeleton className="h-24" />
    ) : (
      <p className="text-muted-foreground">No schedule available.</p>
    )
  }

  return (
    <div className="space-y-4">
      {current && (
        <div className="space-y-2">
          <div className="font-hud text-xs font-semibold uppercase tracking-wider text-void">
            Current Arbitration
          </div>
          <div className="border-l-2 border-void bg-void/10 p-4">
            <div className="text-lg font-semibold text-foreground">
              {current}
            </div>
          </div>
        </div>
      )}

      {next.length > 0 && (
        <div className="space-y-2">
          <div className="border-b border-border pb-2 font-hud text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Upcoming Rotations
          </div>
          <div className="divide-y divide-border/70">
            {next.map((rotation) => (
              <div
                key={rotation.ts}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="text-sm font-medium text-foreground">
                  {rotation.label}
                </span>
                <span className="text-xs tabular-nums text-muted-foreground">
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
