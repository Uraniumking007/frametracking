import { useSearch } from '@tanstack/react-router'
import { Star } from 'lucide-react'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { matchesKeywordWatch, useWatchlist } from '@/lib/store/watchlistStore'
import { validatePlatform } from '@/lib/warframe/platform'
import { useInvasions } from '@/lib/warframe/queries'
import type { Invasion } from '@/lib/warframe/types'

export function InvasionsCard({ full = false }: { full?: boolean }) {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const invasions = useInvasions(platform)

  const activeCount = (invasions.data ?? []).filter(
    (inv) => !inv.Completed,
  ).length

  if (full && invasions.isError && !invasions.data) {
    return (
      <TrackerLoadError
        subject="invasions"
        retry={() => void invasions.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="invasions"
      inline={full}
      href="/invasions"
      title={`Faction Invasions ${activeCount > 0 ? `(${activeCount})` : ''}`}
      expanded={
        <InvasionsExpanded
          isLoading={invasions.isLoading}
          data={invasions.data}
        />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-steel void-pulse"
            />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Ongoing Invasions
            </h4>
          </div>
          {activeCount > 0 && (
            <Badge
              variant="outline"
              className="border-steel/40 bg-steel/15 px-2 py-0 text-xs tabular-nums text-steel"
            >
              {activeCount} active
            </Badge>
          )}
        </div>

        <div className="p-4">
          {invasions.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-14 w-full bg-secondary" />
              <Skeleton className="h-14 w-full bg-secondary" />
            </div>
          ) : (
            <InvasionsList items={invasions.data} limit={3} />
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function InvasionsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: Invasion[]
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-14 w-full bg-secondary" />
        <Skeleton className="h-14 w-full bg-secondary" />
      </div>
    )
  }

  return <InvasionsList items={data} />
}

function InvasionsList({
  items,
  limit,
}: {
  items?: Invasion[]
  limit?: number
}) {
  const watch = useWatchlist()
  const rows = items ?? []

  if (!rows.length) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        No active invasions.
      </p>
    )
  }

  const slice = limit !== undefined ? rows.slice(0, limit) : rows

  return (
    <div className="divide-y divide-border/70">
      {slice.map((inv, index) => {
        let percent: number | undefined
        const count = Number(inv.Count ?? 0)
        const goal = Number(inv.Goal ?? 0)

        if (Number.isFinite(count) && Number.isFinite(goal) && goal > 0) {
          percent = Math.max(
            0,
            Math.min(100, Math.round((Math.abs(count) / goal) * 100)),
          )
        }

        const watchText = [
          inv.resolvedNodeLabel,
          inv.resolvedRewardText,
          inv.attackerRewardText,
          inv.defenderRewardText,
        ]
          .filter(Boolean)
          .join(' ')

        const matchedKeyword = matchesKeywordWatch(watchText, watch.keywords)

        return (
          <div
            key={inv._id?.$oid ?? inv.id ?? `invasion-${index}`}
            className="space-y-2.5 py-3.5 first:pt-0 last:pb-0"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate text-sm font-semibold text-foreground">
                  {inv.resolvedNodeLabel || String(inv.Node || inv.node || '')}
                </span>
                {matchedKeyword && (
                  <Badge
                    variant="outline"
                    className="shrink-0 border-primary/50 bg-primary/15 px-1.5 py-0 font-hud text-[10px] uppercase tracking-wider text-primary"
                  >
                    <Star
                      aria-hidden="true"
                      className="size-2.5 fill-primary text-primary"
                    />
                    {matchedKeyword}
                  </Badge>
                )}
              </div>
              <Badge
                variant="outline"
                className={`text-xs ${
                  inv.Completed
                    ? 'border-border bg-secondary/40 text-muted-foreground'
                    : 'border-steel/40 bg-steel/15 text-steel'
                }`}
              >
                {inv.Completed ? 'Completed' : 'Active'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex items-start gap-2 rounded border border-border/70 bg-background/45 p-2">
                <FactionSigil
                  faction={inv.resolvedAttackerFaction}
                  className="mt-0.5 size-4 shrink-0 text-void"
                />
                <div className="min-w-0">
                  <p className="text-muted-foreground">
                    {inv.resolvedAttackerFaction || 'Attacker'}
                  </p>
                  <p className="font-medium text-void">
                    {inv.attackerRewardText || 'No reward'}
                  </p>
                </div>
              </div>

              <div className="flex items-start justify-end gap-2 rounded border border-border/70 bg-background/45 p-2 text-right">
                <div className="min-w-0">
                  <p className="text-muted-foreground">
                    {inv.resolvedDefenderFaction || 'Defender'}
                  </p>
                  <p className="font-medium text-primary">
                    {inv.defenderRewardText || 'No reward'}
                  </p>
                </div>
                <FactionSigil
                  faction={inv.resolvedDefenderFaction}
                  className="mt-0.5 size-4 shrink-0 text-primary"
                />
              </div>
            </div>

            {percent !== undefined && (
              <div>
                <Progress
                  value={percent}
                  aria-label="Invasion progress"
                  className="h-1.5"
                />
                <div className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
                  <span>Contested control</span>
                  <span>
                    {percent}% ({inv.Count || 0}/{inv.Goal || 0})
                  </span>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
