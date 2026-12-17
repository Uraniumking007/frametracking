import * as React from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { Star } from 'lucide-react'
import { RelicTierGlyph } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError, TrackerPage } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatTimeRemaining, useTime } from '@/hooks/use-time'
import { useDashboardPrefs } from '@/lib/store/dashboardPrefs'
import {
  matchesFissureWatch,
  useWatchlist,
} from '@/lib/store/watchlistStore'
import { sortFissuresByTier } from '@/lib/warframe/api'
import { validatePlatform } from '@/lib/warframe/platform'
import {
  useNormalFissures,
  useSteelPathFissures,
} from '@/lib/warframe/queries'
import type { Fissure } from '@/lib/warframe/types'

export const Route = createFileRoute('/fissures')({
  component: FissuresPage,
})

function FissuresPage() {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const normal = useNormalFissures(platform)
  const steel = useSteelPathFissures(platform)

  const [normalTier, setNormalTier] = React.useState<string>('All')
  const [steelTier, setSteelTier] = React.useState<string>('All')

  return (
    <TrackerPage title="Void Fissures">
      <Tabs defaultValue="normal" className="dark w-full">
        <TabsList>
          <TabsTrigger value="normal">
            Normal{' '}
            <Badge className="ml-2 border-void/40 bg-void/15 text-xs text-void">
              {normal.data?.length || 0}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="steel">
            Steel Path{' '}
            <Badge className="ml-2 border-steel/40 bg-steel/20 text-xs text-steel">
              {steel.data?.length || 0}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="normal" className="mt-4">
          {normal.isError && !normal.data ? (
            <TrackerLoadError
              subject="normal fissures"
              retry={() => void normal.refetch()}
            />
          ) : normal.isLoading ? (
            <FissuresSkeleton />
          ) : (
            <FissureSection
              data={normal.data || []}
              selectedTier={normalTier}
              onChangeTier={setNormalTier}
              isSteelPath={false}
            />
          )}
        </TabsContent>

        <TabsContent value="steel" className="mt-4">
          {steel.isError && !steel.data ? (
            <TrackerLoadError
              subject="Steel Path fissures"
              retry={() => void steel.refetch()}
            />
          ) : steel.isLoading ? (
            <FissuresSkeleton />
          ) : (
            <FissureSection
              data={steel.data || []}
              selectedTier={steelTier}
              onChangeTier={setSteelTier}
              isSteelPath
            />
          )}
        </TabsContent>
      </Tabs>
    </TrackerPage>
  )
}

function FissuresSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 8 }, (_, slot) => slot).map((i) => (
        <div
          key={i}
          className="flex items-center justify-between rounded-lg bg-secondary/30 p-3"
        >
          <Skeleton className="h-4 w-32 bg-secondary" />
          <Skeleton className="h-6 w-16 bg-secondary" />
        </div>
      ))}
    </div>
  )
}

function FissureSection({
  data,
  selectedTier,
  onChangeTier,
  isSteelPath,
}: {
  data: Fissure[]
  selectedTier: string
  onChangeTier: (t: string) => void
  isSteelPath: boolean
}) {
  const [mission, setMission] = React.useState('')
  const [order, setOrder] = React.useState('tier')
  const [watchedOnly, setWatchedOnly] = React.useState(false)
  const prefs = useDashboardPrefs()
  const watch = useWatchlist()
  const sorted = sortFissuresByTier(data, prefs.showOmniFirst)

  const missions = [
    ...new Set(
      sorted.map((f) => f.missionType).filter((m): m is string => Boolean(m)),
    ),
  ].sort()

  const activeMission = missions.includes(mission) ? mission : ''

  if (order === 'expiry') sorted.sort((a, b) => expiryMs(a) - expiryMs(b))

  const tiers = [
    'All',
    ...Array.from(new Set(sorted.map((f) => f.tier).filter(Boolean))),
  ]

  const activeTier = tiers.includes(selectedTier) ? selectedTier : 'All'

  const filtered = sorted.filter(
    (f) =>
      (activeTier === 'All' || f.tier === activeTier) &&
      (!activeMission || f.missionType === activeMission) &&
      (!watchedOnly || matchesFissureWatch(f, isSteelPath, watch)),
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Select
          value={activeMission || 'all'}
          onValueChange={(value) => setMission(value === 'all' ? '' : value)}
        >
          <SelectTrigger aria-label="Mission type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All missions</SelectItem>
            {missions.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={order} onValueChange={setOrder}>
          <SelectTrigger aria-label="Sort fissures">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tier">Relic tier</SelectItem>
            <SelectItem value="expiry">Expiring first</SelectItem>
          </SelectContent>
        </Select>

        <Button
          type="button"
          size="sm"
          aria-pressed={watchedOnly}
          variant={watchedOnly ? 'default' : 'outline'}
          onClick={() => setWatchedOnly((w) => !w)}
          className="gap-1.5"
        >
          <Star
            aria-hidden="true"
            className={`size-3.5 ${watchedOnly ? 'fill-current' : ''}`}
          />
          <span>Watched only</span>
        </Button>

        <div className="pill-balance">
          {tiers.map((t) => (
            <Button
              key={t}
              type="button"
              size="sm"
              aria-pressed={activeTier === t}
              onClick={() => onChangeTier(t)}
              variant={activeTier === t ? 'default' : 'secondary'}
              className={
                activeTier === t && isSteelPath
                  ? 'bg-steel text-background hover:bg-steel/90'
                  : ''
              }
            >
              {t !== 'All' && <RelicTierGlyph tier={t} className="size-3.5" />}
              <span>{t}</span>
            </Button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-border/80">
        {filtered.map((f, index) => (
          <FissureRow
            key={f.id ?? `fissure-${index}`}
            fissure={f}
            isSteelPath={isSteelPath}
            watched={matchesFissureWatch(f, isSteelPath, watch)}
          />
        ))}
        {filtered.length === 0 && (
          <div className="py-6 text-center text-muted-foreground">
            {data.length
              ? 'No matches for these filters'
              : 'No active fissures'}
          </div>
        )}
      </div>
    </div>
  )
}

function expiryMs(f: Fissure) {
  return Number(f.expiry) || Date.parse(String(f.expiry)) || Infinity
}

function FissureRow({
  fissure,
  isSteelPath,
  watched,
}: {
  fissure: Fissure
  isSteelPath: boolean
  watched: boolean
}) {
  const now = useTime()
  const remaining = formatTimeRemaining(String(fissure.expiry), now)

  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-2 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_auto_6rem] ${
        watched ? 'bg-primary/8' : ''
      }`}
    >
      <div className="flex min-w-0 items-center gap-2">
        <RelicTierGlyph tier={fissure.tier} className="size-4 shrink-0" />
        <span className="truncate text-sm font-medium text-foreground">
          {fissure.resolvedNodeLabel || fissure.node || 'Unknown Node'}
        </span>
        {watched && (
          <Badge
            variant="outline"
            className="shrink-0 border-primary/50 bg-primary/15 px-1.5 py-0 font-hud text-[10px] uppercase tracking-wider text-primary"
          >
            Watched
          </Badge>
        )}
      </div>
      <span className="col-start-1 row-start-2 text-xs text-muted-foreground sm:col-start-2 sm:row-start-1">
        {fissure.missionType || 'Unknown mission'}
      </span>
      <span
        className={`col-start-2 row-start-1 justify-self-end rounded px-2 py-0.5 text-xs sm:col-start-3 ${
          isSteelPath ? 'bg-steel/15 text-steel' : 'bg-void/15 text-void'
        }`}
      >
        {fissure.tier || 'Unknown'}
      </span>
      <span
        style={{
          color:
            expiryMs(fissure) - now.getTime() < 300_000
              ? 'var(--destructive-foreground)'
              : 'var(--secondary-foreground)',
        }}
        className="col-start-2 row-start-2 text-right text-xs tabular-nums sm:col-start-4 sm:row-start-1"
      >
        {remaining || fissure.timeLeft || '--'}
      </span>
    </div>
  )
}
