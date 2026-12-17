import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BrandCrest } from '@/components/artwork/WarframeSigils'
import { useHydrated } from '@/hooks/use-hydrated'
import {
  setUiTheme,
  useDashboardPrefs,
  type UiTheme,
} from '@/lib/store/dashboardPrefs'

const themePills: Array<{ id: UiTheme; label: string }> = [
  { id: 'vitruvian', label: 'Vitruvian' },
  { id: 'lotus', label: 'Lotus' },
  { id: 'fortuna', label: 'Fortuna' },
  { id: 'kuva', label: 'Kuva' },
]

export default function Footer() {
  const [year] = useState(() => new Date().getFullYear())
  const hydrated = useHydrated()
  const prefs = useDashboardPrefs()
  const currentTheme = hydrated ? prefs.uiTheme : 'vitruvian'

  return (
    <footer className="mt-10 border-t border-border bg-sidebar/90 text-muted-foreground">
      <div className="mx-auto grid max-w-[92rem] gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-10">
        <div className="space-y-3">
          <Link
            to="/"
            search={(previous) => previous}
            className="inline-flex items-center gap-2.5 text-foreground hover:text-primary"
          >
            <BrandCrest className="size-8 shrink-0" />
            <span className="font-display text-base font-semibold tracking-wider">
              FrameTracking
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-secondary-foreground">
            Independent Warframe worldstate portal built for Tenno squads: live
            Void Fissures, Arbitrations, Archon Hunts, Bounties, and personal
            farming watchlists.
          </p>
          <div className="space-y-1.5 pt-1">
            <span className="font-hud block text-[11px] uppercase tracking-widest text-primary">
              Orbiter UI Skin
            </span>
            <div className="flex flex-wrap gap-1.5">
              {themePills.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={currentTheme === theme.id}
                  onClick={() => setUiTheme(theme.id)}
                  className={`cursor-pointer rounded border px-2 py-1 font-hud text-[11px] uppercase tracking-wider transition-colors ${
                    currentTheme === theme.id
                      ? 'border-primary bg-primary/15 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {theme.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <nav aria-label="Mission trackers" className="space-y-2.5">
          <h2 className="font-hud text-xs font-semibold uppercase tracking-widest text-primary">
            Mission Trackers
          </h2>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link to="/" search={(p) => p} className="hover:text-primary">
                Command Deck
              </Link>
            </li>
            <li>
              <Link to="/fissures" search={(p) => p} className="hover:text-primary">
                Void Fissures
              </Link>
            </li>
            <li>
              <Link to="/sortie" search={(p) => p} className="hover:text-primary">
                Daily Sortie
              </Link>
            </li>
            <li>
              <Link to="/archon-hunt" search={(p) => p} className="hover:text-primary">
                Weekly Archon Hunt
              </Link>
            </li>
            <li>
              <Link to="/arbitration" search={(p) => p} className="hover:text-primary">
                Arbitration Schedule
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="World and conflict trackers" className="space-y-2.5">
          <h2 className="font-hud text-xs font-semibold uppercase tracking-widest text-primary">
            World &amp; Conflict
          </h2>
          <ul className="space-y-1.5 text-sm">
            <li>
              <Link to="/cycles" search={(p) => p} className="hover:text-primary">
                Open World Cycles
              </Link>
            </li>
            <li>
              <Link to="/bounties" search={(p) => p} className="hover:text-primary">
                Syndicate Bounties
              </Link>
            </li>
            <li>
              <Link to="/invasions" search={(p) => p} className="hover:text-primary">
                Faction Invasions
              </Link>
            </li>
            <li>
              <Link to="/alerts" search={(p) => p} className="hover:text-primary">
                Active Alerts
              </Link>
            </li>
            <li>
              <Link to="/events" search={(p) => p} className="hover:text-primary">
                Special Events
              </Link>
            </li>
            <li>
              <Link to="/news" search={(p) => p} className="hover:text-primary">
                Codex Newsroom
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label="Tenno community resources" className="space-y-2.5">
          <h2 className="font-hud text-xs font-semibold uppercase tracking-widest text-primary">
            Tenno Resources
          </h2>
          <ul className="space-y-1.5 text-sm">
            <li>
              <a
                className="hover:text-primary"
                href="https://www.warframe.com/droptables"
              >
                Official Drop Tables ↗
              </a>
            </li>
            <li>
              <a
                className="hover:text-primary"
                href="https://www.warframe.com/"
              >
                Warframe Official Site ↗
              </a>
            </li>
            <li>
              <a
                className="hover:text-primary"
                href="https://wiki.warframe.com/"
              >
                Warframe Wiki ↗
              </a>
            </li>
            <li>
              <a
                className="hover:text-primary"
                href="https://warframe.market/"
              >
                Warframe.Market ↗
              </a>
            </li>
            <li>
              <a
                className="hover:text-primary"
                href="https://github.com/Uraniumking007/frametracking"
              >
                Source Code ↗
              </a>
            </li>
          </ul>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-5 text-xs sm:col-span-2 lg:col-span-4">
          <p>© {year} FrameTracking · Unaffiliated community Warframe portal.</p>
          <p className="font-hud tracking-wider uppercase text-muted-foreground">
            Warframe &amp; Digital Extremes assets remain property of their owners
          </p>
        </div>
      </div>
    </footer>
  )
}
