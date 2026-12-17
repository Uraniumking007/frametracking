import { useQuery } from '@tanstack/react-query'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import type { SteelPathIncursion } from '@/server/warframe/spIncursions'

const factionColors = new Map<string, string>([
  ['grineer', 'border-red-400/35 bg-red-500/15 text-destructive-foreground'],
  ['corpus', 'border-void/35 bg-void/15 text-void'],
  ['infested', 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'],
  ['orokin', 'border-primary/40 bg-primary/15 text-primary'],
  ['narmer', 'border-steel/40 bg-steel/15 text-steel'],
  ['crossfire', 'border-amber-400/35 bg-amber-500/15 text-amber-300'],
])

const defaultFactionColor =
  'border-border bg-secondary/40 text-secondary-foreground'

function getFactionColor(factionLabel: string): string {
  return (
    factionColors.get(factionLabel.toLowerCase()) ?? defaultFactionColor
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
    staleTime: 15 * 60_000,
  })

  const data = spIncursions.data ?? []
  const activeIncursionsCount = data.length || 0

  if (full && spIncursions.isError && !spIncursions.data) {
    return (
      <TrackerLoadError
        subject="Steel Path incursions"
        retry={() => void spIncursions.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="incursions"
      inline={full}
      href="/bounties"
      title={`Steel Path Incursions ${activeIncursionsCount > 0 ? `(${activeIncursionsCount})` : ''}`}
      expanded={
        <IncursionsExpanded isLoading={spIncursions.isLoading} data={data} />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-steel"
            />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Steel Path Incursions
            </h4>
          </div>
          <Badge
            variant="outline"
            className="border-steel/40 bg-steel/15 px-2 py-0 text-xs text-steel"
          >
            +5 Essence
          </Badge>
        </div>

        <div className="p-4">
          {spIncursions.isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
            </div>
          ) : data.length > 0 ? (
            <IncursionsList data={data} limit={full ? undefined : 5} />
          ) : (
            <div className="py-4 text-center text-sm text-muted-foreground">
              No active Steel Path incursions
            </div>
          )}
        </div>
      </div>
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
        <Skeleton className="h-12 w-full bg-secondary" />
        <Skeleton className="h-12 w-full bg-secondary" />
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
    <div className="divide-y divide-border/70">
      {displayData.map((incursion) => {
        const factionColor = getFactionColor(incursion.factionLabel)

        return (
          <div
            key={incursion.code}
            className="flex items-center justify-between gap-3 py-2.5"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <FactionSigil
                faction={incursion.factionLabel}
                className="size-4 shrink-0 text-primary"
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-foreground">
                  {incursion.label}
                </div>
                <div className="text-xs text-muted-foreground">
                  {incursion.missionType || 'Steel Path Incursion'}
                </div>
              </div>
            </div>
            <Badge
              variant="outline"
              className={`shrink-0 text-xs ${factionColor}`}
            >
              {incursion.factionLabel || 'Unknown'}
            </Badge>
          </div>
        )
      })}
    </div>
  )
}
