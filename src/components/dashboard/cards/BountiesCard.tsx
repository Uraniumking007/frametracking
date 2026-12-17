import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { useTimeRemaining } from '@/hooks/use-time'
import { fetchBounties } from '@/lib/warframe/api'
import { OpenWorldBountyRewards } from './OpenWorldBountyRewards'

type BountyEntry = {
  node?: string
  resolvedNodeLabel?: string
  challenge?: string
}

type BountyCycle = {
  bounties?: {
    EntratiLabSyndicate?: BountyEntry[]
    ZarimanSyndicate?: BountyEntry[]
    HexSyndicate?: BountyEntry[]
  }
  rot?: string
  vaultRot?: string
  expiry?: number
}

export function BountiesCard({ full = false }: { full?: boolean }) {
  const bounties = useQuery<BountyCycle>({
    queryKey: ['oracle', 'bounties'],
    queryFn: async () => fetchBounties('pc'),
    staleTime: 60_000,
    refetchInterval: 60_000,
  })

  const [difficulty, setDifficulty] = useState<'normal' | 'hard'>('normal')

  const activeBountiesCount = bounties.data?.bounties
    ? Object.values(bounties.data.bounties)
        .filter((list): list is BountyEntry[] => Array.isArray(list))
        .reduce((total, list) => total + list.length, 0)
    : 0

  if (full && bounties.isError && !bounties.data) {
    return (
      <TrackerLoadError
        subject="bounties"
        retry={() => void bounties.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="bounties"
      inline={full}
      href="/bounties"
      title={`Bounties ${activeBountiesCount > 0 ? `(${activeBountiesCount})` : ''}`}
      expanded={
        <BountiesExpanded
          isLoading={bounties.isLoading}
          bounties={bounties.data}
          difficulty={difficulty}
          onToggleDifficulty={() =>
            setDifficulty((d) => (d === 'normal' ? 'hard' : 'normal'))
          }
        />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-emerald-400"
            />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Syndicate Bounties
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="difficulty-toggle"
              className="text-xs text-secondary-foreground"
            >
              {difficulty === 'normal' ? 'Normal' : 'Steel Path'}
            </Label>
            <Switch
              id="difficulty-toggle"
              checked={difficulty === 'hard'}
              onCheckedChange={() =>
                setDifficulty((d) => (d === 'normal' ? 'hard' : 'normal'))
              }
            />
          </div>
        </div>

        <div className="p-4">
          {bounties.isLoading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full bg-secondary" />
              <Skeleton className="h-12 w-full bg-secondary" />
            </div>
          ) : (
            <BountiesList
              bounties={bounties.data}
              difficulty={difficulty}
              limit={3}
            />
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function BountiesExpanded({
  isLoading,
  bounties,
  difficulty,
  onToggleDifficulty,
}: {
  isLoading: boolean
  bounties?: BountyCycle
  difficulty: 'normal' | 'hard'
  onToggleDifficulty: () => void
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full bg-secondary" />
        <Skeleton className="h-24 w-full bg-secondary" />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Label
          htmlFor="difficulty-toggle-expanded"
          className="text-xs text-secondary-foreground"
        >
          {difficulty === 'normal' ? 'Normal Tier' : 'Steel Path Tier'}
        </Label>
        <Switch
          id="difficulty-toggle-expanded"
          checked={difficulty === 'hard'}
          onCheckedChange={onToggleDifficulty}
        />
      </div>
      <BountiesList bounties={bounties} difficulty={difficulty} />
    </div>
  )
}

const syndicateNames = new Map<string, string>([
  ['EntratiLabSyndicate', 'Cavia (Sanctum)'],
  ['ZarimanSyndicate', 'The Holdfasts (Zariman)'],
  ['HexSyndicate', 'The Hex (Höllvania)'],
])

const levelRangesMap = new Map<string, string[]>([
  ['EntratiLabSyndicate', ['55-60', '65-70', '75-80', '95-100', '115-120']],
  ['ZarimanSyndicate', ['50-55', '60-65', '70-75', '80-85', '90-95']],
  [
    'HexSyndicate',
    ['65-70', '75-80', '85-90', '95-100', '105-110', '115-120', '125-130'],
  ],
])

const standingRewardsMap = new Map<string, number[]>([
  ['EntratiLabSyndicate', [1000, 2000, 3000, 4000, 5000]],
  ['ZarimanSyndicate', [2500, 5000, 7500, 10000, 12500]],
  ['HexSyndicate', [1000, 2000, 3000, 4000, 5000, 6000, 7500]],
])

function formatChallengeName(challengePath: string | undefined) {
  if (!challengePath) return 'Mission'
  const last = challengePath.split('/').pop() || ''

  return last
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .trim()
}

function getLevelRange(
  syndicateTag: string,
  missionIndex: number,
  difficulty: 'normal' | 'hard',
) {
  const baseRange =
    levelRangesMap.get(syndicateTag)?.[missionIndex - 1] ?? '50-100'

  if (difficulty === 'hard') {
    const [min, max] = baseRange.split('-').map(Number)

    return `${min + 100}-${max + 100}`
  }

  return baseRange
}

function getStandingFromTier(
  syndicateTag: string,
  tier: number,
  difficulty: 'normal' | 'hard',
) {
  const rewards = standingRewardsMap.get(syndicateTag)

  if (!rewards) return 1000
  const baseReward = rewards[tier - 1] || 1000

  return difficulty === 'hard' ? Math.floor(baseReward * 1.5) : baseReward
}

function BountiesList({
  bounties,
  difficulty = 'normal',
  limit,
}: {
  bounties?: BountyCycle
  difficulty?: 'normal' | 'hard'
  limit?: number
}) {
  const expiry = bounties?.expiry
  const timeRemaining = useTimeRemaining(expiry ? new Date(expiry) : undefined)

  if (!bounties) {
    return (
      <div className="py-4 text-center text-sm text-muted-foreground">
        No bounty data available
      </div>
    )
  }

  type SyndicateTag =
    | 'EntratiLabSyndicate'
    | 'ZarimanSyndicate'
    | 'HexSyndicate'

  const rawSyndicates: Array<{
    tag: SyndicateTag
    entries: BountyEntry[]
  }> = [
    {
      tag: 'EntratiLabSyndicate',
      entries: bounties.bounties?.EntratiLabSyndicate ?? [],
    },
    {
      tag: 'ZarimanSyndicate',
      entries: bounties.bounties?.ZarimanSyndicate ?? [],
    },
    {
      tag: 'HexSyndicate',
      entries: bounties.bounties?.HexSyndicate ?? [],
    },
  ]

  const syndicateList = rawSyndicates.filter(
    (group) => group.entries.length > 0,
  )

  const rotation = bounties.rot

  const displaySyndicates = limit
    ? syndicateList.slice(0, limit)
    : syndicateList

  return (
    <div className="space-y-4">
      {(bounties.rot || bounties.vaultRot) && (
        <div className="flex flex-wrap items-center gap-2">
          {timeRemaining === '0m 0s' ? (
            <span className="text-xs text-muted-foreground">
              Waiting for the next rotation
            </span>
          ) : (
            <>
              {bounties.rot && (
                <Badge
                  variant="outline"
                  className="border-primary/40 bg-primary/10 text-primary"
                >
                  Open World Rotation {bounties.rot}
                </Badge>
              )}
              {bounties.vaultRot && (
                <Badge
                  variant="outline"
                  className="border-border bg-secondary/60 text-foreground"
                >
                  Iso Vault Rotation {bounties.vaultRot}
                </Badge>
              )}
              {timeRemaining && (
                <span className="text-xs tabular-nums text-muted-foreground">
                  Resets in {timeRemaining}
                </span>
              )}
            </>
          )}
        </div>
      )}

      {!limit &&
        timeRemaining !== '0m 0s' &&
        (rotation === 'A' || rotation === 'B' || rotation === 'C') && (
          <section aria-label="Open world bounty rewards">
            <h3 className="mb-2 text-sm font-semibold text-foreground">
              Open World Rewards
            </h3>
            <OpenWorldBountyRewards rotation={rotation} />
          </section>
        )}

      {displaySyndicates.length > 0 ? (
        displaySyndicates.map((group) => {
          const visibleEntries = limit
            ? group.entries.slice(0, 1)
            : group.entries

          return (
            <div key={group.tag} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-foreground">
                  {syndicateNames.get(group.tag) ?? 'Syndicate'}
                </h3>
                <Badge
                  variant="outline"
                  className="border-emerald-400/35 bg-emerald-500/15 text-xs text-emerald-300"
                >
                  {group.entries.length} tiers
                </Badge>
              </div>

              <div className="divide-y divide-border/70 rounded-md border border-border bg-background/45">
                {visibleEntries.map((entry, idx) => {
                  const tier = idx + 1

                  return (
                    <div
                      key={`${group.tag}-${tier}`}
                      className="flex items-center justify-between gap-3 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-foreground">
                          {formatChallengeName(entry.challenge)}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {entry.resolvedNodeLabel || 'Sector node'}
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-xs text-muted-foreground">
                          Lvl {getLevelRange(group.tag, tier, difficulty)}
                        </div>
                        <div className="text-xs font-semibold tabular-nums text-emerald-400">
                          +{getStandingFromTier(group.tag, tier, difficulty).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })
      ) : (
        <div className="py-6 text-center text-sm text-muted-foreground">
          No active bounties
        </div>
      )}
    </div>
  )
}
