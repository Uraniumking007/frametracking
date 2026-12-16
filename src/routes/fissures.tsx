import { TrackerPage, TrackerLoadError } from '@/components/TrackerPage'
import * as React from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { fetchFissures, sortFissuresByTier, Platform } from '@/lib/warframe/api'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { useTimeRemaining } from '@/hooks/use-time'

export const Route = createFileRoute('/fissures')({
  component: FissuresPage,
})

function FissuresPage() {
  const search = useSearch({ strict: false }) as { platform?: Platform }
  const platform = (search.platform ?? 'pc') as Platform
  const normal = useQuery({
    queryKey: ['wf', platform, 'normalFissures'],
    queryFn: () => fetchFissures(platform, 'normal'),
    staleTime: 45_000,
  })
  const steel = useQuery({
    queryKey: ['wf', platform, 'steelPathFissures'],
    queryFn: () => fetchFissures(platform, 'steelPath'),
    staleTime: 45_000,
  })
  const [normalTier, setNormalTier] = React.useState<string>('All')
  const [steelTier, setSteelTier] = React.useState<string>('All')

  return (
    <TrackerPage title="Void Fissures">
    <Tabs defaultValue="normal" className="w-full">
      <TabsList>
        <TabsTrigger value="normal">
          Normal{' '}
          <Badge className="ml-2 bg-blue-500/20 text-blue-200 border-blue-400/40 text-xs">
            {normal.data?.length || 0}
          </Badge>
        </TabsTrigger>
        <TabsTrigger value="steel">
          Steel Path{' '}
          <Badge className="ml-2 bg-orange-500/20 text-orange-200 border-orange-400/40 text-xs">
            {steel.data?.length || 0}
          </Badge>
        </TabsTrigger>
      </TabsList>
      <TabsContent value="normal" className="mt-4">
        {normal.isError && !normal.data ? (
          <TrackerLoadError subject="normal fissures" retry={() => void normal.refetch()} />
        ) : normal.isLoading ? (
          <FissuresSkeleton />
        ) : (
          <FissureSection
            data={normal.data || []}
            selectedTier={normalTier}
            onChangeTier={setNormalTier}
            color="blue"
          />
        )}
      </TabsContent>
      <TabsContent value="steel" className="mt-4">
        {steel.isError && !steel.data ? (
          <TrackerLoadError subject="Steel Path fissures" retry={() => void steel.refetch()} />
        ) : steel.isLoading ? (
          <FissuresSkeleton />
        ) : (
          <FissureSection
            data={steel.data || []}
            selectedTier={steelTier}
            onChangeTier={setSteelTier}
            color="orange"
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
      {[...Array(8)].map((_, i) => (
        <div
          key={i}
          className="flex items-center justify-between p-3 rounded-lg bg-slate-700/30"
        >
          <Skeleton className="h-4 w-32 bg-slate-700" />
          <Skeleton className="h-6 w-16 bg-slate-700" />
        </div>
      ))}
    </div>
  )
}

function FissureSection({
  data,
  selectedTier,
  onChangeTier,
  color,
}: {
  data: any[]
  selectedTier: string
  onChangeTier: (t: string) => void
  color: 'blue' | 'orange'
}) {
  const sorted = sortFissuresByTier(data, false)
  const tiers = [
    'All',
    ...Array.from(new Set(sorted.map((f) => f.tier).filter(Boolean))),
  ]
  const activeTier = tiers.includes(selectedTier) ? selectedTier : 'All'
  const filtered =
    activeTier === 'All'
      ? sorted
      : sorted.filter((f) => f.tier === activeTier)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-300">Filter by Relic Tier:</span>
        <div className="flex flex-wrap gap-2">
          {tiers.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={activeTier === t}
              onClick={() => onChangeTier(t)}
              className={`px-3 py-1 text-xs rounded-full transition-colors ${
                activeTier === t
                  ? color === 'blue'
                    ? 'bg-blue-500 text-white'
                    : 'bg-orange-500 text-white'
                  : 'bg-slate-600 text-slate-300 hover:bg-slate-500'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((f: any, index: number) => (
          <FissureRow
            key={f.id || `fissure-${index}`}
            fissure={f}
            color={color}
          />
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-slate-400 py-4">No fissures</div>
        )}
      </div>
    </div>
  )
}

function FissureRow({
  fissure,
  color,
}: {
  fissure: any
  color: 'blue' | 'orange'
}) {
  const remaining = useTimeRemaining(fissure.expiry)
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-slate-800 px-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_5rem_6rem]">
      <span className="text-sm font-medium text-slate-200">
        {fissure.resolvedNodeLabel || fissure.node || 'Unknown Node'}
      </span>
      <span className="col-start-1 row-start-2 text-xs text-slate-400 sm:col-start-2 sm:row-start-1">
        {fissure.missionType || 'Unknown mission'}
      </span>
      <span className={`col-start-2 row-start-1 justify-self-end rounded px-2 py-1 text-xs sm:col-start-3 ${color === 'blue' ? 'bg-blue-500/15 text-blue-200' : 'bg-orange-500/15 text-orange-200'}`}>
        {fissure.tier || 'Unknown'}
      </span>
      <span className="col-start-2 row-start-2 text-right text-xs tabular-nums text-slate-300 sm:col-start-4 sm:row-start-1">
        {remaining || fissure.timeLeft || '—'}
      </span>
    </div>
  )
}
