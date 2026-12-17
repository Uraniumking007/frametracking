import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowUpRight, Flame, ShieldAlert, Swords } from 'lucide-react'
import { TrackerArtworkScene } from '@/components/artwork/WarframeArtwork'
import { FactionSigil } from '@/components/artwork/WarframeSigils'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { useTime } from '@/hooks/use-time'
import { resolveArchonShard } from '@/lib/helpers/archon'
import {
  formatArbitrationLine,
  resolveMissionType,
  resolveNodeLabel,
  resolveNodeMeta,
  safeText,
} from '@/lib/helpers/helpers'
import { useArbitrationStore } from '@/lib/store/arbitrationStore'
import type { Platform } from '@/lib/warframe/api'
import { useArchonHunt, useNews, useSortie } from '@/lib/warframe/queries'

function useCurrentArbitrationLine() {
  const { data } = useArbitrationStore()
  const now = useTime()

  const current = useMemo(() => {
    if (data.parsedRotations.length > 0) {
      return data.parsedRotations.filter((r) => r.ts <= now.getTime()).pop()
    }

    if (!data.scheduleText) return undefined

    return data.scheduleText
      .split('\n')
      .filter(Boolean)
      .map((row) => row.split(','))
      .map(([tsStr, code = '']) => ({
        ts: Number(tsStr) * 1000,
        code: code.trim(),
        label: undefined,
        meta: undefined,
      }))
      .filter((x) => Number.isFinite(x.ts) && x.code && x.ts <= now.getTime())
      .sort((a, b) => a.ts - b.ts)
      .pop()
  }, [data.parsedRotations, data.scheduleText, now])

  return useQuery({
    queryKey: ['spotlight-arbi', current?.code, current?.ts],
    enabled: Boolean(current?.code),
    staleTime: 300_000,
    queryFn: async () => {
      if (!current) return ''

      const label = current.label || (await resolveNodeLabel(current.code))
      const meta = current.meta || (await resolveNodeMeta(current.code))

      return formatArbitrationLine(meta.type, meta.enemy, label || current.code)
    },
  })
}

export function EditorialSpotlight({ platform }: { platform: Platform }) {
  const news = useNews(platform)
  const archon = useArchonHunt(platform)
  const sortie = useSortie(platform)
  const arbitration = useCurrentArbitrationLine()
  const [imgFailed, setImgFailed] = useState(false)

  const officialNews = useMemo(
    () => (news.data ?? []).filter((item) => !item.community),
    [news.data],
  )

  const leadStory = useMemo(() => {
    if (!officialNews.length) return news.data?.[0]

    return (
      officialNews.find((item) => item.priority && item.imageUrl) ||
      officialNews.find((item) => item.imageUrl) ||
      officialNews[0]
    )
  }, [news.data, officialNews])

  const secondaryStories = useMemo(
    () =>
      (news.data ?? [])
        .filter((item) => item.id !== leadStory?.id)
        .slice(0, 3),
    [leadStory?.id, news.data],
  )

  const leadImageUrl =
    leadStory?.imageUrl && /^https?:\/\//i.test(leadStory.imageUrl) && !imgFailed
      ? leadStory.imageUrl
      : null

  const leadExternalUrl =
    leadStory?.url && /^https?:\/\//i.test(leadStory.url) ? leadStory.url : null

  const leadTitle = safeText(leadStory?.title) || 'Origin System Codex Wire'
  const leadDate = leadStory?.eta ? Date.parse(leadStory.eta) : NaN
  const archonBoss = archon.data?.boss ? archon.data.boss.replaceAll('_', ' ') : ''
  const shard = archonBoss ? resolveArchonShard(archonBoss) : null
  const sortieBoss = sortie.data?.boss ? sortie.data.boss.replaceAll('_', ' ') : ''

  return (
    <section
      aria-label="Editorial spotlight and priority hunts"
      className="mb-7 grid gap-5 lg:grid-cols-[1.5fr_1fr]"
    >
      <article className="codex-panel group flex flex-col overflow-clip">
        <div className="relative aspect-[16/7] w-full overflow-clip border-b border-border bg-background">
          {leadImageUrl ? (
            <img
              src={leadImageUrl}
              alt=""
              loading="eager"
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <TrackerArtworkScene
              scene="astrolabe"
              className="h-full w-full object-cover"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-card via-card/60 to-transparent"
          />
          <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
            <div className="mb-1.5 flex flex-wrap items-center gap-2">
              <span className="codex-kicker">
                {leadStory?.priority ? 'Priority Transmission' : 'Featured Codex Dispatch'}
              </span>
              {Number.isFinite(leadDate) && (
                <span className="text-xs tabular-nums text-secondary-foreground">
                  {new Date(leadDate).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
              )}
            </div>
            {news.isLoading ? (
              <Skeleton className="h-7 w-4/5 bg-secondary" />
            ) : leadExternalUrl ? (
              <a
                href={leadExternalUrl}
                className="font-display inline-flex items-start gap-1.5 text-lg font-semibold leading-snug text-foreground hover:text-primary sm:text-2xl"
              >
                <span>{leadTitle}</span>
                <ArrowUpRight className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
              </a>
            ) : (
              <Link
                to="/news"
                search={(prev) => prev}
                className="font-display block text-lg font-semibold leading-snug text-foreground hover:text-primary sm:text-2xl"
              >
                {leadTitle}
              </Link>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:px-5">
          <div className="divide-y divide-border/70">
            {news.isLoading && (
              <div className="space-y-2.5 py-2">
                <Skeleton className="h-4 w-5/6 bg-secondary" />
                <Skeleton className="h-4 w-2/3 bg-secondary" />
              </div>
            )}
            {secondaryStories.map((item) => {
              const title = safeText(item.title) || 'Untitled dispatch'
              const external = item.url && /^https?:\/\//i.test(item.url) ? item.url : null

              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Badge
                      variant="outline"
                      className={`shrink-0 px-1.5 py-0 font-hud text-[10px] uppercase tracking-wider ${
                        item.community
                          ? 'border-void/40 bg-void/10 text-void'
                          : 'border-primary/40 bg-primary/10 text-primary'
                      }`}
                    >
                      {item.community ? 'Community' : 'Official'}
                    </Badge>
                    {external ? (
                      <a
                        href={external}
                        className="truncate font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {title}
                      </a>
                    ) : (
                      <Link
                        to="/news"
                        search={(prev) => prev}
                        className="truncate font-medium text-foreground hover:text-primary"
                      >
                        {title}
                      </Link>
                    )}
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-muted-foreground"
                  />
                </div>
              )
            })}
          </div>

          <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-xs">
            <span className="text-muted-foreground">
              Origin System wire &amp; Digital Extremes dispatches
            </span>
            <Link
              to="/news"
              search={(prev) => prev}
              className="font-hud font-semibold uppercase tracking-wider text-primary hover:underline"
            >
              Full Newsroom →
            </Link>
          </div>
        </div>
      </article>

      <div className="codex-panel flex flex-col justify-between p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="codex-kicker">Tactical Priority Briefing</span>
          <span className="font-hud text-[11px] uppercase tracking-wider text-muted-foreground">
            Endgame Status
          </span>
        </div>

        <div className="grid gap-3">
          <Link
            to="/archon-hunt"
            search={(prev) => prev}
            className="block rounded-md border border-border bg-background/55 p-3 transition-colors hover:border-steel/60 hover:bg-muted/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-hud text-xs font-semibold uppercase tracking-wider text-steel">
                <FactionSigil faction="narmer" className="size-4" />
                Weekly Archon Hunt
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {archon.data?.eta || '--'}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-foreground">
                {archon.isLoading
                  ? 'Scanning Narmer sector…'
                  : archonBoss || 'Archon rotation active'}
              </span>
              {shard && (
                <Badge variant="outline" className={`text-[11px] ${shard.tone}`}>
                  {shard.label}
                </Badge>
              )}
            </div>
          </Link>

          <Link
            to="/sortie"
            search={(prev) => prev}
            className="block rounded-md border border-border bg-background/55 p-3 transition-colors hover:border-primary/60 hover:bg-muted/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-hud text-xs font-semibold uppercase tracking-wider text-primary">
                <Swords className="size-3.5" aria-hidden="true" />
                Daily Sortie
              </span>
              <span className="text-xs tabular-nums text-muted-foreground">
                {sortie.data?.eta || '--'}
              </span>
            </div>
            <div className="mt-1.5 text-sm font-semibold text-foreground">
              {sortie.isLoading
                ? 'Decoding sortie directive…'
                : sortieBoss || 'Daily Sortie'}
            </div>
            {sortie.data && sortie.data.variants.length > 0 && (
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {sortie.data.variants.map((variant, idx) => (
                  <span
                    key={variant.node}
                    className="rounded border border-border bg-card px-1.5 py-0.5 text-[11px] text-secondary-foreground"
                  >
                    {idx + 1}. {resolveMissionType(variant.missionType) || variant.missionType}
                  </span>
                ))}
              </div>
            )}
          </Link>

          <Link
            to="/arbitration"
            search={(prev) => prev}
            className="block rounded-md border border-border bg-background/55 p-3 transition-colors hover:border-void/60 hover:bg-muted/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-hud text-xs font-semibold uppercase tracking-wider text-void">
                <ShieldAlert className="size-3.5" aria-hidden="true" />
                Active Arbitration
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Flame className="size-3 text-void" aria-hidden="true" />
                Hourly
              </span>
            </div>
            <div className="mt-1.5 text-sm font-semibold text-foreground">
              {arbitration.data || 'Checking Arbiters telemetry…'}
            </div>
          </Link>
        </div>
      </div>
    </section>
  )
}
