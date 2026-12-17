import { useState } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { ChevronDown, Menu, Palette } from 'lucide-react'
import { BrandCrest } from '@/components/artwork/WarframeSigils'
import { PlatformSelect } from '@/components/PlatformSelect'
import {
  CodexSearch,
  type CodexRouteEntry,
} from '@/components/portal/CodexSearch'
import {
  PortalSettingsDialog,
  type ThemeChoice,
} from '@/components/portal/PortalSettingsDialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useHydrated } from '@/hooks/use-hydrated'
import { setUiTheme, useDashboardPrefs } from '@/lib/store/dashboardPrefs'
import { validatePlatform } from '@/lib/warframe/platform'

const routes: CodexRouteEntry[] = [
  {
    key: 'dashboard',
    label: 'Command Deck',
    to: '/',
    category: 'Portal',
    keywords: ['home', 'dashboard', 'main', 'origin'],
  },
  {
    key: 'fissures',
    label: 'Void Fissures',
    to: '/fissures',
    category: 'Relic Ops',
    keywords: ['fissure', 'relic', 'void', 'omnia', 'steel path'],
  },
  {
    key: 'bounties',
    label: 'Bounties & Incursions',
    to: '/bounties',
    category: 'Origin System',
    keywords: ['bounty', 'cavia', 'holdfasts', 'hex', 'incursions'],
  },
  {
    key: 'cycles',
    label: 'Open World Cycles',
    to: '/cycles',
    category: 'Origin System',
    keywords: ['cycle', 'cetus', 'vallis', 'cambion', 'deimos', 'eidolon'],
  },
  {
    key: 'sortie',
    label: 'Daily Sortie',
    to: '/sortie',
    category: 'Endgame Hunts',
    keywords: ['sortie', 'daily'],
  },
  {
    key: 'archon-hunt',
    label: 'Archon Hunt',
    to: '/archon-hunt',
    category: 'Endgame Hunts',
    keywords: ['archon', 'hunt', 'shard', 'narmer'],
  },
  {
    key: 'arbitration',
    label: 'Arbitration',
    to: '/arbitration',
    category: 'Endgame Hunts',
    keywords: ['arbi', 'arb', 'vitus', 'endless'],
  },
  {
    key: 'invasions',
    label: 'Invasions',
    to: '/invasions',
    category: 'System Conflict',
    keywords: ['invasion', 'fieldron', 'mutagen', 'detonite', 'forma'],
  },
  {
    key: 'alerts',
    label: 'Alerts',
    to: '/alerts',
    category: 'System Conflict',
    keywords: ['alert', 'lotus', 'gift'],
  },
  {
    key: 'events',
    label: 'Events',
    to: '/events',
    category: 'System Conflict',
    keywords: ['event', 'operation', 'thermia', 'plague'],
  },
  {
    key: 'news',
    label: 'Codex Newsroom',
    to: '/news',
    category: 'Dispatches',
    keywords: ['news', 'updates', 'patch', 'hotfix', 'community'],
  },
]

const uiThemes: ThemeChoice[] = [
  { id: 'vitruvian', label: 'Vitruvian Gold', swatch: '#e5be67', note: 'Orokin Gold & Void' },
  { id: 'lotus', label: 'Lotus Void', swatch: '#5ce1cf', note: 'Lua Cyan & Indigo' },
  { id: 'fortuna', label: 'Fortuna Neon', swatch: '#f472b6', note: 'Solaris Magenta' },
  { id: 'kuva', label: 'Crimson Kuva', swatch: '#f87171', note: 'Fortress Red' },
]

export default function Header() {
  const [drawer, setDrawer] = useState(false)
  const hydrated = useHydrated()
  const prefs = useDashboardPrefs()
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const activeThemeInfo =
    uiThemes.find((t) => t.id === (hydrated ? prefs.uiTheme : 'vitruvian')) ??
    uiThemes[0]

  return (
    <header className="relative z-40 border-b border-border bg-background/95 text-foreground backdrop-blur-md">
      <div className="mx-auto grid max-w-[92rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:px-6 lg:px-10">
        <Link
          to="/"
          search={(previous) => previous}
          className="group flex min-w-0 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <BrandCrest className="size-10 shrink-0 transition-transform duration-300 group-hover:scale-105" />
          <div className="min-w-0">
            <span className="font-display block truncate text-base font-semibold tracking-wider text-foreground sm:text-lg">
              FrameTracking
            </span>
            <span className="font-hud block truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              Origin System Portal
            </span>
          </div>
        </Link>

        <CodexSearch platform={platform} routes={routes} />

        <div className="col-start-2 row-start-1 flex items-center gap-2 sm:col-start-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`UI theme: ${activeThemeInfo.label}`}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/70 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                <span
                  aria-hidden="true"
                  className="size-2.5 rounded-full border border-white/25"
                  style={{ backgroundColor: activeThemeInfo.swatch }}
                />
                <Palette aria-hidden="true" className="size-4 text-primary sm:hidden" />
                <span className="font-hud hidden uppercase tracking-wider md:inline">
                  {activeThemeInfo.label.split(' ')[0]}
                </span>
                <ChevronDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-56 border-border bg-popover text-popover-foreground"
            >
              <DropdownMenuLabel className="font-hud text-xs uppercase tracking-widest text-primary">
                Orbiter UI Theme
              </DropdownMenuLabel>
              {uiThemes.map((theme) => (
                <DropdownMenuItem
                  key={theme.id}
                  onSelect={() => setUiTheme(theme.id)}
                  className="flex cursor-pointer items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="size-3 rounded-full border border-white/30"
                      style={{ backgroundColor: theme.swatch }}
                    />
                    <div>
                      <div className="text-sm font-medium">{theme.label}</div>
                      <div className="text-xs text-muted-foreground">{theme.note}</div>
                    </div>
                  </div>
                  {activeThemeInfo.id === theme.id && (
                    <span className="font-hud text-[10px] uppercase text-primary">
                      Active
                    </span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <PlatformSelect />

          <PortalSettingsDialog
            themes={uiThemes}
            activeThemeId={activeThemeInfo.id}
          />
        </div>
      </div>

      <nav aria-label="Primary" className="border-t border-border bg-card/55">
        <div className="mx-auto hidden max-w-[92rem] items-center gap-x-5 px-4 sm:flex sm:px-6 lg:px-10">
          {routes.map(
            (route) =>
              ['dashboard', 'fissures', 'bounties', 'cycles', 'news'].includes(
                route.key,
              ) && (
                <Link
                  key={route.key}
                  to={route.to}
                  search={(previous) => previous}
                  activeOptions={{ exact: true }}
                  className="font-hud border-b-2 border-transparent py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  activeProps={{ className: 'border-primary text-primary' }}
                >
                  {route.key === 'fissures'
                    ? 'Void Fissures'
                    : route.key === 'cycles'
                      ? 'World Cycles'
                      : route.label}
                </Link>
              ),
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="font-hud text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                Endgame Hunts <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuLabel className="font-hud text-xs uppercase tracking-widest text-primary">
                Endgame Rotations
              </DropdownMenuLabel>
              {routes.map(
                (r) =>
                  ['sortie', 'archon-hunt', 'arbitration'].includes(r.key) && (
                    <DropdownMenuItem key={r.key} asChild>
                      <Link
                        to={r.to}
                        search={(prev) => prev}
                        activeProps={{ className: 'text-primary' }}
                      >
                        {r.label}
                      </Link>
                    </DropdownMenuItem>
                  ),
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="font-hud text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground"
              >
                System Conflict <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="font-hud text-xs uppercase tracking-widest text-primary">
                  Origin Conflicts
                </DropdownMenuLabel>
                {routes.map(
                  (r) =>
                    ['invasions', 'alerts', 'events'].includes(r.key) && (
                      <DropdownMenuItem key={r.key} asChild>
                        <Link
                          to={r.to}
                          search={(prev) => prev}
                          activeProps={{ className: 'text-primary' }}
                        >
                          {r.label}
                        </Link>
                      </DropdownMenuItem>
                    ),
                )}
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              className="font-hud m-1 text-xs uppercase tracking-wider text-primary sm:hidden"
            >
              <Menu aria-hidden="true" />
              Browse Origin Codex
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            aria-describedby={undefined}
            className="overflow-y-auto p-6"
          >
            <SheetTitle className="font-display tracking-wide">
              Origin Codex
            </SheetTitle>
            <nav aria-label="Mobile Codex" className="mt-4 grid">
              {routes.map((r) => (
                <Link
                  key={r.key}
                  to={r.to}
                  search={(prev) => prev}
                  onClick={() => setDrawer(false)}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: 'text-primary font-semibold' }}
                  className="flex items-center justify-between border-b border-border py-3 text-sm"
                >
                  <span>{r.label}</span>
                  <span className="font-hud text-[10px] uppercase tracking-wider text-muted-foreground">
                    {r.category}
                  </span>
                </Link>
              ))}
            </nav>
            <div className="mt-6 space-y-2">
              <p className="codex-kicker">Orbiter UI Theme</p>
              <div className="grid grid-cols-2 gap-2">
                {uiThemes.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setUiTheme(theme.id)}
                    className={`rounded border px-2.5 py-2 text-left text-xs ${
                      activeThemeInfo.id === theme.id
                        ? 'border-primary bg-primary/15 text-foreground'
                        : 'border-border bg-card text-muted-foreground'
                    }`}
                  >
                    {theme.label}
                  </button>
                ))}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  )
}
