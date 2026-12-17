import { z } from 'zod'
import { Store } from '@tanstack/store'
import { useStore } from '@tanstack/react-store'
import type { Fissure } from '@/lib/warframe/types'

export type WatchPathMode = 'all' | 'normal' | 'steel'

export type WatchlistState = {
  tiers: string[]
  missionTypes: string[]
  keywords: string[]
  pathMode: WatchPathMode
}

type WatchPreset = 'fast-relics' | 'invasion-parts' | 'steel-endgame' | 'clear'

const STORAGE_KEY = 'frametracking_watchlist_v1'

const watchlistSchema = z
  .object({
    tiers: z.array(z.string()),
    missionTypes: z.array(z.string()),
    keywords: z.array(z.string()),
    pathMode: z.enum(['all', 'normal', 'steel']),
  })
  .partial()

const defaultWatchlist: WatchlistState = {
  tiers: ['Omnia', 'Axi'],
  missionTypes: ['Capture', 'Extermination', 'Disruption'],
  keywords: ['Forma', 'Nitain', 'Catalyst', 'Reactor', 'Fieldron'],
  pathMode: 'all',
}

function loadWatchlist(): WatchlistState {
  if (typeof window === 'undefined') {
    return defaultWatchlist
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) return defaultWatchlist
    const parsed = watchlistSchema.safeParse(JSON.parse(raw))

    if (parsed.success) {
      return {
        tiers: parsed.data.tiers ?? defaultWatchlist.tiers,
        missionTypes: parsed.data.missionTypes ?? defaultWatchlist.missionTypes,
        keywords: parsed.data.keywords ?? defaultWatchlist.keywords,
        pathMode: parsed.data.pathMode ?? defaultWatchlist.pathMode,
      }
    }
  } catch (error) {
    console.warn('Failed to load watchlist preferences:', error)
  }

  return defaultWatchlist
}

function saveWatchlist(state: WatchlistState): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (error) {
    console.warn('Failed to save watchlist preferences:', error)
  }
}

const watchlistStore = new Store<WatchlistState>(loadWatchlist())

watchlistStore.subscribe(({ currentVal }) => {
  saveWatchlist(currentVal)
})

/**
 * Subscribe to the persisted Tenno farming watchlist store.
 */
export function useWatchlist(): WatchlistState {
  return useStore(watchlistStore)
}

function toggleStringItem(items: string[], target: string): string[] {
  const lower = target.toLowerCase()
  const exists = items.some((entry) => entry.toLowerCase() === lower)

  return exists
    ? items.filter((entry) => entry.toLowerCase() !== lower)
    : [...items, target]
}

const presetConfigs = new Map<WatchPreset, WatchlistState>([
  [
    'fast-relics',
    {
      tiers: ['Lith', 'Meso', 'Neo', 'Axi', 'Omnia'],
      missionTypes: ['Capture', 'Extermination', 'Rescue'],
      keywords: ['Forma', 'Catalyst', 'Reactor'],
      pathMode: 'all',
    },
  ],
  [
    'invasion-parts',
    {
      tiers: ['Omnia'],
      missionTypes: ['Disruption', 'Void Cascade'],
      keywords: [
        'Forma',
        'Reactor',
        'Catalyst',
        'Fieldron',
        'Mutagen',
        'Detonite',
        'Exilus',
      ],
      pathMode: 'all',
    },
  ],
  [
    'steel-endgame',
    {
      tiers: ['Axi', 'Omnia', 'Requiem'],
      missionTypes: ['Void Cascade', 'Disruption', 'Survival', 'Alchemy'],
      keywords: ['Forma', 'Kuva', 'Steel', 'Umbra'],
      pathMode: 'steel',
    },
  ],
  [
    'clear',
    {
      tiers: [],
      missionTypes: [],
      keywords: [],
      pathMode: 'all',
    },
  ],
])

/**
 * Mutators for the Tenno farming watchlist store.
 */
export const watchlistActions = {
  toggleTier(tier: string): void {
    watchlistStore.setState((prev) => ({
      ...prev,
      tiers: toggleStringItem(prev.tiers, tier),
    }))
  },
  toggleMissionType(missionType: string): void {
    watchlistStore.setState((prev) => ({
      ...prev,
      missionTypes: toggleStringItem(prev.missionTypes, missionType),
    }))
  },
  setPathMode(pathMode: WatchPathMode): void {
    watchlistStore.setState((prev) => ({
      ...prev,
      pathMode,
    }))
  },
  addKeyword(rawKeyword: string): void {
    const trimmed = rawKeyword.trim()

    if (!trimmed) return

    watchlistStore.setState((prev) => {
      const lower = trimmed.toLowerCase()
      const duplicate = prev.keywords.some((k) => k.toLowerCase() === lower)

      if (duplicate || prev.keywords.length >= 12) return prev

      return {
        ...prev,
        keywords: [...prev.keywords, trimmed],
      }
    })
  },
  removeKeyword(keyword: string): void {
    const lower = keyword.toLowerCase()

    watchlistStore.setState((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((k) => k.toLowerCase() !== lower),
    }))
  },
  applyPreset(preset: WatchPreset): void {
    const next = presetConfigs.get(preset)

    if (!next) return

    watchlistStore.setState({
      tiers: [...next.tiers],
      missionTypes: [...next.missionTypes],
      keywords: [...next.keywords],
      pathMode: next.pathMode,
    })
  },
}

/**
 * Determine whether a Void Fissure matches the player's active watchlist rules.
 */
export function matchesFissureWatch(
  fissure: Fissure,
  isSteelPath: boolean,
  watch: WatchlistState,
): boolean {
  if (watch.pathMode === 'normal' && isSteelPath) return false

  if (watch.pathMode === 'steel' && !isSteelPath) return false

  if (watch.tiers.length === 0 && watch.missionTypes.length === 0) {
    return false
  }

  const tierOk =
    watch.tiers.length === 0 ||
    watch.tiers.some((t) => t.toLowerCase() === fissure.tier.toLowerCase())

  const missionLabel = (fissure.missionType ?? '').toLowerCase()

  const missionOk =
    watch.missionTypes.length === 0 ||
    watch.missionTypes.some((m) => missionLabel.includes(m.toLowerCase()))

  return tierOk && missionOk
}

/**
 * Return the first watched keyword found case-insensitively inside reward or node text.
 */
export function matchesKeywordWatch(
  text: string,
  keywords: readonly string[],
): string | null {
  const normalized = text.toLowerCase()

  if (!normalized) return null

  for (const keyword of keywords) {
    const clean = keyword.trim().toLowerCase()

    if (clean && normalized.includes(clean)) {
      return keyword
    }
  }

  return null
}
