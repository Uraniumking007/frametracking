import { validatePlatform } from '@/lib/warframe/platform'
import { Progress } from "@/components/ui/progress";
import { TrackerLoadError } from "@/components/TrackerPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { useTime, useTimeRemaining } from "@/hooks/use-time";
import { fetchCycles, Platform } from "@/lib/warframe/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { useEffect } from "react";
import { useHydrated } from "@/hooks/use-hydrated";

export function CyclesCard({ full = false }: { full?: boolean }) {
  const isClient = useHydrated();

  // Don't render anything during SSR
  if (!isClient) {
    return (
      <ExpandableCard inline={full} title="Open World Cycles">
        <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
          <CardHeader className="px-4 border-b border-border">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              Open World Cycles
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 bg-secondary" />
                <Skeleton className="h-6 w-20 bg-secondary" />
                <Skeleton className="h-6 w-24 bg-secondary" />
              </div>
            </div>
          </CardContent>
        </Card>
      </ExpandableCard>
    );
  }

  return <CyclesCardClient full={full} />;
}

function CyclesCardClient({ full }: { full: boolean }) {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const cycles = useQuery({
    queryKey: ["wf", platform, "cycles"],
    queryFn: () => fetchCycles(platform),
    staleTime: 15_000, // 15 seconds - cycles change every 2.5-4 hours but need precise timing
    refetchInterval: 15_000, // Refetch every 15 seconds for accurate countdowns
  });

  if (full && cycles.isError && !cycles.data) {
    return (
      <TrackerLoadError
        subject="world cycles"
        retry={() => void cycles.refetch()}
      />
    );
  }

  return (
    <ExpandableCard
      inline={full}
      title="Open World Cycles"
      expanded={
        <CyclesExpanded
          isLoading={cycles.isLoading}
          data={cycles.data}
          platform={platform}
        />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="w-2 h-2 bg-primary rounded-full"></div>
            Open World Cycles
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          {cycles.isLoading ? (
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 bg-secondary" />
                <Skeleton className="h-6 w-20 bg-secondary" />
                <Skeleton className="h-6 w-24 bg-secondary" />
              </div>
            </div>
          ) : (
            <CyclesList data={cycles.data} platform={platform} />
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  );
}

function CyclesExpanded({
  isLoading,
  data,
  platform,
}: {
  isLoading: boolean;
  data?: any;
  platform: Platform;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 bg-secondary" />
          <Skeleton className="h-6 w-24 bg-secondary" />
          <Skeleton className="h-6 w-28 bg-secondary" />
        </div>
      </div>
    );
  }

  return <CyclesList data={data} platform={platform} />;
}

function CyclesList({ data, platform }: { data?: any; platform: Platform }) {
  const qc = useQueryClient();
  // Use the time hook for active time updates
  const vallisTimeLeft = useTimeRemaining(data?.vallis?.expiry);
  const cetusTimeLeft = useTimeRemaining(data?.cetus?.expiry);
  const cambionTimeLeft = useTimeRemaining(data?.cambion?.expiry);

  const cycleExpired = [
    vallisTimeLeft,
    cetusTimeLeft,
    cambionTimeLeft,
  ].includes("0m 0s");

  useEffect(() => {
    if (cycleExpired)
      void qc.invalidateQueries({ queryKey: ["wf", platform, "cycles"] });
  }, [cycleExpired, platform, qc]);

  return (
    <div className="grid grid-cols-1 gap-3">
      <CycleRow
        dotClass="bg-blue-400"
        title="Cetus (Earth)"
        expiry={data?.cetus?.expiry}
        state={data?.cetus?.state}
        timeLeft={cetusTimeLeft || data?.cetus?.timeLeft}
      />
      <CycleRow
        dotClass="bg-cyan-400"
        title="Orb Vallis (Venus)"
        expiry={data?.vallis?.expiry}
        state={data?.vallis?.state}
        timeLeft={vallisTimeLeft}
      />
      <CycleRow
        dotClass="bg-purple-400"
        title="Cambion Drift (Deimos)"
        expiry={data?.cambion?.expiry}
        state={data?.cambion?.state}
        timeLeft={cambionTimeLeft || data?.cambion?.timeLeft}
      />
    </div>
  );
}

function CycleRow({
  expiry,
  dotClass,
  title,
  state,
  timeLeft,
}: {
  expiry?: string;
  dotClass: string;
  title: string;
  state?: string;
  timeLeft?: string;
}) {
  const phases = new Map<string,[number,string]>(Object.entries({
    day: [6000, "Night"],
    night: [3000, "Day"],
    warm: [400, "Cold"],
    cold: [1200, "Warm"],
    fass: [1800, "Vome"],
    vome: [1800, "Fass"],
  }));

  const phase = state && phases.get(state);
  const left = Date.parse(expiry ?? "") - useTime().getTime();

  const progress =
    phase && Number.isFinite(left)
      ? Math.min(100, Math.max(0, 100 - left / (phase[0] * 10)))
      : null;

  return (
    <div className="space-y-3 border-b py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-medium">
          <span className={`size-2 rounded-full ${dotClass}`} />
          {title}
        </h3>
        <span className="text-sm tabular-nums text-primary">
          {timeLeft || "—"}
        </span>
      </div>
      {progress !== null && (
        <Progress aria-label={title + " phase elapsed"} value={progress} />
      )}
      <div className="flex justify-between text-sm capitalize text-muted-foreground">
        <span>{state || "Unknown"}</span>
        {phase && <span>Next · {phase[1]}</span>}
      </div>
    </div>
  );
}
