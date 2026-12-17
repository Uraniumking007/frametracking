import { createFileRoute, useSearch } from '@tanstack/react-router'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError, TrackerPage } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { resolveArchonShard } from '@/lib/helpers/archon'
import { resolveMissionType, safeText } from '@/lib/helpers/helpers'
import { validatePlatform } from '@/lib/warframe/platform'
import { useArchonHunt } from '@/lib/warframe/queries'
import type {
  ArchonHuntResponse,
  ArchonMission,
} from './api/warframe/archonHunt'

export const Route = createFileRoute('/archon-hunt')({
  component: ArchonHuntPage,
})

function ArchonHuntPage() {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const archon = useArchonHunt(platform)

  return (
    <TrackerPage title="Archon Hunt">
      <div className="space-y-4">
        {archon.isError && !archon.data ? (
          <TrackerLoadError
            subject="the Archon Hunt"
            retry={() => void archon.refetch()}
          />
        ) : archon.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-6 w-3/4 bg-secondary" />
            <Skeleton className="h-12 w-full bg-secondary" />
            <Skeleton className="h-12 w-full bg-secondary" />
          </div>
        ) : (
          <ArchonHuntSteps data={archon.data} />
        )}
      </div>
    </TrackerPage>
  )
}

function ArchonHuntSteps({ data }: { data?: ArchonHuntResponse }) {
  const missions: ArchonMission[] = Array.isArray(data?.missions)
    ? data.missions
    : []

  if (!missions.length) {
    return (
      <div className="text-sm text-muted-foreground">
        No Archon Hunt available.
      </div>
    )
  }

  const bossName = data?.boss.replaceAll('_', ' ') || 'Archon'
  const shard = resolveArchonShard(bossName)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <FactionSigil faction="narmer" className="size-5 text-steel" />
          <h2 className="font-display text-xl font-semibold">
            {bossName} · Weekly Hunt
          </h2>
          <Badge variant="outline" className={shard.tone}>
            {shard.label}
          </Badge>
        </div>
        <p className="text-sm tabular-nums text-muted-foreground">
          Resets in {data?.eta || '--'}
        </p>
      </div>

      <div className="mission-steps">
        {missions.map((m, i) => (
          <MissionStep key={m.node} mission={m} index={i} />
        ))}
      </div>

      <p className="border-t border-border pt-4 text-sm text-muted-foreground">
        Weekly reward · Guaranteed {shard.label} (Tauforged chance increases on
        unrewarded hunts) plus a random hunt drop.
      </p>
    </div>
  )
}

function MissionStep({
  mission,
  index,
}: {
  mission: ArchonMission
  index: number
}) {
  const nodeLabel = mission.resolvedNodeLabel || mission.node || 'Unknown Node'
  const missionType = resolveMissionType(safeText(mission.missionType) || '')

  return (
    <div className="flex items-start gap-4">
      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-steel bg-steel/15 text-sm font-semibold text-steel">
        {index + 1}
      </span>
      <div>
        <h3 className="font-medium text-foreground">{missionType}</h3>
        <p className="text-sm text-muted-foreground">{nodeLabel}</p>
      </div>
    </div>
  )
}
