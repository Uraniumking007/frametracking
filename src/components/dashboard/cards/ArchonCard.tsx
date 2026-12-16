import { validatePlatform } from '@/lib/warframe/platform'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ExpandableCard } from '@/components/ui/expandable-card'
import {
  safeText,
  resolveMissionType,
} from '@/lib/helpers/helpers'
import { fetchArchonHunt } from '@/lib/warframe/api'
import { useQuery } from '@tanstack/react-query'
import { useSearch } from '@tanstack/react-router'

export function ArchonCard({ full = false }: { full?: boolean }) {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const archon = useQuery({
    queryKey: ['wf', platform, 'archonHunt'],
    queryFn: () => fetchArchonHunt(platform),
    staleTime: 15 * 60_000, // 15 minutes - archon hunt changes weekly
  })

  return (
    <ExpandableCard
      title="Weekly Archon Hunt"
      expanded={
        <ArchonExpanded isLoading={archon.isLoading} data={archon.data} />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="w-2 h-2 bg-indigo-400 rounded-full"></div>
            Weekly Archon Hunt
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          {archon.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4 bg-secondary" />
              <Skeleton className="h-4 w-2/3 bg-secondary" />
              <Skeleton className="h-4 w-1/2 bg-secondary" />
            </div>
          ) : full ? (
            <ArchonExpanded isLoading={false} data={archon.data} />
          ) : (
            <ArchonList missions={archon.data?.missions} limit={3} />
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  )
}

function ArchonExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: any
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-4 w-3/4 bg-secondary" />
        <Skeleton className="h-4 w-2/3 bg-secondary" />
        <Skeleton className="h-4 w-1/2 bg-secondary" />
      </div>
    )
  }

  return <ArchonList missions={data?.missions} />
}

function ArchonList({ missions, limit }: { missions?: any[]; limit?: number }) {
  const list = Array.isArray(missions) ? missions : []
  const slice = limit !== undefined ? list.slice(0, limit) : list

  return (
    <div className="space-y-3">
      {slice.map((m: any, i: number) => (
        <ArchonMissionItem key={m.node} mission={m} index={i} />
      ))}
    </div>
  )
}

function ArchonMissionItem({
  mission,
  index,
}: {
  mission: any
  index: number
}) {
  const nodeLabel = mission.resolvedNodeLabel || mission.node || 'Unknown Node'

  return (
    <div className="p-3 rounded-lg mr-6 bg-secondary/30 hover:bg-secondary/50 transition-colors border border-border">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm font-medium text-foreground">
          Mission {index + 1}
        </span>
        <Badge
          variant="secondary"
          className="bg-indigo-500/20 text-indigo-300 border-indigo-400/30 text-xs"
        >
          {resolveMissionType(safeText(mission.missionType) || '')}
        </Badge>
      </div>
      <div className="text-sm text-secondary-foreground">{nodeLabel}</div>
    </div>
  )
}

