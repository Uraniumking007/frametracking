import { Link } from '@tanstack/react-router'

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400">
      <div className="mx-auto grid max-w-[92rem] gap-6 px-4 py-7 sm:grid-cols-[1fr_auto] sm:items-start sm:px-6 lg:px-10">
        <div className="space-y-2">
          <Link to="/" search={(previous) => previous} className="text-sm font-semibold tracking-tight text-slate-100 hover:text-teal-300">
            FrameTracking
          </Link>
          <p className="text-xs">Independent Warframe tracker using public game data.</p>
        </div>
        <nav aria-label="Project resources" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
          <a className="hover:text-teal-300" href="https://www.warframe.com/droptables">Drop tables</a>
          <a className="hover:text-teal-300" href="https://github.com/Uraniumking007/frametracking">Source code</a>
        </nav>
        <p className="border-t border-slate-800 pt-4 text-xs sm:col-span-2">© {new Date().getFullYear()} FrameTracking</p>
      </div>
    </footer>
  )
}
