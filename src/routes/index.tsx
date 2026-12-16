import { validatePlatform } from '@/lib/warframe/platform'
import { Skeleton } from "@/components/ui/skeleton";
import { TrackerBanner } from "@/components/TrackerBanner";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useHydrated } from "@/hooks/use-hydrated";
import { useDashboardPrefs } from "@/lib/store/dashboardPrefs";
import { NewsCard } from "@/components/dashboard/cards/NewsCard";
import { ArbitrationCard } from "@/components/dashboard/cards/ArbitrationCard";
import { AlertsCard } from "@/components/dashboard/cards/AlertsCard";
import { EventsCard } from "@/components/dashboard/cards/EventsCard";
import { NormalFissuresCard } from "@/components/dashboard/cards/NormalFissuresCard";
import { SteelPathFissuresCard } from "@/components/dashboard/cards/SteelPathFissuresCard";
import { BountiesCard } from "@/components/dashboard/cards/BountiesCard";
import { SteelPathIncursionsCard } from "@/components/dashboard/cards/SteelPathIncursionsCard";
import { SortieCard } from "@/components/dashboard/cards/SortieCard";
import { ArchonCard } from "@/components/dashboard/cards/ArchonCard";
import { InvasionsCard } from "@/components/dashboard/cards/InvasionsCard";
import { CyclesCard } from "@/components/dashboard/cards/CyclesCard";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

function Dashboard() {
  const isClient = useHydrated();

  // Don't render anything during SSR to avoid router hook issues
  if (!isClient) {
    return (
      <main
        aria-label="Loading dashboard"
        aria-busy="true"
        className="mx-auto min-h-screen max-w-[92rem] px-4 py-8 sm:px-6 lg:px-10"
      >
        <Skeleton className="mb-7 h-36 rounded-xl bg-muted" />
        <div className="dashboard-split">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-5 motion-safe:animate-pulse">
              <Skeleton className="h-6 w-40 rounded bg-secondary" />
              {Array.from({ length: 7 }, (_, j) => (
                <Skeleton key={j} className="h-12 rounded bg-muted/60" />
              ))}
            </div>
          ))}
        </div>
      </main>
    );
  }

  return <DashboardClient />;
}

function DashboardClient() {
  const prefs = useDashboardPrefs();
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const hasMissions =
    prefs.showSortie ||
    prefs.showFissures ||
    prefs.showAlerts ||
    prefs.showBounties ||
    prefs.showArchon ||
    prefs.showInvasions;

  const hasIntel =
    prefs.showArbitration ||
    prefs.showCycles ||
    prefs.showNews ||
    prefs.showEvents;

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
        <TrackerBanner title="Warframe dashboard" />
        <div className="dashboard-split">
          {hasMissions && (
            <section
              aria-labelledby="missions-heading"
              className="dashboard-missions min-w-0"
            >
              <h2 id="missions-heading" className="mb-2 text-lg font-semibold">
                Mission board
              </h2>
              {prefs.showSortie && <SortieCard platform={platform} />}
              {prefs.showFissures && (
                <div className="dashboard-fissures">
                  <NormalFissuresCard />
                  <SteelPathFissuresCard />
                </div>
              )}
              {prefs.showAlerts && <AlertsCard platform={platform} />}
              {prefs.showBounties && <BountiesCard />}
              {prefs.showBounties && <SteelPathIncursionsCard />}
              {prefs.showArchon && <ArchonCard />}
              {prefs.showInvasions && <InvasionsCard />}
            </section>
          )}
          {hasIntel && (
            <aside
              aria-labelledby="intel-heading"
              className="dashboard-intel min-w-0"
            >
              <h2 id="intel-heading" className="mb-2 text-lg font-semibold">
                Intel & rotations
              </h2>
              {prefs.showArbitration && <ArbitrationCard />}
              {prefs.showCycles && <CyclesCard />}
              {prefs.showNews && <NewsCard platform={platform} />}
              {prefs.showEvents && <EventsCard />}
            </aside>
          )}
          {!hasMissions && !hasIntel && (
            <p className="text-sm text-secondary-foreground">
              Enable dashboard sections in Settings to see live activity.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
