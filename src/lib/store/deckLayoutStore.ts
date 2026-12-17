import { z } from 'zod'
import { Store } from '@tanstack/store'
import { useStore } from '@tanstack/react-store'

const deckCardIdSchema = z.enum([
  'normal-fissures',
  'steel-fissures',
  'sortie',
  'archon',
  'bounties',
  'incursions',
  'invasions',
  'alerts',
  'events',
  'watchlist',
  'cycles',
  'arbitration',
  'news',
])

export type DeckCardId = z.infer<typeof deckCardIdSchema>

export type DeckCardMeta = {
  id: DeckCardId
  label: string
  category: 'Relic Ops' | 'Endgame' | 'Contracts' | 'Conflict' | 'Intel'
}

export const DECK_CARD_CATALOG: readonly DeckCardMeta[] = [
  { id: 'normal-fissures', label: 'Normal Fissures', category: 'Relic Ops' },
  { id: 'steel-fissures', label: 'Steel Path Fissures', category: 'Relic Ops' },
  { id: 'sortie', label: 'Daily Sortie', category: 'Endgame' },
  { id: 'archon', label: 'Weekly Archon Hunt', category: 'Endgame' },
  { id: 'bounties', label: 'Syndicate Bounties', category: 'Contracts' },
  { id: 'incursions', label: 'Steel Path Incursions', category: 'Contracts' },
  { id: 'invasions', label: 'Faction Invasions', category: 'Conflict' },
  { id: 'alerts', label: 'Active Alerts', category: 'Conflict' },
  { id: 'events', label: 'Special Events', category: 'Conflict' },
  { id: 'watchlist', label: 'Farming Watchlist', category: 'Intel' },
  { id: 'cycles', label: 'Open World Cycles', category: 'Intel' },
  { id: 'arbitration', label: 'Arbitration Schedule', category: 'Intel' },
  { id: 'news', label: 'Codex News Wire', category: 'Intel' },
]

type DeckLayoutState = {
  pinnedIds: DeckCardId[]
  checklistCollapsed: boolean
  lastAnnouncement: string
}

const STORAGE_KEY = 'frametracking_deck_layout_v1'

const persistedLayoutSchema = z
  .object({
    pinnedIds: z.array(deckCardIdSchema),
    checklistCollapsed: z.boolean(),
  })
  .partial()

const defaultLayout: DeckLayoutState = {
  pinnedIds: [],
  checklistCollapsed: false,
  lastAnnouncement: '',
}

function getCardLabel(id: DeckCardId): string {
  return DECK_CARD_CATALOG.find((card) => card.id === id)?.label ?? id
}

function loadDeckLayout(): DeckLayoutState {
  if (typeof window === 'undefined') {
    return defaultLayout
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) return defaultLayout
    const parsed = persistedLayoutSchema.safeParse(JSON.parse(raw))

    if (parsed.success) {
      return {
        pinnedIds: Array.from(new Set(parsed.data.pinnedIds ?? [])),
        checklistCollapsed: parsed.data.checklistCollapsed ?? false,
        lastAnnouncement: '',
      }
    }
  } catch (error) {
    console.warn('Failed to load deck layout preferences:', error)
  }

  return defaultLayout
}

function saveDeckLayout(state: DeckLayoutState): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        pinnedIds: state.pinnedIds,
        checklistCollapsed: state.checklistCollapsed,
      }),
    )
  } catch (error) {
    console.warn('Failed to save deck layout preferences:', error)
  }
}

const deckLayoutStore = new Store<DeckLayoutState>(loadDeckLayout())

deckLayoutStore.subscribe(({ currentVal }) => {
  saveDeckLayout(currentVal)
})

function runWithDeckTransition(update: () => void): void {
  if (
    typeof window !== 'undefined' &&
    typeof document !== 'undefined' &&
    'startViewTransition' in document &&
    window.matchMedia('(prefers-reduced-motion: no-preference)').matches &&
    document.documentElement.dataset.motionPaused !== 'true'
  ) {
    document.startViewTransition(() => {
      update()
    })

    return
  }

  update()
}

/**
 * Subscribe to the persisted main deck pinning layout and checklist collapse state.
 */
export function useDeckLayout(): DeckLayoutState {
  return useStore(deckLayoutStore)
}

/**
 * Check whether a card is currently pinned to the Priority Deck.
 */
export function isCardPinned(
  pinnedIds: readonly DeckCardId[],
  id: DeckCardId,
): boolean {
  return pinnedIds.includes(id)
}

/**
 * Mutators for pinning, reordering, and resetting main deck cards and checklist visibility.
 */
export const deckLayoutActions = {
  snapshot(): DeckLayoutState {
    return deckLayoutStore.state
  },
  togglePin(id: DeckCardId): void {
    const label = getCardLabel(id)

    runWithDeckTransition(() => {
      deckLayoutStore.setState((prev) => {
        const alreadyPinned = prev.pinnedIds.includes(id)

        if (alreadyPinned) {
          return {
            ...prev,
            pinnedIds: prev.pinnedIds.filter((entry) => entry !== id),
            lastAnnouncement: `Unpinned ${label} from Priority Deck`,
          }
        }

        const nextPinned = [...prev.pinnedIds, id]

        return {
          ...prev,
          pinnedIds: nextPinned,
          lastAnnouncement: `Pinned ${label} to Priority Deck, position ${nextPinned.length} of ${nextPinned.length}`,
        }
      })
    })
  },
  movePinned(id: DeckCardId, direction: 'earlier' | 'later'): void {
    const label = getCardLabel(id)

    runWithDeckTransition(() => {
      deckLayoutStore.setState((prev) => {
        const index = prev.pinnedIds.indexOf(id)

        if (index === -1) return prev

        const targetIndex = direction === 'earlier' ? index - 1 : index + 1

        if (targetIndex < 0 || targetIndex >= prev.pinnedIds.length) {
          return prev
        }

        const nextPinned = [...prev.pinnedIds]
        const swapItem = nextPinned[targetIndex]

        nextPinned[targetIndex] = id
        nextPinned[index] = swapItem

        return {
          ...prev,
          pinnedIds: nextPinned,
          lastAnnouncement: `Moved ${label} to position ${targetIndex + 1} of ${nextPinned.length} in Priority Deck`,
        }
      })
    })
  },
  promoteToFirst(id: DeckCardId): void {
    const label = getCardLabel(id)

    runWithDeckTransition(() => {
      deckLayoutStore.setState((prev) => {
        const rest = prev.pinnedIds.filter((entry) => entry !== id)
        const nextPinned = [id, ...rest]

        return {
          ...prev,
          pinnedIds: nextPinned,
          lastAnnouncement: `Promoted ${label} to position 1 of ${nextPinned.length} in Priority Deck`,
        }
      })
    })
  },
  clearPins(): void {
    runWithDeckTransition(() => {
      deckLayoutStore.setState((prev) => ({
        ...prev,
        pinnedIds: [],
        lastAnnouncement: 'Cleared all pinned cards from Priority Deck',
      }))
    })
  },
  toggleChecklistCollapsed(): void {
    deckLayoutStore.setState((prev) => ({
      ...prev,
      checklistCollapsed: !prev.checklistCollapsed,
      lastAnnouncement: prev.checklistCollapsed
        ? 'Expanded Tenno Command Dossier'
        : 'Collapsed Tenno Command Dossier',
    }))
  },
}
