import type { ReactNode } from 'react'
import { useSearch } from '@tanstack/react-router'
import { PortalSidebarRail } from '@/components/portal/PortalSidebarRail'
import { TrackerBanner } from '@/components/TrackerBanner'
import { Button } from '@/components/ui/button'
import { useHydrated } from '@/hooks/use-hydrated'
import { validatePlatform } from '@/lib/warframe/platform'

export function TrackerPage({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  const hydrated = useHydrated()
  const search: { platform?: string } = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  return (
    <main className="min-h-screen text-foreground">
      <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
        <TrackerBanner title={title} />
        <div className="tracker-portal-grid">
          <div className="codex-panel tracker-content min-w-0 space-y-6 p-4 sm:p-6">
            {children}
          </div>
          <aside aria-label="Portal widgets" className="min-w-0">
            {hydrated && (
              <PortalSidebarRail platform={platform} currentTitle={title} />
            )}
          </aside>
        </div>
      </div>
    </main>
  )
}

export function TrackerLoadError({
  subject,
  retry,
}: {
  subject: string
  retry: () => void
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3"
    >
      <p className="text-sm text-secondary-foreground">
        Couldn’t load {subject}.
      </p>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="dark"
        onClick={retry}
      >
        Try again
      </Button>
    </div>
  )
}
