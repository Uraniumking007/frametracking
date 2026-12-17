import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus, SlidersHorizontal, Star, X } from 'lucide-react'
import { FactionSigil, RelicTierGlyph } from '@/components/artwork/WarframeSigils'
import { DeckPinControls } from '@/components/portal/DeckCustomizerBar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatTimeRemaining, useTime } from '@/hooks/use-time'
import { isCardPinned, useDeckLayout } from '@/lib/store/deckLayoutStore'
import {
  matchesFissureWatch,
  matchesKeywordWatch,
  useWatchlist,
  watchlistActions,
  type WatchPathMode,
} from '@/lib/store/watchlistStore'
import type { Platform } from '@/lib/warframe/api'
import {
  useAlerts,
  useInvasions,
  useNormalFissures,
  useSteelPathFissures,
} from '@/lib/warframe/queries'
import type { Alert } from '@/lib/warframe/types'

const relicTiers = ['Lith', 'Meso', 'Neo', 'Axi', 'Requiem', 'Omnia']

const fastMissionTypes = [
  'Capture',
  'Extermination',
  'Disruption',
  'Void Cascade',
  'Survival',
  'Alchemy',
  'Rescue',
]

const pathOptions: Array<{ id: WatchPathMode; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'normal', label: 'Normal' },
  { id: 'steel', label: 'Steel Path' },
]

const quickPresets: Array<{
  id: 'fast-relics' | 'invasion-parts' | 'steel-endgame' | 'clear'
  label: string
}> = [
  { id: 'fast-relics', label: 'Fast Relics' },
  { id: 'invasion-parts', label: 'Invasion Parts' },
  { id: 'steel-endgame', label: 'Steel Endgame' },
  { id: 'clear', label: 'Clear' },
]

type WatchedFeedItem = {
  id: string
  kind: 'fissure' | 'invasion' | 'alert'
  title: string
  subtitle: string
  badge: string
  tier?: string
  faction?: string
  remaining: string
  expiryMs: number
  to: '/fissures' | '/invasions' | '/alerts'
}

function summarizeAlertReward(alert: Alert): string {
  if (alert.resolvedRewards && alert.resolvedRewards.length > 0) {
    return alert.resolvedRewards.join(' + ')
  }

  const reward = alert.MissionInfo.missionReward

  if (!reward) return alert.resolvedDescription || 'Active Alert'

  if (reward.itemString) return reward.itemString

  if (reward.asString) return reward.asString

  if (reward.credits) return `${reward.credits.toLocaleString()}cr`

  return alert.resolvedDescription || 'Active Alert'
}

function toExpiryMs(raw: string | number | undefined): number {
  const numeric = Number(raw)

  if (Number.isFinite(numeric) && numeric > 0) return numeric

  const parsed = raw ? Date.parse(String(raw)) : NaN

  return Number.isFinite(parsed) ? parsed : Infinity
}

export function FarmingWatchlist({
  platform,
  compact = false,
}: {
  platform: Platform
  compact?: boolean
}) {
  const watch = useWatchlist()
  const { pinnedIds } = useDeckLayout()
  const normalFissures = useNormalFissures(platform)
  const steelFissures = useSteelPathFissures(platform)
  const invasions = useInvasions(platform)
  const alerts = useAlerts(platform)
  const now = useTime()

  const [editing, setEditing] = useState(false)
  const [keywordInput, setKeywordInput] = useState('')

  const matches = useMemo<WatchedFeedItem[]>(() => {
    const items: WatchedFeedItem[] = []

    for (const f of normalFissures.data ?? []) {
      if (!matchesFissureWatch(f, false, watch)) continue

      items.push({
        id: `norm-${f.id ?? f.node}-${f.tier}`,
        kind: 'fissure',
        title: f.resolvedNodeLabel || f.node,
        subtitle: `${f.missionType || 'Void Fissure'} · Normal`,
        badge: f.tier,
        tier: f.tier,
        remaining: formatTimeRemaining(String(f.expiry), now) || f.timeLeft || '--',
        expiryMs: toExpiryMs(f.expiry),
        to: '/fissures',
      })
    }

    for (const f of steelFissures.data ?? []) {
      if (!matchesFissureWatch(f, true, watch)) continue

      items.push({
        id: `sp-${f.id ?? f.node}-${f.tier}`,
        kind: 'fissure',
        title: f.resolvedNodeLabel || f.node,
        subtitle: `${f.missionType || 'Void Fissure'} · Steel Path`,
        badge: `SP ${f.tier}`,
        tier: f.tier,
        remaining: formatTimeRemaining(String(f.expiry), now) || f.timeLeft || '--',
        expiryMs: toExpiryMs(f.expiry),
        to: '/fissures',
      })
    }

    if (watch.keywords.length > 0) {
      for (const inv of invasions.data ?? []) {
        if (inv.Completed) continue

        const combined = [
          inv.resolvedNodeLabel,
          inv.resolvedRewardText,
          inv.attackerRewardText,
          inv.defenderRewardText,
        ]
          .filter(Boolean)
          .join(' ')

        const matched = matchesKeywordWatch(combined, watch.keywords)

        if (!matched) continue

        items.push({
          id: `inv-${inv.id ?? inv._id?.$oid ?? inv.Node ?? inv.node}`,
          kind: 'invasion',
          title: inv.resolvedNodeLabel || inv.Node || inv.node || 'Invasion',
          subtitle: inv.resolvedRewardText || matched,
          badge: matched,
          faction: inv.resolvedAttackerFaction || inv.resolvedDefenderFaction,
          remaining: 'Invasion',
          expiryMs: Infinity,
          to: '/invasions',
        })
      }

      for (const alert of alerts.data ?? []) {
        const rewardText = summarizeAlertReward(alert)
        const combined = `${alert.resolvedNodeLabel ?? ''} ${rewardText}`
        const matched = matchesKeywordWatch(combined, watch.keywords)

        if (!matched) continue

        const rawExpiry =
          alert.Expiry?.$date.$numberLong ??
          alert.ExpiryTime ??
          alert.Expiration ??
          alert.ExpiryDate

        items.push({
          id: `al-${alert.id}`,
          kind: 'alert',
          title: alert.resolvedNodeLabel || alert.Node || 'Alert',
          subtitle: rewardText,
          badge: matched,
          faction: alert.resolvedFaction,
          remaining: rawExpiry
            ? formatTimeRemaining(String(rawExpiry), now) || 'Active'
            : 'Active',
          expiryMs: toExpiryMs(rawExpiry),
          to: '/alerts',
        })
      }
    }

    return items.sort((a, b) => a.expiryMs - b.expiryMs)
  }, [
    alerts.data,
    invasions.data,
    normalFissures.data,
    now,
    steelFissures.data,
    watch,
  ])

  const visibleMatches = matches.slice(0, compact ? 5 : 8)
  const pinned = !compact && isCardPinned(pinnedIds, 'watchlist')

  function handleAddKeyword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    watchlistActions.addKeyword(keywordInput)
    setKeywordInput('')
  }

  return (
    <section
      aria-labelledby="watchlist-heading"
      className={`codex-panel flex flex-col ${pinned ? 'codex-panel-pinned' : ''}`}
      style={!compact ? { viewTransitionName: 'deck-card-watchlist' } : undefined}
    >
      <div className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3">
          <div>
            <span className="codex-kicker">Tenno Pinboard</span>
            <div className="mt-1 flex items-center gap-2">
              <h3
                id="watchlist-heading"
                className="font-display text-base font-semibold tracking-wide text-foreground"
              >
                Farming Watchlist
              </h3>
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/15 px-1.5 py-0 text-xs tabular-nums text-primary"
              >
                {matches.length} live
              </Badge>
            </div>
          </div>
          <Button
            type="button"
            size="sm"
            variant={editing ? 'default' : 'outline'}
            aria-expanded={editing}
            onClick={() => setEditing((open) => !open)}
            className="h-8 gap-1.5 text-xs"
          >
            <SlidersHorizontal className="size-3.5" aria-hidden="true" />
            <span>{editing ? 'Done' : 'Filters'}</span>
          </Button>
        </div>

        <div className="pill-balance mt-3">
          {quickPresets.map((preset) => (
            <Button
              key={preset.id}
              type="button"
              size="sm"
              variant={preset.id === 'clear' ? 'ghost' : 'secondary'}
              onClick={() => watchlistActions.applyPreset(preset.id)}
              className={`h-7 px-2.5 text-[11px] ${preset.id === 'clear' ? 'text-muted-foreground' : ''}`}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        {editing && (
          <div className="mt-3 space-y-3 rounded-md border border-border bg-background/70 p-3">
            <div>
              <p className="font-hud mb-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                Path Mode
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pathOptions.map((opt) => (
                  <Button
                    key={opt.id}
                    type="button"
                    size="sm"
                    aria-pressed={watch.pathMode === opt.id}
                    variant={watch.pathMode === opt.id ? 'default' : 'outline'}
                    onClick={() => watchlistActions.setPathMode(opt.id)}
                    className="h-7 px-2.5 text-xs"
                  >
                    {opt.label}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-hud mb-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                Relic Eras
              </p>
              <div className="pill-balance">
                {relicTiers.map((tier) => {
                  const active = watch.tiers.includes(tier)

                  return (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={active}
                      onClick={() => watchlistActions.toggleTier(tier)}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded border px-2 py-1 text-xs transition-colors ${
                        active
                          ? 'border-primary bg-primary/15 text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      <RelicTierGlyph tier={tier} className="size-3.5" />
                      <span>{tier}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="font-hud mb-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                Mission Speed
              </p>
              <div className="pill-balance">
                {fastMissionTypes.map((mission) => {
                  const active = watch.missionTypes.includes(mission)

                  return (
                    <button
                      key={mission}
                      type="button"
                      aria-pressed={active}
                      onClick={() => watchlistActions.toggleMissionType(mission)}
                      className={`cursor-pointer rounded border px-2 py-1 text-xs transition-colors ${
                        active
                          ? 'border-void bg-void/15 text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {mission}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="font-hud mb-1.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                Reward &amp; Node Keywords
              </p>
              <form onSubmit={handleAddKeyword} className="flex gap-2">
                <Label htmlFor="watchlist-keyword-input" className="sr-only">
                  Add reward or node watch keyword
                </Label>
                <Input
                  id="watchlist-keyword-input"
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder="e.g. Forma, Fieldron, Lua"
                  className="h-8 border-input bg-card text-xs"
                />
                <Button type="submit" size="sm" className="h-8 px-2.5 text-xs">
                  <Plus className="size-3.5" aria-hidden="true" />
                  Watch
                </Button>
              </form>
              {watch.keywords.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {watch.keywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      aria-label={`Remove watched keyword ${kw}`}
                      onClick={() => watchlistActions.removeKeyword(kw)}
                      className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-primary/40 bg-primary/10 px-2 py-0.5 text-[11px] text-primary hover:bg-primary/20"
                    >
                      <span>{kw}</span>
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="mt-3 divide-y divide-border/70">
          {visibleMatches.map((item) => (
            <Link
              key={item.id}
              to={item.to}
              search={(prev) => prev}
              className="flex items-center justify-between gap-2.5 py-2.5 transition-colors hover:bg-muted/35"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                {item.tier ? (
                  <RelicTierGlyph tier={item.tier} className="size-4 shrink-0" />
                ) : (
                  <FactionSigil faction={item.faction} className="size-4 shrink-0 text-primary" />
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Star aria-hidden="true" className="size-3 shrink-0 fill-primary text-primary" />
                    <span className="truncate text-sm font-medium text-foreground">{item.title}</span>
                  </div>
                  <p className="truncate text-xs text-muted-foreground">{item.subtitle}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <Badge
                  variant="outline"
                  className="border-primary/40 bg-primary/10 px-1.5 py-0 text-[11px] text-primary"
                >
                  {item.badge}
                </Badge>
                <div className="mt-0.5 text-xs tabular-nums text-secondary-foreground">
                  {item.remaining}
                </div>
              </div>
            </Link>
          ))}

          {visibleMatches.length === 0 && (
            <div className="py-5 text-center text-xs text-muted-foreground">
              <p>No active missions match your current filters.</p>
              <p className="mt-1">
                Open <strong className="text-foreground">Filters</strong> or try{' '}
                <strong className="text-foreground">Fast Relics</strong> above.
              </p>
            </div>
          )}
        </div>
      </div>

      {(!compact || matches.length > visibleMatches.length) && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-background/40 px-4 py-2 text-xs">
          {!compact ? (
            <DeckPinControls cardId="watchlist" title="Farming Watchlist" />
          ) : (
            <span />
          )}
          {matches.length > visibleMatches.length && (
            <Link
              to="/fissures"
              search={(prev) => prev}
              className="font-hud text-[11px] font-semibold uppercase tracking-wider text-primary hover:underline"
            >
              View all {matches.length} drops →
            </Link>
          )}
        </div>
      )}
    </section>
  )
}
