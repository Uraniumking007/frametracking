import { z } from 'zod'
import { useStore } from '@tanstack/react-store'
import { Store } from '@tanstack/store'

export type UiTheme = 'vitruvian' | 'lotus' | 'fortuna' | 'kuva'

export type DashboardPrefs = {
  showNews: boolean
  showArbitration: boolean
  showAlerts: boolean
  showEvents: boolean
  showFissures: boolean
  showBounties: boolean
  showSortie: boolean
  showArchon: boolean
  showInvasions: boolean
  showCycles: boolean
  showOmniFirst: boolean
  showSpotlight: boolean
  showWatchlist: boolean
  showChecklist: boolean
  pauseMotion: boolean
  uiTheme: UiTheme
}

type BooleanPrefKey = Exclude<keyof DashboardPrefs, 'uiTheme'>

const uiThemeSchema = z.enum(['vitruvian', 'lotus', 'fortuna', 'kuva'])

const prefsSchema = z
  .object({
    showNews: z.boolean(),
    showArbitration: z.boolean(),
    showAlerts: z.boolean(),
    showEvents: z.boolean(),
    showFissures: z.boolean(),
    showBounties: z.boolean(),
    showSortie: z.boolean(),
    showArchon: z.boolean(),
    showInvasions: z.boolean(),
    showCycles: z.boolean(),
    showOmniFirst: z.boolean(),
    showSpotlight: z.boolean(),
    showWatchlist: z.boolean(),
    showChecklist: z.boolean(),
    pauseMotion: z.boolean(),
    uiTheme: uiThemeSchema,
  })
  .partial()

const defaultPrefs: DashboardPrefs = {
  showNews: true,
  showArbitration: true,
  showAlerts: true,
  showEvents: true,
  showFissures: true,
  showBounties: true,
  showSortie: true,
  showArchon: true,
  showInvasions: true,
  showCycles: true,
  showOmniFirst: false,
  showSpotlight: true,
  showWatchlist: true,
  showChecklist: true,
  pauseMotion: false,
  uiTheme: 'vitruvian',
}

function loadPrefsFromStorage(): DashboardPrefs {
  if (typeof window === 'undefined') {
    return defaultPrefs
  }

  try {
    const raw = window.localStorage.getItem('dashboard_prefs')

    if (!raw) return defaultPrefs
    const parsed = prefsSchema.safeParse(JSON.parse(raw))

    if (parsed.success) {
      return { ...defaultPrefs, ...parsed.data }
    }
  } catch (error) {
    console.warn('Failed to load dashboard preferences from localStorage:', error)
  }

  return defaultPrefs
}

function savePrefsToStorage(prefs: DashboardPrefs): void {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem('dashboard_prefs', JSON.stringify(prefs))
  } catch (error) {
    console.warn('Failed to save dashboard preferences to localStorage:', error)
  }
}

const dashboardPrefsStore = new Store<DashboardPrefs>(loadPrefsFromStorage())

dashboardPrefsStore.subscribe(({ currentVal }) => {
  savePrefsToStorage(currentVal)
})

/**
 * Subscribe to the persisted dashboard and portal preferences store.
 */
export function useDashboardPrefs(): DashboardPrefs {
  return useStore(dashboardPrefsStore)
}

/**
 * Toggle a boolean dashboard or portal visibility preference.
 */
export function togglePref(key: BooleanPrefKey): void {
  if (typeof window === 'undefined') {
    return
  }

  dashboardPrefsStore.setState((prev) => ({
    ...prev,
    [key]: !prev[key],
  }))
}

/**
 * Switch the active Warframe UI color theme.
 */
export function setUiTheme(uiTheme: UiTheme): void {
  if (typeof window === 'undefined') {
    return
  }

  dashboardPrefsStore.setState((prev) => ({
    ...prev,
    uiTheme,
  }))
}

/**
 * Restore all dashboard preferences and theme settings to defaults.
 */
export function resetPrefs(): void {
  if (typeof window === 'undefined') {
    return
  }

  dashboardPrefsStore.setState(defaultPrefs)
}
