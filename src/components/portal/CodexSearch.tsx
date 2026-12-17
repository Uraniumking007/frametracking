import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { rankItem } from '@tanstack/match-sorter-utils'
import { Search as SearchIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import type { Platform } from '@/lib/warframe/api'
import {
  useAlerts,
  useInvasions,
  useNews,
  useNormalFissures,
  useSortie,
  useSteelPathFissures,
} from '@/lib/warframe/queries'

export type CodexRouteEntry = {
  key: string
  label: string
  to: string
  category: string
  keywords?: string[]
}

type SearchEntry = {
  id: string
  label: string
  sublabel: string
  category: string
  to: string
  searchText: string
}

export function CodexSearch({
  platform,
  routes,
}: {
  platform: Platform
  routes: readonly CodexRouteEntry[]
}) {
  const navigate = useNavigate()
  const [searchText, setSearchText] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement | null>(null)
  const dropdownRef = useRef<HTMLDivElement | null>(null)

  const normalFissures = useNormalFissures(platform)
  const steelFissures = useSteelPathFissures(platform)
  const invasions = useInvasions(platform)
  const alerts = useAlerts(platform)
  const sortie = useSortie(platform)
  const news = useNews(platform)

  const liveSearchCatalog = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = routes.map((route) => ({
      id: `route-${route.key}`,
      label: route.label,
      sublabel: route.to === '/' ? 'Command Deck' : route.to.slice(1),
      category: route.category,
      to: route.to,
      searchText: [
        route.label,
        route.key,
        route.category,
        ...(route.keywords ?? []),
      ].join(' '),
    }))

    for (const fissure of (normalFissures.data ?? []).slice(0, 12)) {
      const node = fissure.resolvedNodeLabel || fissure.node
      const mission = fissure.missionType || 'Fissure'

      entries.push({
        id: `nf-${fissure.id ?? node}-${fissure.tier}`,
        label: node,
        sublabel: `${fissure.tier} · ${mission} · ${fissure.timeLeft || 'Active'}`,
        category: 'Fissure',
        to: '/fissures',
        searchText: `${node} ${fissure.tier} ${mission} normal fissure`,
      })
    }

    for (const fissure of (steelFissures.data ?? []).slice(0, 12)) {
      const node = fissure.resolvedNodeLabel || fissure.node
      const mission = fissure.missionType || 'Steel Path Fissure'

      entries.push({
        id: `sp-${fissure.id ?? node}-${fissure.tier}`,
        label: node,
        sublabel: `Steel Path · ${fissure.tier} · ${mission}`,
        category: 'Steel Path',
        to: '/fissures',
        searchText: `${node} ${fissure.tier} ${mission} steel path fissure`,
      })
    }

    for (const inv of (invasions.data ?? []).slice(0, 8)) {
      if (inv.Completed) continue

      const node = inv.resolvedNodeLabel || inv.Node || inv.node || 'Sector'
      const rewards = inv.resolvedRewardText || 'Invasion'

      entries.push({
        id: `inv-${inv.id ?? inv._id?.$oid ?? node}`,
        label: node,
        sublabel: rewards,
        category: 'Invasion',
        to: '/invasions',
        searchText: `${node} ${rewards} ${inv.resolvedAttackerFaction ?? ''} ${inv.resolvedDefenderFaction ?? ''} invasion`,
      })
    }

    for (const alert of (alerts.data ?? []).slice(0, 6)) {
      const node = alert.resolvedNodeLabel || alert.Node || 'Alert'

      const rewards =
        alert.resolvedRewards?.join(', ') ||
        alert.resolvedDescription ||
        'Active Alert'

      entries.push({
        id: `al-${alert.id}`,
        label: node,
        sublabel: rewards,
        category: 'Alert',
        to: '/alerts',
        searchText: `${node} ${rewards} alert`,
      })
    }

    if (sortie.data?.boss) {
      const boss = sortie.data.boss.replaceAll('_', ' ')

      entries.push({
        id: 'live-sortie-boss',
        label: `${boss} Sortie`,
        sublabel: `${sortie.data.faction || 'Daily'} · ${sortie.data.eta}`,
        category: 'Sortie',
        to: '/sortie',
        searchText: `${boss} ${sortie.data.faction} sortie daily`,
      })
    }

    for (const article of (news.data ?? []).slice(0, 8)) {
      entries.push({
        id: `news-${article.id}`,
        label: article.title,
        sublabel: article.community ? 'Community Spotlight' : 'Official Dispatch',
        category: 'Dispatch',
        to: '/news',
        searchText: `${article.title} news dispatch`,
      })
    }

    return entries
  }, [
    alerts.data,
    invasions.data,
    news.data,
    normalFissures.data,
    routes,
    sortie.data,
    steelFissures.data,
  ])

  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase()

    if (!query) return []

    return liveSearchCatalog
      .flatMap((entry) => {
        const rank = rankItem(entry.searchText.toLowerCase(), query)

        return rank.passed ? [{ ...entry, rank }] : []
      })
      .sort((a, b) => a.rank.rank - b.rank.rank)
      .slice(0, 8)
  }, [liveSearchCatalog, searchText])

  function handleSearchSubmit(entry?: SearchEntry) {
    const target = entry || searchResults.at(selectedIndex)

    if (!target) return

    void navigate({
      to: target.to,
      params: (prev) => prev,
      search: (prev) => prev,
    })
    setSearchText('')
    setSelectedIndex(0)
    setIsOpen(false)
    searchRef.current?.blur()
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().includes('MAC')

      if (
        (isMac && e.metaKey && e.key.toLowerCase() === 'k') ||
        (!isMac && e.ctrlKey && e.key.toLowerCase() === 'k')
      ) {
        e.preventDefault()
        searchRef.current?.focus()
        setIsOpen(true)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()

      if (searchResults.length > 0) handleSearchSubmit()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex((prev) =>
        Math.min(prev + 1, Math.max(0, searchResults.length - 1)),
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex((prev) => Math.max(prev - 1, 0))
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      searchRef.current?.blur()
    }
  }

  useEffect(() => {
    if (dropdownRef.current && selectedIndex >= 0) {
      const selectedElement = dropdownRef.current.children.item(selectedIndex)

      if (selectedElement) selectedElement.scrollIntoView({ block: 'nearest' })
    }
  }, [selectedIndex])

  return (
    <div className="relative col-span-2 row-start-2 w-full sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:max-w-md sm:justify-self-end">
      <div className="relative">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          placeholder="Search Codex, nodes, relics, or news… (⌘K)"
          aria-label="Search Codex routes and live missions"
          ref={searchRef}
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value)
            setSelectedIndex(0)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          onBlur={() => {
            setTimeout(() => setIsOpen(false), 200)
          }}
          onKeyDown={handleKeyDown}
          className="h-10 border-input bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/60"
        />
      </div>

      {isOpen && searchText.trim() && searchResults.length > 0 && (
        <div
          ref={dropdownRef}
          className="scroll-region-bounded absolute top-full z-50 mt-1.5 max-h-80 w-full rounded-lg border border-border bg-popover shadow-2xl"
        >
          {searchResults.map((entry, index) => (
            <button
              key={entry.id}
              aria-label={`${entry.label}, ${entry.category}`}
              type="button"
              onClick={() => handleSearchSubmit(entry)}
              onMouseEnter={() => setSelectedIndex(index)}
              className={`w-full cursor-pointer border-b border-border/50 px-3.5 py-2.5 text-left transition-colors last:border-b-0 hover:bg-muted/80 ${
                index === selectedIndex
                  ? 'border-l-2 border-l-primary bg-muted/90'
                  : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium text-foreground">
                  {entry.label}
                </span>
                <Badge
                  variant="outline"
                  className="font-hud shrink-0 border-primary/40 bg-primary/10 px-1.5 py-0 text-[10px] uppercase tracking-wider text-primary"
                >
                  {entry.category}
                </Badge>
              </div>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {entry.sublabel}
              </p>
            </button>
          ))}
        </div>
      )}

      {isOpen && searchText.trim() && searchResults.length === 0 && (
        <div className="absolute top-full z-50 mt-1.5 w-full rounded-lg border border-border bg-popover p-4 shadow-2xl">
          <p className="text-center text-sm text-muted-foreground">
            No Codex matches for "{searchText}"
          </p>
        </div>
      )}
    </div>
  )
}
