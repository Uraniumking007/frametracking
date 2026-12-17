import { RotateCcw, Settings as SettingsIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  resetPrefs,
  setUiTheme,
  togglePref,
  useDashboardPrefs,
  type DashboardPrefs,
  type UiTheme,
} from '@/lib/store/dashboardPrefs'
import { deckLayoutActions, useDeckLayout } from '@/lib/store/deckLayoutStore'

export type ThemeChoice = {
  id: UiTheme
  label: string
  swatch: string
  note: string
}

type ToggleKey = Exclude<keyof DashboardPrefs, 'uiTheme'>

const portalPrefDefs: Array<{ key: ToggleKey; label: string }> = [
  { key: 'showSpotlight', label: 'Editorial Lead Spotlight' },
  { key: 'showWatchlist', label: 'Tenno Farming Watchlist' },
  { key: 'showChecklist', label: 'Daily / Weekly Reset Checklist' },
  { key: 'showOmniFirst', label: 'Prioritize Omnia Fissures' },
]

const trackerPrefDefs: Array<{ key: ToggleKey; label: string }> = [
  { key: 'showFissures', label: 'Void Fissures' },
  { key: 'showSortie', label: 'Daily Sortie' },
  { key: 'showArchon', label: 'Weekly Archon Hunt' },
  { key: 'showBounties', label: 'Bounties & SP Incursions' },
  { key: 'showInvasions', label: 'Faction Invasions' },
  { key: 'showAlerts', label: 'Active Alerts' },
  { key: 'showEvents', label: 'Special Events' },
  { key: 'showArbitration', label: 'Arbitration Schedule' },
  { key: 'showCycles', label: 'Open World Cycles' },
  { key: 'showNews', label: 'Codex News Wire' },
]

export function PortalSettingsDialog({
  themes,
  activeThemeId,
}: {
  themes: readonly ThemeChoice[]
  activeThemeId: UiTheme
}) {
  const prefs = useDashboardPrefs()
  const { pinnedIds } = useDeckLayout()

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md border border-input bg-card text-secondary-foreground transition-colors hover:border-primary/70 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          aria-label="Portal and dashboard settings"
        >
          <SettingsIcon size={19} aria-hidden="true" />
        </button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="dark max-h-[85dvh] overflow-auto border-border bg-background text-foreground sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="font-display tracking-wide text-foreground">
            Portal &amp; Codex Configuration
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5 py-2">
          <div>
            <h3 className="codex-kicker mb-2.5">Orbiter UI Theme</h3>
            <div className="grid grid-cols-2 gap-2">
              {themes.map((theme) => {
                const active = activeThemeId === theme.id

                return (
                  <button
                    key={theme.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setUiTheme(theme.id)}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-left transition-colors ${
                      active
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border bg-card text-secondary-foreground hover:bg-muted'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <span className="text-xs font-medium">{theme.label}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <h3 className="codex-kicker mb-2.5">Portal Modules</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {portalPrefDefs.map((p) => (
                <div
                  key={p.key}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2"
                >
                  <Label
                    htmlFor={`pref-${p.key}`}
                    className="cursor-pointer text-xs text-foreground"
                  >
                    {p.label}
                  </Label>
                  <Switch
                    id={`pref-${p.key}`}
                    checked={Boolean(prefs[p.key])}
                    onCheckedChange={() => togglePref(p.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="codex-kicker mb-2.5">Live Tracker Feeds</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {trackerPrefDefs.map((p) => (
                <div
                  key={p.key}
                  className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2"
                >
                  <Label
                    htmlFor={`pref-${p.key}`}
                    className="cursor-pointer text-xs text-foreground"
                  >
                    {p.label}
                  </Label>
                  <Switch
                    id={`pref-${p.key}`}
                    checked={Boolean(prefs[p.key])}
                    onCheckedChange={() => togglePref(p.key)}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
            {pinnedIds.length > 0 ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => deckLayoutActions.clearPins()}
              >
                Clear {pinnedIds.length} Pinned Card
                {pinnedIds.length === 1 ? '' : 's'}
              </Button>
            ) : (
              <span />
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                resetPrefs()
                deckLayoutActions.clearPins()
              }}
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Restore Defaults
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
