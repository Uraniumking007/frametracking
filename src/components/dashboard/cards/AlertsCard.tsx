import { memo, useMemo } from 'react'
import { formatDistance } from 'date-fns'
import { AlertTriangle, Clock, Gift, MapPin, Star } from 'lucide-react'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Skeleton } from '@/components/ui/skeleton'
import { useTime } from '@/hooks/use-time'
import { resolveMissionType, safeText } from '@/lib/helpers/helpers'
import { useNodeLabel } from '@/lib/helpers/node-resolver'
import { useResolvedItemNames } from '@/lib/helpers/resolveItems'
import { matchesKeywordWatch, useWatchlist } from '@/lib/store/watchlistStore'
import type { Platform } from '@/lib/warframe/api'
import { useAlerts } from '@/lib/warframe/queries'
import type { Alert } from '@/lib/warframe/types'

export const AlertsCard = memo(function AlertsCard(props: {
  platform: Platform
  full?: boolean
}) {
  const alerts = useAlerts(props.platform)
  const alertsCount = alerts.data?.length ?? 0

  if (props.full && alerts.isError && !alerts.data) {
    return (
      <TrackerLoadError
        subject="alerts"
        retry={() => void alerts.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="alerts"
      inline={props.full}
      href="/alerts"
      title={`Active Alerts ${alertsCount > 0 ? `(${alertsCount})` : ''}`}
      expanded={
        <AlertsExpanded isLoading={alerts.isLoading} data={alerts.data} />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-red-400 void-pulse"
            />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Active Alerts
            </h4>
          </div>
          {alertsCount > 0 && (
            <Badge
              variant="outline"
              className="border-red-400/40 bg-red-500/15 px-2 py-0 text-xs tabular-nums text-red-200"
            >
              {alertsCount}
            </Badge>
          )}
        </div>

        <div className="p-4">
          <AlertsTable
            isLoading={alerts.isLoading}
            data={alerts.data}
            limit={3}
          />
        </div>
      </div>
    </ExpandableCard>
  )
})

const AlertsExpanded = memo(function AlertsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: Alert[]
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-14 w-full bg-secondary/50" />
        <Skeleton className="h-14 w-full bg-secondary/50" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <AlertTriangle className="mb-3 size-10 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">No active alerts</div>
      </div>
    )
  }

  return <AlertsTable isLoading={isLoading} data={data} />
})

const AlertsTable = memo(function AlertsTable({
  isLoading,
  data,
  limit,
}: {
  isLoading: boolean
  data?: Alert[]
  limit?: number
}) {
  if (isLoading) {
    return (
      <div className="space-y-2.5">
        <Skeleton className="h-12 w-full bg-secondary/50" />
        <Skeleton className="h-12 w-full bg-secondary/50" />
      </div>
    )
  }

  const rows = data ?? []
  const slice = limit !== undefined ? rows.slice(0, limit) : rows

  if (slice.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-5 text-center">
        <AlertTriangle className="mb-2 size-7 text-muted-foreground" />
        <div className="text-sm text-muted-foreground">No active alerts</div>
      </div>
    )
  }

  return (
    <div className="divide-y divide-border/70">
      {slice.map((alert) => (
        <AlertRow key={alert.id} alert={alert} />
      ))}
    </div>
  )
})

function useAlertRewards(alert: Alert) {
  const itemIdentifiers = useMemo(() => {
    const identifiers: string[] = []
    const { missionReward = {} } = alert.MissionInfo

    if (Array.isArray(missionReward.items)) {
      identifiers.push(...missionReward.items)
    }

    if (Array.isArray(missionReward.countedItems)) {
      for (const item of missionReward.countedItems) {
        const identifier =
          safeText(item.type) || safeText(item._id) || safeText(item.item)

        if (identifier) identifiers.push(identifier)
      }
    }

    return identifiers
  }, [alert.MissionInfo])

  const { resolvedNames, isLoading } = useResolvedItemNames(itemIdentifiers)

  const rewardText = useMemo(() => {
    const parts: string[] = []
    const { missionReward = {} } = alert.MissionInfo

    const itemStr =
      safeText(missionReward.itemString) || safeText(missionReward.asString)

    if (itemStr) {
      parts.push(itemStr)
    } else {
      if (Array.isArray(missionReward.countedItems)) {
        for (const item of missionReward.countedItems) {
          const qty = item.count || item.quantity || item.qty

          const identifier =
            safeText(item.type) || safeText(item._id) || safeText(item.item)

          const name = identifier
            ? resolvedNames[identifier] || identifier
            : safeText(item.name)

          if (name) {
            parts.push(`${qty ? `${qty}x ` : ''}${name}`)
          }
        }
      }

      if (missionReward.credits) {
        parts.push(`${missionReward.credits.toLocaleString()}cr`)
      }

      if (Array.isArray(missionReward.items)) {
        const resolvedItems = missionReward.items.map(
          (item: string) => resolvedNames[item] || item,
        )

        if (resolvedItems.length) {
          parts.push(resolvedItems.join(' + '))
        }
      }
    }

    return parts.length ? parts.join(' + ') : ''
  }, [alert.MissionInfo, resolvedNames])

  return { rewardText, isLoading }
}

function useAlertExpiration(alert: Alert) {
  const now = useTime()

  return useMemo(() => {
    const raw =
      Number(alert.Expiry?.$date.$numberLong) ||
      Number(alert.ExpiryTime) ||
      Number(alert.Expiration) ||
      Number(alert.ExpiryDate)

    if (!raw) return { expiresText: '--', isExpiringSoon: false }

    const exp = new Date(raw)

    if (isNaN(exp.getTime())) return { expiresText: '--', isExpiringSoon: false }

    const expiresText = formatDistance(exp, now, { addSuffix: true })
    const isExpiringSoon = exp.getTime() - now.getTime() < 30 * 60 * 1000

    return { expiresText, isExpiringSoon }
  }, [now, alert.Expiry, alert.ExpiryTime, alert.Expiration, alert.ExpiryDate])
}

const AlertRow = memo(function AlertRow({ alert }: { alert: Alert }) {
  const watch = useWatchlist()
  const { rewardText, isLoading: rewardsLoading } = useAlertRewards(alert)
  const { expiresText, isExpiringSoon } = useAlertExpiration(alert)

  const rawLocation =
    alert.MissionInfo.location || alert.MissionInfo.Node || alert.Node

  const location = useNodeLabel(
    alert.resolvedNodeLabel ? undefined : rawLocation,
  )

  const resolvedLocation =
    alert.resolvedNodeLabel || location.data || 'Unknown location'

  const locationLoading = location.isLoading

  const locationText = useMemo(() => {
    const missionType =
      resolveMissionType(alert.MissionInfo.missionType) || 'Unknown Mission'

    return `${resolvedLocation} · ${missionType}`
  }, [resolvedLocation, alert.MissionInfo.missionType])

  const matchedKeyword = matchesKeywordWatch(
    `${resolvedLocation} ${rewardText}`,
    watch.keywords,
  )

  return (
    <div className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0">
      <div className="mt-0.5 shrink-0">
        {alert.resolvedFaction ? (
          <FactionSigil
            faction={alert.resolvedFaction}
            className="size-4 text-primary"
          />
        ) : (
          <MapPin className="size-4 text-muted-foreground" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="truncate text-sm font-medium text-foreground">
            {locationLoading ? 'Loading location…' : locationText}
          </span>
          {matchedKeyword && (
            <Badge
              variant="outline"
              className="border-primary/50 bg-primary/15 px-1.5 py-0 font-hud text-[10px] uppercase tracking-wider text-primary"
            >
              <Star aria-hidden="true" className="size-2.5 fill-primary text-primary" />
              {matchedKeyword}
            </Badge>
          )}
        </div>
        {Boolean(rewardText) && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-300">
            <Gift className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">
              {rewardsLoading ? 'Loading rewards…' : rewardText}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between text-xs">
          <span
            className={`inline-flex items-center gap-1 tabular-nums ${
              isExpiringSoon
                ? 'font-medium text-destructive-foreground'
                : 'text-muted-foreground'
            }`}
          >
            <Clock className="size-3" aria-hidden="true" />
            {expiresText}
          </span>
          {isExpiringSoon && (
            <Badge className="border-red-400/40 bg-red-500/20 px-1.5 py-0 text-[10px] text-red-200">
              Expiring Soon
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
})
