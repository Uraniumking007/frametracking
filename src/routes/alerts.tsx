import * as React from 'react'
import { createFileRoute, useSearch } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { AlertTriangle, Clock, Gift, MapPin, Star } from 'lucide-react'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError, TrackerPage } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { formatTimeRemaining, useTime } from '@/hooks/use-time'
import { resolveMissionType, safeText } from '@/lib/helpers/helpers'
import { useNodeLabel } from '@/lib/helpers/node-resolver'
import { useResolvedItemNames } from '@/lib/helpers/resolveItems'
import { matchesKeywordWatch, useWatchlist } from '@/lib/store/watchlistStore'
import { fetchAlerts } from '@/lib/warframe/api'
import { validatePlatform } from '@/lib/warframe/platform'
import type { Alert } from '@/lib/warframe/types'

export const Route = createFileRoute('/alerts')({
  component: AlertsPage,
})

function AlertsPage() {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const alerts = useQuery({
    queryKey: ['wf', platform, 'alerts'],
    queryFn: () => fetchAlerts(platform),
    staleTime: 45_000,
  })

  return (
    <TrackerPage title="Alerts">
      <div className="space-y-4">
        {alerts.isError && !alerts.data ? (
          <TrackerLoadError
            subject="alerts"
            retry={() => void alerts.refetch()}
          />
        ) : alerts.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-14 w-full bg-secondary/50" />
            <Skeleton className="h-14 w-full bg-secondary/50" />
          </div>
        ) : !alerts.data || alerts.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertTriangle className="mb-3 size-12 text-muted-foreground" />
            <div className="text-sm text-muted-foreground">No active alerts</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Alerts will appear here when Lotus transmissions go live
            </div>
          </div>
        ) : (
          <AlertsList data={alerts.data} />
        )}
      </div>
    </TrackerPage>
  )
}

function useAlertRewards(alert: Alert) {
  const itemIdentifiers = React.useMemo(() => {
    const identifiers: string[] = []
    const { missionReward = {} } = alert.MissionInfo

    if (Array.isArray(missionReward.items))
      identifiers.push(...missionReward.items)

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

  const rewardText = React.useMemo(() => {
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

          if (name) parts.push(`${qty ? `${qty}x ` : ''}${name}`)
        }
      }

      if (missionReward.credits)
        parts.push(`${missionReward.credits.toLocaleString()}cr`)

      if (Array.isArray(missionReward.items)) {
        const resolvedItems = missionReward.items.map(
          (it) => resolvedNames[it] || it,
        )

        if (resolvedItems.length) parts.push(resolvedItems.join(' + '))
      }
    }

    return parts.length ? parts.join(' + ') : ''
  }, [alert.MissionInfo, resolvedNames])

  return { rewardText, isLoading }
}

function alertExpiry(alert: Alert) {
  return (
    Number(alert.Expiry?.$date.$numberLong) ||
    Number(alert.ExpiryTime) ||
    Number(alert.Expiration) ||
    Number(alert.ExpiryDate) ||
    Infinity
  )
}

function useAlertExpiration(alert: Alert) {
  const end = alertExpiry(alert)
  const now = useTime()
  const left = formatTimeRemaining(String(end), now)

  return {
    expiresText: left === '0m 0s' ? 'Expired' : left || '--',
    isExpiringSoon: end > now.getTime() && end - now.getTime() < 1_800_000,
  }
}

function AlertsList({ data }: { data: Alert[] }) {
  const rows = [...data].sort((a, b) => alertExpiry(a) - alertExpiry(b))

  return (
    <div className="divide-y divide-border/80">
      {rows.map((alert) => (
        <AlertRow key={alert.id} alert={alert} />
      ))}
    </div>
  )
}

function AlertRow({ alert }: { alert: Alert }) {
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

  const locationText = React.useMemo(() => {
    const missionType =
      resolveMissionType(alert.MissionInfo.missionType) || 'Unknown Mission'

    return `${resolvedLocation} · ${missionType}`
  }, [resolvedLocation, alert.MissionInfo.missionType])

  const matchedKeyword = matchesKeywordWatch(
    `${resolvedLocation} ${rewardText}`,
    watch.keywords,
  )

  return (
    <div className="flex items-start gap-3 py-3.5">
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
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="break-words text-sm font-medium text-foreground">
            {locationLoading ? 'Loading location…' : locationText}
          </div>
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
          <div className="flex items-center gap-2">
            <Gift className="size-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <div className="break-words text-xs font-medium text-emerald-200">
              {rewardsLoading ? 'Loading rewards…' : rewardText}
            </div>
          </div>
        )}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Clock
              className={`size-3 ${isExpiringSoon ? 'text-destructive-foreground' : 'text-muted-foreground'}`}
            />
            <span
              className={`text-xs tabular-nums ${isExpiringSoon ? 'font-medium text-destructive-foreground' : 'text-muted-foreground'}`}
            >
              {expiresText}
            </span>
          </div>
          {isExpiringSoon && (
            <Badge className="border-red-400/40 bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-200">
              Expiring Soon
            </Badge>
          )}
        </div>
      </div>
    </div>
  )
}
