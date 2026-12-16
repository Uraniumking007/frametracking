import { useState } from 'react'
import { Link } from '@tanstack/react-router'

export default function Footer() {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <footer className="border-t border-border bg-background text-muted-foreground">
      <div className="mx-auto grid max-w-[92rem] gap-6 px-4 py-7 sm:grid-cols-[1fr_auto] sm:items-start sm:px-6 lg:px-10">
        <div className="space-y-2">
          <Link to="/" search={(previous) => previous} className="text-sm font-semibold tracking-tight text-foreground hover:text-primary">
            FrameTracking
          </Link>
          <p className="text-xs">Independent Warframe tracker using public game data.</p>
        </div>
        <nav aria-label="Project resources" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a className="hover:text-primary" href="https://www.warframe.com/droptables">Drop tables</a>
          <a className="hover:text-primary" href="https://github.com/Uraniumking007/frametracking">Source code</a>
        </nav>
        <p className="border-t border-border pt-4 text-xs sm:col-span-2">© {year} FrameTracking</p>
      </div>
    </footer>
  )
}
