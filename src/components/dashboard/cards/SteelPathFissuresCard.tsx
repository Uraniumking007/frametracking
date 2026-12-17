import { useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { Star } from 'lucide-react'
import { RelicTierGlyph } from '@/components/artwork/WarframeSigils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import { useTimeRemaining } from '@/hooks/use-time'
import { useDashboardPrefs } from '@/lib/store/dashboardPrefs'
import {
  matchesFissureWatch,
  useWatchlist,
} from '@/lib/store/watchlistStore'
import { sortFissuresByTier } from '@/lib/warframe/api'
import { validatePlatform } from '@/lib/warframe/platform'
import { useSteelPathFissures } from '@/lib/warframe/queries'
import type { Fissure } from '@/lib/warframe/types'

export function SteelPathFissuresCard() {
  const prefs = useDashboardPrefs()
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const fissuresQuery = useSteelPathFissures(platform)

  const steelFissures = fissuresQuery.data
    ? sortFissuresByTier(fissuresQuery.data, prefs.showOmniFirst)
    : []

  const fissuresCount = steelFissures.length

  return (
    <ExpandableCard
      cardId="steel-fissures"
      href="/fissures"
      title={`Steel Path Void Fissures ${fissuresCount > 0 ? `(${fissuresCount})` : ''}`}
      expanded={
        <SteelPathFissuresExpanded
          isLoading={fissuresQuery.isLoading}
          data={fissuresQuery.data}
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
              Steel Path Fissures
            </h4>
          </div>
          <div className="flex items-center gap-1.5">
            {prefs.showOmniFirst && (
              <Badge
                variant="outline"
                className="border-purple-400/40 bg-purple-500/15 px-1.5 py-0 text-[11px] text-purple-200"
              >
                Omnia First
              </Badge>
            )}
            {fissuresCount > 0 && (
              <Badge
                variant="outline"
                className="border-steel/40 bg-steel/15 px-2 py-0 text-xs tabular-nums text-steel"
              >
                {fissuresCount}
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4">
          <SteelPathFissuresContent
            limit={5}
            isLoading={fissuresQuery.isLoading}
            data={fissuresQuery.data}
          />
        </div>
      </div>
    </ExpandableCard>
  )
}

function SteelPathFissuresContent({
  isLoading,
  data,
  limit,
}: {
  isLoading: boolean
  data?: Fissure[]
  limit?: number
}) {
  const prefs = useDashboardPrefs()
  const watch = useWatchlist()

  const steelFissures = data
    ? sortFissuresByTier(data, prefs.showOmniFirst)
    : []

  if (isLoading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: limit ?? 5 }, (_, slot) => slot).map((i) => (
          <div
            key={i}
            className="flex items-center justify-between rounded-md bg-secondary/30 p-2.5"
          >
            <Skeleton className="h-4 w-36 bg-secondary" />
            <Skeleton className="h-5 w-14 bg-secondary" />
          </div>
        ))}
      </div>
    )
  }

  const displayFissures = steelFissures.slice(0, limit)

  return (
    <div className="divide-y divide-border/70">
      {displayFissures.map((f, index) => (
        <SteelPathFissureItem
          key={f.id ?? `fissure-${index}`}
          fissure={f}
          compact
          watched={matchesFissureWatch(f, true, watch)}
        />
      ))}
      {steelFissures.length === 0 && (
        <p className="py-4 text-center text-sm text-muted-foreground">
          No active Steel Path fissures
        </p>
      )}
    </div>
  )
}

function SteelPathFissuresExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: Fissure[]
}) {
  const [selectedTier, setSelectedTier] = useState<string>('All')
  const prefs = useDashboardPrefs()
  const watch = useWatchlist()

  const steelFissures = data
    ? sortFissuresByTier(data, prefs.showOmniFirst)
    : []

  const availableTiers = [
    'All',
    ...Array.from(new Set(steelFissures.map((f) => f.tier).filter(Boolean))),
  ]

  const filteredFissures =
    selectedTier === 'All'
      ? steelFissures
      : steelFissures.filter((f) => f.tier === selectedTier)

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }, (_, slot) => slot).map((i) => (
          <Skeleton key={i} className="h-12 w-full bg-secondary" />
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="pill-balance rounded-lg border border-border bg-secondary/30 p-3">
        {availableTiers.map((tier) => (
          <Button
            key={tier}
            type="button"
            aria-pressed={selectedTier === tier}
            size="sm"
            variant={selectedTier === tier ? 'default' : 'secondary'}
            className={
              selectedTier === tier
                ? 'bg-steel text-background hover:bg-steel/90'
                : ''
            }
            onClick={() => setSelectedTier(tier)}
          >
            {tier !== 'All' && <RelicTierGlyph tier={tier} className="size-3.5" />}
            <span>{tier}</span>
          </Button>
        ))}
      </div>

      <div className="space-y-2">
        {filteredFissures.map((f, index) => (
          <SteelPathFissureItem
            key={f.id ?? `fissure-${index}`}
            fissure={f}
            compact={false}
            watched={matchesFissureWatch(f, true, watch)}
          />
        ))}
        {filteredFissures.length === 0 && (
          <div className="py-4 text-center text-muted-foreground">
            {selectedTier === 'All'
              ? 'No active Steel Path fissures'
              : `No ${selectedTier} fissures available`}
          </div>
        )}
      </div>
    </div>
  )
}

function SteelPathFissureItem({
  fissure,
  compact = false,
  watched = false,
}: {
  fissure: Fissure
  compact?: boolean
  watched?: boolean
}) {
  const timeRemaining = useTimeRemaining(String(fissure.expiry))

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-2 py-2.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <RelicTierGlyph
            tier={fissure.tier}
            className="size-4 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-medium text-foreground">
                {fissure.resolvedNodeLabel || fissure.node}
              </span>
              {watched && (
                <Star
                  aria-label="Matches watchlist"
                  className="size-3 shrink-0 fill-primary text-primary"
                />
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {fissure.missionType || 'Fissure'} · {fissure.tier}
            </p>
          </div>
        </div>
        <span className="shrink-0 text-xs font-medium tabular-nums text-steel">
          {timeRemaining || fissure.timeLeft || '--'}
        </span>
      </div>
    )
  }

  return (
    <div
      className={`rounded-lg border p-3 transition-colors ${
        watched
          ? 'border-primary/55 bg-primary/10'
          : 'border-steel/25 bg-steel/5 hover:bg-steel/10'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <RelicTierGlyph tier={fissure.tier} className="size-4 shrink-0" />
          <span className="truncate text-sm font-medium text-foreground">
            {fissure.resolvedNodeLabel || fissure.node}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {watched && (
            <Badge
              variant="outline"
              className="border-primary/50 bg-primary/15 px-1.5 py-0 text-[10px] font-hud uppercase tracking-wider text-primary"
            >
              Watched
            </Badge>
          )}
          <span className="rounded border border-steel/40 bg-steel/15 px-2 py-0.5 text-xs text-steel">
            {fissure.tier || 'Unknown'}
          </span>
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
        <span>{fissure.missionType || 'Steel Path Fissure'}</span>
        <span className="tabular-nums text-steel/90">
          {timeRemaining || fissure.timeLeft || '--'}
        </span>
      </div>
    </div>
  )
}
