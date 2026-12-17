import { memo, useMemo } from 'react'
import { AlertTriangle, Clock, Shield, Target } from 'lucide-react'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import { resolveMissionType, safeText } from '@/lib/helpers/helpers'
import type { Platform } from '@/lib/warframe/api'
import { useSortie } from '@/lib/warframe/queries'
import type {
  SortieResponse,
  SortieVariant,
} from '@/routes/api/warframe/sortie'

interface SortieCardProps {
  full?: boolean
  platform: Platform
}

interface SortieRowProps {
  variant: SortieVariant
  index: number
  sortieData?: SortieResponse
}

export const SortieCard = memo(function SortieCard(props: SortieCardProps) {
  const sortie = useSortie(props.platform)

  const sortieCount = useMemo(
    () => sortie.data?.variants.length || 0,
    [sortie.data?.variants.length],
  )

  const title = useMemo(
    () => `Daily Sortie ${sortieCount > 0 ? `(${sortieCount})` : ''}`,
    [sortieCount],
  )

  const expandedContent = useMemo(
    () => <SortieExpanded isLoading={sortie.isLoading} data={sortie.data} />,
    [sortie.isLoading, sortie.data],
  )

  if (props.full && sortie.isError && !sortie.data) {
    return (
      <TrackerLoadError
        subject="the Sortie"
        retry={() => void sortie.refetch()}
      />
    )
  }

  const bossName = sortie.data?.boss
    ? sortie.data.boss.replaceAll('_', ' ')
    : ''

  return (
    <ExpandableCard
      cardId="sortie"
      inline={props.full}
      href="/sortie"
      title={title}
      expanded={expandedContent}
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <FactionSigil
              faction={sortie.data?.faction}
              className="size-4 shrink-0 text-primary"
            />
            <h4 className="font-hud truncate text-sm font-semibold uppercase tracking-wider text-foreground">
              Daily Sortie
            </h4>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {bossName && (
              <span className="hidden text-xs font-medium text-primary sm:inline">
                {bossName}
              </span>
            )}
            {sortieCount > 0 && (
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/15 px-2 py-0 text-xs text-primary"
              >
                {sortieCount}
              </Badge>
            )}
          </div>
        </div>

        <div className="p-4">
          <SortieTable
            isLoading={sortie.isLoading}
            data={sortie.data}
            compact={!props.full}
          />
        </div>
      </div>
    </ExpandableCard>
  )
})

const SortieExpanded = memo(function SortieExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: SortieResponse
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-6 w-48 bg-secondary/50" />
        <Skeleton className="h-14 w-full bg-secondary/50" />
        <Skeleton className="h-14 w-full bg-secondary/50" />
      </div>
    )
  }

  if (!data || !data.variants.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <AlertTriangle className="mb-3 size-10 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">
          No sortie missions available
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2.5">
          <FactionSigil
            faction={data.faction}
            className="size-5 text-primary"
          />
          <h2 className="font-display text-xl font-semibold">
            {data.boss.replaceAll('_', ' ')} · Daily Sortie
          </h2>
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">
          Resets in {data.eta}
        </span>
      </div>
      <SortieTable isLoading={isLoading} data={data} />
      <p className="border-t border-border pt-4 text-sm text-muted-foreground">
        Complete all three stages for a daily Sortie reward.{' '}
        <a
          className="text-primary underline"
          href="https://www.warframe.com/droptables"
        >
          Reward pool ↗
        </a>
      </p>
    </div>
  )
})

const SortieTable = memo(function SortieTable({
  isLoading,
  data,
  compact,
}: {
  isLoading: boolean
  data?: SortieResponse
  compact?: boolean
}) {
  if (isLoading) {
    return (
      <div className="space-y-2.5">
        <Skeleton className="h-10 w-full bg-secondary/50" />
        <Skeleton className="h-10 w-full bg-secondary/50" />
        <Skeleton className="h-10 w-full bg-secondary/50" />
      </div>
    )
  }

  if (!data || !data.variants.length) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <AlertTriangle className="mb-2 size-8 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">
          No sortie missions available
        </div>
      </div>
    )
  }

  return (
    <div className={compact ? 'divide-y divide-border/70' : 'mission-steps'}>
      {data.variants.map((variant, index) => (
        <SortieRow
          key={variant.node}
          variant={variant}
          index={index}
          sortieData={data}
        />
      ))}
    </div>
  )
})

function useSortieExpiration(data?: SortieResponse) {
  return useMemo(() => {
    if (!data?.eta || data.eta === 'No sortie available') {
      return { expiresText: '--', isExpiringSoon: false }
    }

    const expiresText = data.eta
    const isExpiringSoon = data.eta.includes('m') && !data.eta.includes('h')

    return { expiresText, isExpiringSoon }
  }, [data])
}

const SortieRow = memo(function SortieRow({
  variant,
  index,
  sortieData,
}: SortieRowProps) {
  const { expiresText, isExpiringSoon } = useSortieExpiration(sortieData)

  const missionTypeText = useMemo(
    () => resolveMissionType(variant.missionType) || variant.missionType,
    [variant.missionType],
  )

  const rawModifier = safeText(variant.modifierType)

  const modifier = rawModifier?.startsWith('SORTIE_MODIFIER_')
    ? rawModifier
        .slice('SORTIE_MODIFIER_'.length)
        .toLowerCase()
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : rawModifier

  const locationText = useMemo(() => {
    const nodeLabel =
      variant.resolvedNodeLabel || variant.node || 'Unknown Node'

    return `${nodeLabel} · ${missionTypeText}`
  }, [variant.node, variant.resolvedNodeLabel, missionTypeText])

  return (
    <div className="py-2.5">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border border-primary/45 bg-primary/15">
          <span className="text-xs font-bold text-primary">{index + 1}</span>
        </div>
        <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto] sm:items-center sm:gap-3">
          <div className="mb-1 flex items-center gap-2 sm:mb-0">
            <Target
              aria-hidden="true"
              className="size-3.5 shrink-0 text-primary"
            />
            <span className="truncate text-sm font-medium text-foreground">
              {locationText}
            </span>
          </div>
          {modifier && (
            <div className="mb-1 flex items-center gap-1.5 text-xs text-void sm:mb-0">
              <Shield aria-hidden="true" className="size-3 shrink-0" />
              <span className="truncate">{modifier}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-1 whitespace-nowrap tabular-nums">
              <Clock
                aria-hidden="true"
                className={`size-3 ${isExpiringSoon ? 'text-destructive-foreground' : 'text-muted-foreground'}`}
              />
              <span
                className={`text-xs ${isExpiringSoon ? 'font-medium text-destructive-foreground' : 'text-muted-foreground'}`}
              >
                {expiresText}
              </span>
            </div>
            {isExpiringSoon && (
              <Badge className="border-red-400/40 bg-red-500/20 px-1.5 py-0 text-[10px] text-red-200">
                Ends Soon
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  )
})
