import { validatePlatform } from '@/lib/warframe/platform'
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableCard } from "@/components/ui/expandable-card";
import {
  sortFissuresByTier,
  fetchFissures,
} from "@/lib/warframe/api";
import { useTimeRemaining } from "@/hooks/use-time";
import { useDashboardPrefs } from "@/lib/store/dashboardPrefs";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";

export function SteelPathFissuresCard() {
  const prefs = useDashboardPrefs();
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const fissuresQuery = useQuery({
    queryKey: ["wf", platform, "steelPathFissures"],
    queryFn: () => fetchFissures(platform, "steelPath"),
    staleTime: 45_000, // 45 seconds - fissures appear/disappear frequently
  });

  const steelFissures = fissuresQuery.data
    ? sortFissuresByTier(fissuresQuery.data, prefs.showOmniFirst)
    : [];

  const fissuresCount = steelFissures.length;

  return (
    <ExpandableCard
      title={`Steel Path Void Fissures ${fissuresCount > 0 ? `(${fissuresCount})` : ""}`}
      expanded={
        <SteelPathFissuresExpanded
          isLoading={fissuresQuery.isLoading}
          data={fissuresQuery.data}
        />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="relative">
              <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2 h-2 bg-orange-300 rounded-full animate-ping opacity-30"></div>
            </div>
            <span className="text-sm font-medium">
              Steel Path Void Fissures
            </span>
            {prefs.showOmniFirst && (
              <Badge className="bg-purple-500/20 text-purple-200 border-purple-400/40 text-xs px-2 py-0.5 font-medium">
                Omnia First
              </Badge>
            )}
            {fissuresCount > 0 && (
              <Badge className="bg-steel/20 text-steel border-steel/40 text-xs px-2 py-0.5 font-medium">
                {fissuresCount}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          <div className="flex justify-center">
            <div className="w-full max-w-full">
              <SteelPathFissuresContent
                limit={4}
                isLoading={fissuresQuery.isLoading}
                data={fissuresQuery.data}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </ExpandableCard>
  );
}

function SteelPathFissuresContent({
  isLoading,
  data,
  limit,
}: {
  isLoading: boolean;
  data?: any[];
  limit?: number;
}) {
  const prefs = useDashboardPrefs();

  const steelFissures = data
    ? sortFissuresByTier(data, prefs.showOmniFirst)
    : [];

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({length: limit || 5}, (_, slot) => slot).map((i) => (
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

  const displayFissures = steelFissures.slice(0, limit);

  return (
    <div className="space-y-2">
      {displayFissures.map((f: any, index: number) => (
        <SteelPathFissureItem
          key={f.id || `fissure-${index}`}
          fissure={f}
          compact={true}
        />
      ))}
      {steelFissures.length === 0 && (
        <div className="text-center text-muted-foreground py-4">
          No active steel path fissures
        </div>
      )}
    </div>
  );
}

function SteelPathFissuresExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean;
  data?: any[];
}) {
  const [selectedTier, setSelectedTier] = useState<string>("All");
  const prefs = useDashboardPrefs();

  const steelFissures = data
    ? sortFissuresByTier(data, prefs.showOmniFirst)
    : [];

  const availableTiers = [
    "All",
    ...Array.from(new Set(steelFissures.map((f) => f.tier).filter(Boolean))),
  ];

  const filteredFissures =
    selectedTier === "All"
      ? steelFissures
      : steelFissures.filter((f) => f.tier === selectedTier);

  if (isLoading) {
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

  return (
    <div className="space-y-4">
      {/* Filter Controls */}
      <div className="flex items-center gap-3 p-3 bg-secondary/30 rounded-lg">
        <span className="text-sm text-secondary-foreground font-medium">
          Filter by Relic Tier:
        </span>
        <div className="flex flex-wrap gap-2">
          {availableTiers.map((tier) => (
            <Button
              key={tier}
              aria-pressed={selectedTier === tier}
              size="sm"
              variant={selectedTier === tier ? "default" : "secondary"}
              className={
                selectedTier === tier
                  ? "bg-steel text-background hover:bg-steel/90"
                  : ""
              }
              onClick={() => setSelectedTier(tier)}
            >
              {tier}
            </Button>
          ))}
        </div>
      </div>

      {/* Filtered Results */}
      <div className="space-y-2">
        {filteredFissures.map((f: any, index: number) => (
          <SteelPathFissureItem
            key={f.id || `fissure-${index}`}
            fissure={f}
            compact={false}
          />
        ))}
        {filteredFissures.length === 0 && (
          <div className="text-center text-muted-foreground py-4">
            {selectedTier === "All"
              ? "No active steel path fissures"
              : `No ${selectedTier} fissures available`}
          </div>
        )}
      </div>
    </div>
  );
}

function SteelPathFissureItem({
  fissure,
  compact = false,
}: {
  fissure: any;
  compact?: boolean;
}) {
  const timeRemaining = useTimeRemaining(fissure.expiry);

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-2 border-b border-border py-2">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="text-sm text-foreground font-medium truncate">
            {fissure.resolvedNodeLabel || fissure.node || "Unknown Node"}
          </span>
          <span className="text-xs text-steel bg-steel/20 px-2 py-0.5 rounded shrink-0">
            {fissure.tier || "Unknown"}
          </span>
        </div>
        <div className="text-xs text-steel/80 font-medium shrink-0 tabular-nums">
          {timeRemaining || "Unknown"}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 rounded-lg bg-steel/10 hover:bg-steel/20 transition-colors border border-steel/20">
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-foreground font-medium">
          {fissure.resolvedNodeLabel || fissure.node || "Unknown Node"}
        </span>
        <span className="text-xs text-steel bg-steel/20 px-2 py-1 rounded">
          {fissure.tier || "Unknown"}
        </span>
      </div>
      <div className="flex items-center justify-between">
        {fissure.missionType && (
          <div className="text-xs text-steel/80">
            Mission: {fissure.missionType}
          </div>
        )}
        {timeRemaining && (
          <div className="text-xs text-steel/80">{timeRemaining}</div>
        )}
      </div>
    </div>
  );
}
