import { useMemo, useState } from 'react'
import { ArrowUpRight, Newspaper, Search as SearchIcon } from 'lucide-react'
import { TrackerArtworkScene } from '@/components/artwork/WarframeArtwork'
import { TrackerLoadError } from '@/components/TrackerPage'
import { Badge } from '@/components/ui/badge'
import { ExpandableCard } from '@/components/ui/expandable-card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { safeText } from '@/lib/helpers/helpers'
import type { Platform } from '@/lib/warframe/api'
import { useNews } from '@/lib/warframe/queries'
import type { NewsItem } from '@/lib/warframe/types'

export function NewsCard({
  platform,
  full = false,
}: {
  platform: Platform
  full?: boolean
}) {
  const [showCommunity, setShowCommunity] = useState(false)
  const news = useNews(platform)

  const filteredNews = (news.data ?? []).filter((n) =>
    showCommunity ? Boolean(n.community) : !n.community,
  )

  if (full && news.isError && !news.data) {
    return (
      <TrackerLoadError subject="news" retry={() => void news.refetch()} />
    )
  }

  return (
    <ExpandableCard
      cardId="news"
      inline={full}
      href="/news"
      title="Codex News & Dispatches"
      expanded={<NewsRoom isLoading={news.isLoading} data={news.data} />}
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Newspaper className="size-4 text-primary" aria-hidden="true" />
            <h4 className="font-hud text-sm font-semibold uppercase tracking-wider text-foreground">
              {showCommunity ? 'Community' : 'Codex News'}
            </h4>
          </div>
          <div className="flex items-center gap-2">
            <Label
              htmlFor="news-toggle"
              className="text-xs text-secondary-foreground"
            >
              {showCommunity ? 'Community' : 'Official'}
            </Label>
            <Switch
              id="news-toggle"
              checked={showCommunity}
              onCheckedChange={() => setShowCommunity((c) => !c)}
            />
          </div>
        </div>

        <div className="p-4">
          {news.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
              <Skeleton className="h-10 w-full bg-secondary" />
            </div>
          ) : (
            <div className="divide-y divide-border/70">
              {filteredNews.slice(0, 4).map((item) => {
                const title = safeText(item.title) || 'Untitled dispatch'

                const external =
                  item.url && /^https?:\/\//i.test(item.url) ? item.url : null

                const dateMs = item.eta ? Date.parse(item.eta) : NaN

                return (
                  <div key={item.id} className="space-y-1 py-2.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <Badge
                        variant="outline"
                        className={`px-1.5 py-0 text-[10px] font-hud uppercase tracking-wider ${
                          item.community
                            ? 'border-void/40 bg-void/10 text-void'
                            : 'border-primary/40 bg-primary/10 text-primary'
                        }`}
                      >
                        {item.community ? 'Community' : 'Official'}
                      </Badge>
                      {Number.isFinite(dateMs) && (
                        <span className="tabular-nums text-muted-foreground">
                          {new Date(dateMs).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      )}
                    </div>
                    {external ? (
                      <a
                        href={external}
                        className="line-clamp-2 text-sm font-medium text-foreground hover:text-primary hover:underline"
                      >
                        {title}
                      </a>
                    ) : (
                      <p className="line-clamp-2 text-sm font-medium text-foreground">
                        {title}
                      </p>
                    )}
                  </div>
                )
              })}
              {filteredNews.length === 0 && (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  No dispatches available.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </ExpandableCard>
  )
}

type NewsFilter = 'all' | 'official' | 'community' | 'priority'

function NewsRoom({
  isLoading,
  data,
}: {
  isLoading: boolean
  data?: NewsItem[]
}) {
  const [category, setCategory] = useState<NewsFilter>('all')
  const [query, setQuery] = useState('')
  const [heroImgFailed, setHeroImgFailed] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()

    return (data ?? []).filter((item) => {
      if (category === 'official' && item.community) return false

      if (category === 'community' && !item.community) return false

      if (category === 'priority' && !item.priority) return false

      if (q && !item.title.toLowerCase().includes(q)) return false

      return true
    })
  }, [category, data, query])

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-44 w-full bg-secondary" />
        <Skeleton className="h-20 w-full bg-secondary" />
        <Skeleton className="h-20 w-full bg-secondary" />
      </div>
    )
  }

  const hero = filtered.at(0)
  const rest = filtered.slice(1)

  const heroImageUrl =
    hero?.imageUrl && /^https?:\/\//i.test(hero.imageUrl) && !heroImgFailed
      ? hero.imageUrl
      : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={category}
          onValueChange={(value) => {
            if (
              value === 'all' ||
              value === 'official' ||
              value === 'community' ||
              value === 'priority'
            ) {
              setCategory(value)
            }
          }}
        >
          <TabsList aria-label="Newsroom filter">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="official">Official</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="priority">Priority</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-64">
          <SearchIcon
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
          />
          <Label htmlFor="newsroom-filter" className="sr-only">
            Filter dispatches
          </Label>
          <Input
            id="newsroom-filter"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter dispatches…"
            className="h-9 border-input bg-background pl-8 text-xs"
          />
        </div>
      </div>

      {hero ? (
        <article className="overflow-clip rounded-lg border border-border bg-background/60">
          <div className="relative aspect-[16/6] w-full overflow-clip border-b border-border bg-card">
            {heroImageUrl ? (
              <img
                src={heroImageUrl}
                alt=""
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <TrackerArtworkScene
                scene="astrolabe"
                className="h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"
            />
          </div>
          <div className="space-y-2 p-5">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge
                variant="outline"
                className="border-primary/40 bg-primary/10 font-hud text-[10px] uppercase tracking-wider text-primary"
              >
                {hero.community ? 'Community Spotlight' : 'Official Dispatch'}
              </Badge>
              {hero.priority && (
                <Badge
                  variant="outline"
                  className="border-steel/40 bg-steel/15 font-hud text-[10px] uppercase tracking-wider text-steel"
                >
                  Priority
                </Badge>
              )}
              {hero.eta && Number.isFinite(Date.parse(hero.eta)) && (
                <span className="tabular-nums text-muted-foreground">
                  {new Date(Date.parse(hero.eta)).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>
            <h2 className="font-display text-xl font-semibold tracking-wide text-foreground sm:text-2xl">
              {hero.url && /^https?:\/\//i.test(hero.url) ? (
                <a
                  href={hero.url}
                  className="inline-flex items-start gap-2 hover:text-primary hover:underline"
                >
                  <span>{safeText(hero.title) || 'Featured Transmission'}</span>
                  <ArrowUpRight className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
                </a>
              ) : (
                safeText(hero.title) || 'Featured Transmission'
              )}
            </h2>
          </div>
        </article>
      ) : (
        <p className="py-8 text-center text-sm text-muted-foreground">
          No dispatches matched your filter.
        </p>
      )}

      {rest.length > 0 && (
        <div className="grid gap-3 md:grid-cols-2">
          {rest.map((item) => {
            const title = safeText(item.title) || 'Untitled dispatch'
            const dateMs = item.eta ? Date.parse(item.eta) : NaN

            const external =
              item.url && /^https?:\/\//i.test(item.url) ? item.url : null

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between gap-2 rounded-md border border-border bg-background/50 p-4 transition-colors hover:border-primary/45"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <Badge
                    variant="outline"
                    className={`px-1.5 py-0 font-hud text-[10px] uppercase tracking-wider ${
                      item.community
                        ? 'border-void/40 bg-void/10 text-void'
                        : 'border-primary/40 bg-primary/10 text-primary'
                    }`}
                  >
                    {item.community ? 'Community' : 'Official'}
                  </Badge>
                  {Number.isFinite(dateMs) && (
                    <span className="tabular-nums text-muted-foreground">
                      {new Date(dateMs).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-semibold leading-snug text-foreground">
                  {external ? (
                    <a
                      href={external}
                      className="inline-flex items-start gap-1.5 hover:text-primary hover:underline"
                    >
                      <span>{title}</span>
                      <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                  ) : (
                    title
                  )}
                </h3>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
