import { afterEach, describe, expect, it } from 'vitest'
import {
  DECK_CARD_CATALOG,
  deckLayoutActions,
  isCardPinned,
  useDeckLayout,
} from './deckLayoutStore'

afterEach(() => {
  deckLayoutActions.clearPins()
})

describe('deckLayoutStore', () => {
  it('exposes the full 13-card catalog and hook', () => {
    expect(useDeckLayout).toBeTypeOf('function')
    expect(DECK_CARD_CATALOG).toHaveLength(13)
  })

  it('pins, unpins, and promotes cards while preserving order', () => {
    deckLayoutActions.togglePin('sortie')
    deckLayoutActions.togglePin('cycles')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'cycles'])
    expect(deckLayoutActions.snapshot().lastAnnouncement).toContain('Open World Cycles')
    expect(isCardPinned(deckLayoutActions.snapshot().pinnedIds, 'sortie')).toBe(true)
    expect(isCardPinned(deckLayoutActions.snapshot().pinnedIds, 'alerts')).toBe(false)

    deckLayoutActions.togglePin('sortie')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['cycles'])

    deckLayoutActions.promoteToFirst('arbitration')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['arbitration', 'cycles'])

    deckLayoutActions.clearPins()
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual([])
  })

  it('reorders pinned cards earlier and later safely across boundaries', () => {
    deckLayoutActions.togglePin('sortie')
    deckLayoutActions.togglePin('archon')
    deckLayoutActions.togglePin('cycles')

    deckLayoutActions.movePinned('sortie', 'earlier')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'archon', 'cycles'])

    deckLayoutActions.movePinned('cycles', 'earlier')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'cycles', 'archon'])

    deckLayoutActions.movePinned('cycles', 'later')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'archon', 'cycles'])

    deckLayoutActions.movePinned('cycles', 'later')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'archon', 'cycles'])

    deckLayoutActions.movePinned('alerts', 'earlier')
    expect(deckLayoutActions.snapshot().pinnedIds).toEqual(['sortie', 'archon', 'cycles'])
  })

  it('toggles checklist collapsed state cleanly', () => {
    const initial = deckLayoutActions.snapshot().checklistCollapsed

    deckLayoutActions.toggleChecklistCollapsed()
    expect(deckLayoutActions.snapshot().checklistCollapsed).toBe(!initial)

    deckLayoutActions.toggleChecklistCollapsed()
    expect(deckLayoutActions.snapshot().checklistCollapsed).toBe(initial)
  })
})
