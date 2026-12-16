import { TrackerLoadError } from '@/components/TrackerPage'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { SteelPathIncursion } from '@/server/warframe/spIncursions'
import { useQuery } from '@tanstack/react-query'

// Faction color mapping for visual indicators
const factionColors = {
  grineer: 'bg-red-500/20 text-destructive-foreground border-red-400/30',
  corpus: 'bg-primary/20 text-primary border-primary/30',
  infested: 'bg-green-500/20 text-green-300 border-green-400/30',
  orokin: 'bg-purple-500/20 text-purple-300 border-purple-400/30',
  narmer: 'bg-steel/20 text-steel border-steel/30',
  crossfire: 'bg-yellow-500/20 text-yellow-300 border-yellow-400/30',
} as const

// Default color for unknown factions
const defaultFactionColor = 'bg-slate-500/20 text-secondary-foreground border-border'

function getFactionColor(factionLabel: string): string {
  const normalizedFaction = factionLabel.toLowerCase()

  return (
    new Map(Object.entries(factionColors)).get(normalizedFaction) ||
    defaultFactionColor
  )
}

async function fetchSpIncursions(): Promise<SteelPathIncursion[]> {
  const res = await fetch('/api/warframe/sp-incursions-today')

  if (!res.ok) throw new Error('Failed to fetch SP incursions')

  return res.json()
}

export function SteelPathIncursionsCard({ full = false }: { full?: boolean }) {
  const spIncursions = useQuery({
    queryKey: ['browse', 'sp-incursions-today'],
    queryFn: fetchSpIncursions,
    staleTime: 15 * 60_000, // 15 minutes - SP incursions change daily
  })

  const data = spIncursions.data ?? []
  // Count active incursions for collapsed view
  const activeIncursionsCount = data.length || 0

  if (full && spIncursions.isError && !spIncursions.data) {
    return <TrackerLoadError subject="Steel Path incursions" retry={() => void spIncursions.refetch()} />
  }

  return (
    <ExpandableCard inline={full}
      title={`Steel Path Incursions ${activeIncursionsCount > 0 ? `(${activeIncursionsCount})` : ''}`}
      expanded={
        <IncursionsExpanded isLoading={spIncursions.isLoading} data={data} />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
            Steel Path Incursions
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          {spIncursions.isLoading ? (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 bg-secondary" />
                <Skeleton className="h-6 w-24 bg-secondary" />
                <Skeleton className="h-6 w-20 bg-secondary" />
              </div>
            </div>
          ) : spIncursions.data && spIncursions.data.length > 0 ? (
            <IncursionsList
              data={spIncursions.data}
              limit={full ? undefined : 3}
            />
          ) : (
            <div className="text-muted-foreground text-sm text-center py-4">
              <div className="text-muted-foreground text-sm mb-2">
                No active incursions
              </div>
              <div className="text-muted-foreground text-xs">
                Check back later for new Steel Path activities
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  )
}

function IncursionsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: SteelPathIncursion[]
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 bg-secondary" />
          <Skeleton className="h-6 w-24 bg-secondary" />
          <Skeleton className="h-6 w-28 bg-secondary" />
        </div>
      </div>
    )
  }

  if (!data || data.length === 0) return null

  return <IncursionsList data={data} />
}

function IncursionsList({
  data,
  limit,
}: {
  data: SteelPathIncursion[]
  limit?: number
}) {
  const displayData = limit ? data.slice(0, limit) : data

  return (
    <div className="space-y-3">
      {displayData.map((incursion) => {
        const factionColor = getFactionColor(incursion.factionLabel)

        return (
          <div
            key={incursion.code}
            className="p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors border border-border"
          >
            <div className="flex items-center justify-center gap-3">
              <div className="flex-1">
                <div className="text-sm font-medium text-foreground">
                  {incursion.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {incursion.missionType || 'Steel Path Incursion'}
                </div>
              </div>
              <Badge variant="secondary" className={`${factionColor} text-xs`}>
                {incursion.factionLabel || 'Unknown'}
              </Badge>
            </div>
          </div>
        )
      })}
    </div>
  )
}

