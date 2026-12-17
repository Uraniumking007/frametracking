import { useSearch } from '@tanstack/react-router'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import { resolveArchonShard } from '@/lib/helpers/archon'
import { resolveMissionType, safeText } from '@/lib/helpers/helpers'
import { validatePlatform } from '@/lib/warframe/platform'
import { useArchonHunt } from '@/lib/warframe/queries'
import type { ArchonHuntResponse, ArchonMission } from '@/lib/warframe/types'

export function ArchonCard({ full = false }: { full?: boolean }) {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const archon = useArchonHunt(platform)

  if (full && archon.isError && !archon.data) {
    return (
      <TrackerLoadError
        subject="the Archon Hunt"
        retry={() => void archon.refetch()}
      />
    )
  }

  const bossName = archon.data?.boss ? archon.data.boss.replaceAll('_', ' ') : ''
  const shard = bossName ? resolveArchonShard(bossName) : null

  return (
    <ExpandableCard
      cardId="archon"
      inline={full}
      href="/archon-hunt"
      title="Weekly Archon Hunt"
      expanded={
        <ArchonExpanded isLoading={archon.isLoading} data={archon.data} />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <FactionSigil
              faction="narmer"
              className="size-4 shrink-0 text-steel"
            />
            <h4 className="font-hud truncate text-sm font-semibold uppercase tracking-wider text-foreground">
              Archon Hunt
            </h4>
          </div>
          {shard && (
            <Badge variant="outline" className={`shrink-0 px-2 py-0 text-[11px] ${shard.tone}`}>
              {shard.shortLabel}
            </Badge>
          )}
        </div>

        <div className="p-4">
          {archon.isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
            </div>
          ) : (
            <div className="space-y-3">
              {bossName && (
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">{bossName}</span>
                  <span className="tabular-nums text-muted-foreground">
                    {archon.data?.eta || '--'}
                  </span>
                </div>
              )}
              <ArchonList missions={archon.data?.missions} limit={3} />
            </div>
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function ArchonExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: ArchonHuntResponse
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-48 bg-secondary" />
        <Skeleton className="h-12 w-full bg-secondary" />
        <Skeleton className="h-12 w-full bg-secondary" />
      </div>
    )
  }

  const bossName = data?.boss ? data.boss.replaceAll('_', ' ') : 'Weekly Hunt'
  const shard = data?.boss ? resolveArchonShard(data.boss) : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <FactionSigil faction="narmer" className="size-5 text-steel" />
          <h2 className="font-display text-xl font-semibold">{bossName}</h2>
          {shard && (
            <Badge variant="outline" className={shard.tone}>
              {shard.shortLabel}
            </Badge>
          )}
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          Resets in {data?.eta || '--'}
        </span>
      </div>
      <ArchonList missions={data?.missions} />
    </div>
  )
}

function ArchonList({
  missions,
  limit,
}: {
  missions?: ArchonMission[]
  limit?: number
}) {
  const list = Array.isArray(missions) ? missions : []
  const slice = limit !== undefined ? list.slice(0, limit) : list

  if (!slice.length) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        No active Archon Hunt missions
      </p>
    )
  }

  return (
    <div className="divide-y divide-border/70">
      {slice.map((m, i) => (
        <ArchonMissionItem key={m.node} mission={m} index={i} />
      ))}
    </div>
  )
}

function ArchonMissionItem({
  mission,
  index,
}: {
  mission: ArchonMission
  index: number
}) {
  const nodeLabel = mission.resolvedNodeLabel || mission.node || 'Unknown Node'
  const missionType = resolveMissionType(safeText(mission.missionType) || '')

  return (
    <div className="flex items-center justify-between gap-3 py-2.5">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-6 shrink-0 place-items-center rounded-full border border-steel/45 bg-steel/15 text-xs font-bold text-steel">
          {index + 1}
        </span>
        <div className="min-w-0">
          <div className="truncate text-sm font-medium text-foreground">
            {nodeLabel}
          </div>
          <div className="text-xs text-muted-foreground">Stage {index + 1}</div>
        </div>
      </div>
      <Badge
        variant="outline"
        className="shrink-0 border-steel/35 bg-steel/10 text-xs text-steel"
      >
        {missionType}
      </Badge>
    </div>
  )
}
