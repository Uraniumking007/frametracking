import { useEffect, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { Calendar, Gift, MapPin } from 'lucide-react'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Progress } from '@/components/ui/progress'
import { Skeleton } from '@/components/ui/skeleton'
import { parseEventDate } from '@/lib/helpers/event-date'
import { resolveEventDescription, safeText } from '@/lib/helpers/helpers'
import { validatePlatform } from '@/lib/warframe/platform'
import { useEvents } from '@/lib/warframe/queries'
import type { Event } from '@/lib/warframe/types'

interface EventItemData extends Event {
  active?: boolean
  isActive?: boolean
  Count?: number
  Goal?: number
  HealthPct?: number
  InterimGoals?: number[]
}

export function EventsCard({ full = false }: { full?: boolean }) {
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)
  const events = useEvents(platform)

  const items: EventItemData[] = events.data ?? []

  if (full && events.isError && !events.data) {
    return (
      <TrackerLoadError
        subject="events"
        retry={() => void events.refetch()}
      />
    )
  }

  return (
    <ExpandableCard
      cardId="events"
      inline={full}
      href="/events"
      title="Special Events"
      expanded={
        <EventsExpanded isLoading={events.isLoading} data={items} />
      }
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Calendar className="size-4 text-primary" aria-hidden="true" />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              Special Events
            </h4>
          </div>
          <Badge
            variant="outline"
            className="border-primary/40 bg-primary/10 px-2 py-0 text-xs tabular-nums text-primary"
          >
            {items.length} active
          </Badge>
        </div>

        <div className="p-4">
          {events.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-16 w-full bg-secondary" />
              <Skeleton className="h-16 w-full bg-secondary" />
            </div>
          ) : (
            <EventsList items={items} limit={2} />
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

function EventsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: EventItemData[]
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full bg-secondary" />
        <Skeleton className="h-24 w-full bg-secondary" />
      </div>
    )
  }

  return <EventsList items={data} expanded />
}

function EventsList({
  items,
  limit,
  expanded,
}: {
  items?: EventItemData[]
  limit?: number
  expanded?: boolean
}) {
  const rows = [...(items ?? [])].sort(
    (a, b) =>
      (Number(a.Expiry?.$date.$numberLong) || Infinity) -
      (Number(b.Expiry?.$date.$numberLong) || Infinity),
  )

  const slice = limit !== undefined ? rows.slice(0, limit) : rows

  if (slice.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-muted-foreground">
        <Calendar className="mb-2 size-8 opacity-60" aria-hidden="true" />
        <p className="text-sm">No active events</p>
      </div>
    )
  }

  return (
    <div
      className={
        expanded
          ? 'ml-2 space-y-5 border-l border-border pl-5 [&>div]:relative [&>div]:before:absolute [&>div]:before:-left-[25px] [&>div]:before:top-4 [&>div]:before:size-2 [&>div]:before:rounded-full [&>div]:before:bg-primary'
          : 'divide-y divide-border/70'
      }
    >
      {slice.map((ev, index) => (
        <EventItem
          key={ev.id ?? ev._id?.$oid ?? ev.Desc ?? `event-${index}`}
          event={ev}
        />
      ))}
    </div>
  )
}

const factionToneMap = new Map<string, string>([
  ['grineer', 'border-red-400/35 bg-red-500/15 text-destructive-foreground'],
  ['corpus', 'border-void/35 bg-void/15 text-void'],
  ['infested', 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'],
  ['orokin', 'border-primary/40 bg-primary/15 text-primary'],
])

function getFactionColor(faction?: string) {
  const lower = (faction ?? '').toLowerCase()

  for (const [key, tone] of factionToneMap.entries()) {
    if (lower.includes(key)) return tone
  }

  return 'border-purple-400/35 bg-purple-500/15 text-purple-300'
}

function EventItem({ event }: { event: EventItemData }) {
  const isActive = event.active || event.isActive
  const count = event.Count ?? 0
  const goal = event.Goal ?? 0
  const healthPct = event.HealthPct ?? 0
  const interimGoals = event.InterimGoals ?? []
  const activation = parseEventDate(event.Activation?.$date.$numberLong)
  const expiry = parseEventDate(event.Expiry?.$date.$numberLong)

  const rawDesc =
    event.resolvedDescription ||
    event.Desc ||
    event.ToolTip ||
    event.description ||
    event.tooltip ||
    ''

  const [resolvedLotusDesc, setResolvedLotusDesc] = useState<string | null>(
    null,
  )

  useEffect(() => {
    if (!rawDesc.startsWith('/Lotus/')) return

    let cancelled = false

    void resolveEventDescription(rawDesc).then((resolved) => {
      if (!cancelled) setResolvedLotusDesc(resolved)
    })

    return () => {
      cancelled = true
    }
  }, [rawDesc])

  const description = rawDesc.startsWith('/Lotus/')
    ? (resolvedLotusDesc ?? rawDesc)
    : rawDesc

  const location = event.resolvedLocation || event.Node || ''
  const faction = event.resolvedFaction || event.faction || ''
  const rewards = event.resolvedRewards ?? []
  const progressPercentage = goal > 0 ? Math.round((count / goal) * 100) : 0

  const formatDate = (date: Date) =>
    date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })

  return (
    <div className="space-y-2.5 py-3 first:pt-0 last:pb-0">
      <div className="flex items-center justify-between gap-2">
        <Badge
          variant="outline"
          className={`inline-flex items-center gap-1.5 text-xs ${getFactionColor(faction)}`}
        >
          <FactionSigil faction={faction} className="size-3.5" />
          <span>{safeText(faction) || 'Operation'}</span>
        </Badge>
        {isActive && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-emerald-400" />
            Active
          </span>
        )}
      </div>

      <p className="line-clamp-2 text-sm font-medium capitalize leading-relaxed text-foreground">
        {description || 'Active Warframe Operation'}
      </p>

      {location && (
        <div className="flex items-center gap-1.5 text-xs text-secondary-foreground">
          <MapPin className="size-3" aria-hidden="true" />
          <span>{location}</span>
        </div>
      )}

      {goal > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-secondary-foreground">Community Progress</span>
            <span className="tabular-nums text-muted-foreground">
              {count.toLocaleString()} / {goal.toLocaleString()}
            </span>
          </div>
          <Progress
            aria-label="Community progress"
            value={Math.max(0, Math.min(progressPercentage, 100))}
            className="h-1.5"
          />
        </div>
      )}

      {healthPct > 0 && (
        <div className="flex items-center justify-between text-xs">
          <span className="text-secondary-foreground">Event Health</span>
          <span className="font-medium tabular-nums text-primary">
            {Math.round(healthPct * 100)}%
          </span>
        </div>
      )}

      {interimGoals.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {interimGoals.map((milestone) => (
            <span
              key={milestone}
              className={`rounded border px-2 py-0.5 text-xs ${
                count >= milestone
                  ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                  : 'border-border bg-background/50 text-muted-foreground'
              }`}
            >
              {milestone}
            </span>
          ))}
        </div>
      )}

      {(activation || expiry) && (
        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
          {activation && (
            <time dateTime={activation.toISOString()}>
              Started {formatDate(activation)}
            </time>
          )}
          {expiry && (
            <time dateTime={expiry.toISOString()}>
              Ends {formatDate(expiry)}
            </time>
          )}
        </div>
      )}

      {rewards.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Gift className="size-3.5 text-primary" aria-hidden="true" />
          {rewards.map((reward) => (
            <Badge
              key={reward}
              variant="outline"
              className="border-primary/35 bg-primary/10 text-xs text-primary"
            >
              {reward}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
