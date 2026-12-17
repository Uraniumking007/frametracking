import { describe, expect, it } from 'vitest'
import type { Fissure } from '@/lib/warframe/types'
import {
  matchesFissureWatch,
  matchesKeywordWatch,
  useWatchlist,
  watchlistActions,
  type WatchlistState,
} from './watchlistStore'

const omniaCascade: Fissure = {
  id: 'f1',
  node: 'SolNode231',
  resolvedNodeLabel: 'Everview Arc (Zariman)',
  tier: 'Omnia',
  missionType: 'Void Cascade',
  expiry: new Date(Date.now() + 600_000).toISOString(),
}

const lithCapture: Fissure = {
  id: 'f2',
  node: 'SolNode012',
  resolvedNodeLabel: 'Hepit (Void)',
  tier: 'Lith',
  missionType: 'Capture',
  expiry: new Date(Date.now() + 600_000).toISOString(),
}

describe('matchesFissureWatch', () => {
  it('matches fissures by tier, mission type, and Steel Path preference', () => {
    const watch: WatchlistState = {
      tiers: ['Omnia', 'Axi'],
      missionTypes: ['Void Cascade', 'Disruption'],
      keywords: [],
      pathMode: 'steel',
    }

    expect(matchesFissureWatch(omniaCascade, true, watch)).toBe(true)
    expect(matchesFissureWatch(omniaCascade, false, watch)).toBe(false)
    expect(matchesFissureWatch(lithCapture, true, watch)).toBe(false)
  })

  it('requires at least one tier or mission filter to avoid matching everything', () => {
    const emptyWatch: WatchlistState = {
      tiers: [],
      missionTypes: [],
      keywords: ['Forma'],
      pathMode: 'all',
    }

    expect(matchesFissureWatch(lithCapture, false, emptyWatch)).toBe(false)
  })

  it('allows matching on mission type alone when tiers are empty', () => {
    const captureOnly: WatchlistState = {
      tiers: [],
      missionTypes: ['Capture'],
      keywords: [],
      pathMode: 'normal',
    }

    expect(matchesFissureWatch(lithCapture, false, captureOnly)).toBe(true)
    expect(matchesFissureWatch(lithCapture, true, captureOnly)).toBe(false)
  })
})

describe('matchesKeywordWatch', () => {
  it('returns the matched keyword regardless of casing', () => {
    const keywords = ['Forma', 'Fieldron', 'Nitain']

    expect(matchesKeywordWatch('Built Forma Blueprint + 15000cr', keywords)).toBe(
      'Forma',
    )
    expect(matchesKeywordWatch('3x fieldron', keywords)).toBe('Fieldron')
    expect(matchesKeywordWatch('5000 Credits', keywords)).toBeNull()
  })
})

describe('watchlistActions presets', () => {
  it('applies presets cleanly and exposes store hook', () => {
    expect(useWatchlist).toBeTypeOf('function')
    watchlistActions.applyPreset('fast-relics')
    watchlistActions.applyPreset('clear')
    watchlistActions.applyPreset('steel-endgame')
    watchlistActions.toggleTier('Omnia')
  })
})
