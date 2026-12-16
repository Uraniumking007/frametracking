import { validatePlatform } from '@/lib/warframe/platform'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import type { Fissure } from "@/lib/warframe/types";
import { useDashboardPrefs } from "@/lib/store/dashboardPrefs";
import { TrackerPage, TrackerLoadError } from "@/components/TrackerPage";
import * as React from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  fetchFissures,
  sortFissuresByTier,
} from "@/lib/warframe/api";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useTime, formatTimeRemaining } from "@/hooks/use-time";

export const Route = createFileRoute("/fissures")({
  component: FissuresPage,
});

function FissuresPage() {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const normal = useQuery({
    queryKey: ["wf", platform, "normalFissures"],
    queryFn: () => fetchFissures(platform, "normal"),
    staleTime: 45_000,
  });

  const steel = useQuery({
    queryKey: ["wf", platform, "steelPathFissures"],
    queryFn: () => fetchFissures(platform, "steelPath"),
    staleTime: 45_000,
  });

  const [normalTier, setNormalTier] = React.useState<string>("All");
  const [steelTier, setSteelTier] = React.useState<string>("All");

  return (
    <TrackerPage title="Void Fissures">
      <Tabs defaultValue="normal" className="dark w-full">
        <TabsList>
          <TabsTrigger value="normal">
            Normal{" "}
            <Badge className="ml-2 bg-primary/20 text-primary border-primary/40 text-xs">
              {normal.data?.length || 0}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="steel">
            Steel Path{" "}
            <Badge className="ml-2 bg-steel/20 text-steel border-steel/40 text-xs">
              {steel.data?.length || 0}
            </Badge>
          </TabsTrigger>
        </TabsList>
        <TabsContent value="normal" className="mt-4">
          {normal.isError && !normal.data ? (
            <TrackerLoadError
              subject="normal fissures"
              retry={() => void normal.refetch()}
            />
          ) : normal.isLoading ? (
            <FissuresSkeleton />
          ) : (
            <FissureSection
              data={normal.data || []}
              selectedTier={normalTier}
              onChangeTier={setNormalTier}
              color="blue"
            />
          )}
        </TabsContent>
        <TabsContent value="steel" className="mt-4">
          {steel.isError && !steel.data ? (
            <TrackerLoadError
              subject="Steel Path fissures"
              retry={() => void steel.refetch()}
            />
          ) : steel.isLoading ? (
            <FissuresSkeleton />
          ) : (
            <FissureSection
              data={steel.data || []}
              selectedTier={steelTier}
              onChangeTier={setSteelTier}
              color="orange"
            />
          )}
        </TabsContent>
      </Tabs>
    </TrackerPage>
  );
}

function FissuresSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({length: 8}, (_, slot) => slot).map((i) => (
        <div
          key={i}
          className="flex items-center justify-between p-3 rounded-lg bg-secondary/30"
        >
          <Skeleton className="h-4 w-32 bg-secondary" />
          <Skeleton className="h-6 w-16 bg-secondary" />
        </div>
      ))}
    </div>
  );
}

function FissureSection({
  data,
  selectedTier,
  onChangeTier,
  color,
}: {
  data: Fissure[];
  selectedTier: string;
  onChangeTier: (t: string) => void;
  color: "blue" | "orange";
}) {
  const [mission, setMission] = React.useState("");
  const [order, setOrder] = React.useState("tier");
  const prefs = useDashboardPrefs();
  const sorted = sortFissuresByTier(data, prefs.showOmniFirst);

  const missions = [
    ...new Set(
      sorted.map((f) => f.missionType).filter((m): m is string => !!m),
    ),
  ].sort();

  const activeMission = missions.includes(mission) ? mission : "";

  if (order === "expiry") sorted.sort((a, b) => expiryMs(a) - expiryMs(b));

  const tiers = [
    "All",
    ...Array.from(new Set(sorted.map((f) => f.tier).filter(Boolean))),
  ];

  const activeTier = tiers.includes(selectedTier) ? selectedTier : "All";

  const filtered = sorted.filter(
    (f) =>
      (activeTier === "All" || f.tier === activeTier) &&
      (!activeMission || f.missionType === activeMission),
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <Select value={activeMission || "all"} onValueChange={setMission}>
          <SelectTrigger aria-label="Mission type">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All missions</SelectItem>
            {missions.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={order} onValueChange={setOrder}>
          <SelectTrigger aria-label="Sort fissures">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tier">Relic tier</SelectItem>
            <SelectItem value="expiry">Expiring first</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex flex-wrap gap-2">
          {tiers.map((t) => (
            <Button
              key={t}
              type="button"
              aria-pressed={activeTier === t}
              onClick={() => onChangeTier(t)}
              variant={activeTier === t ? "default" : "secondary"}
              className={
                activeTier === t && color === "orange"
                  ? "bg-steel text-background hover:bg-steel/90"
                  : ""
              }
            >
              {t}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((f, index) => (
          <FissureRow
            key={f.id || `fissure-${index}`}
            fissure={f}
            color={color}
          />
        ))}
        {filtered.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            {data.length
              ? "No matches for these filters"
              : "No active fissures"}
          </div>
        )}
      </div>
    </div>
  );
}

function expiryMs(f: Fissure) {
  return Number(f.expiry) || Date.parse(String(f.expiry)) || Infinity;
}

function FissureRow({
  fissure,
  color,
}: {
  fissure: Fissure;
  color: "blue" | "orange";
}) {
  const now = useTime();
  const remaining = formatTimeRemaining(String(fissure.expiry), now);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-border px-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(8rem,0.65fr)_5rem_6rem]">
      <span className="text-sm font-medium text-foreground">
        {fissure.resolvedNodeLabel || fissure.node || "Unknown Node"}
      </span>
      <span className="col-start-1 row-start-2 text-xs text-muted-foreground sm:col-start-2 sm:row-start-1">
        {fissure.missionType || "Unknown mission"}
      </span>
      <span
        className={`col-start-2 row-start-1 justify-self-end rounded px-2 py-1 text-xs sm:col-start-3 ${color === "blue" ? "bg-primary/15 text-primary" : "bg-steel/15 text-steel"}`}
      >
        {fissure.tier || "Unknown"}
      </span>
      <span
        style={{
          color:
            expiryMs(fissure) - now.getTime() < 300000
              ? "var(--destructive-foreground)"
              : "var(--secondary-foreground)",
        }}
        className="col-start-2 row-start-2 text-right text-xs tabular-nums sm:col-start-4 sm:row-start-1"
      >
        {remaining || fissure.timeLeft || "—"}
      </span>
    </div>
  );
}
