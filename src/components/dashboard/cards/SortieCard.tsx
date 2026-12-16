import { TrackerLoadError } from '@/components/TrackerPage'
import { AlertTriangle, Clock, Shield, Target } from "lucide-react";
import { memo, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ExpandableCard } from "@/components/ui/expandable-card";
import type {
  SortieResponse,
  SortieVariant,
} from "@/routes/api/warframe/sortie";
import {
  resolveMissionType,
  safeText,
} from "@/lib/helpers/helpers";
import type { Platform } from "@/lib/warframe/api";
import { useSortie } from "@/lib/warframe/queries";

// Type definitions for better type safety
interface SortieCardProps {
  full?: boolean;
  platform: Platform;
}

interface SortieRowProps {
  variant: SortieVariant;
  index: number;
  sortieData?: SortieResponse;
}

interface SortieTableProps {
  isLoading: boolean;
  data?: SortieResponse;
  limit?: number;
}

interface SortieExpandedProps {
  isLoading: boolean;
  data?: SortieResponse;
}

export const SortieCard = memo(function SortieCard(props: SortieCardProps) {
  const sortie = useSortie(props.platform);

  const sortieCount = useMemo(
    () => sortie.data?.variants.length || 0,
    [sortie.data?.variants.length]
  );

  const title = useMemo(
    () => `Daily Sortie ${sortieCount > 0 ? `(${sortieCount})` : ""}`,
    [sortieCount]
  );

  const expandedContent = useMemo(
    () => <SortieExpanded isLoading={sortie.isLoading} data={sortie.data} />,
    [sortie.isLoading, sortie.data]
  );

  if (props.full && sortie.isError && !sortie.data) {
    return <TrackerLoadError subject="the Sortie" retry={() => void sortie.refetch()} />
  }

  return (
    <ExpandableCard inline={props.full} title={title} expanded={expandedContent}>
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="relative">
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
              <div className="absolute inset-0 w-2 h-2 bg-amber-300 rounded-full animate-ping opacity-30"></div>
            </div>
            <span className="text-sm font-medium">Daily Sortie</span>
            {sortieCount > 0 && (
              <Badge className="bg-amber-500/20 text-amber-200 border-amber-400/40 text-xs px-2 py-0.5 font-medium">
                {sortieCount}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          <div className="flex justify-center">
            <div className="w-full max-w-full">
              <SortieTable isLoading={sortie.isLoading} data={sortie.data} />
            </div>
          </div>
        </CardContent>
      </Card>
    </ExpandableCard>
  );
});

const SortieExpanded = memo(function SortieExpanded({
  isLoading,
  data,
}: SortieExpandedProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center">
        <div className="w-full max-w-full">
          <div className="space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24 bg-secondary/50" />
              <Skeleton className="h-6 w-20 bg-secondary/50" />
              <Skeleton className="h-6 w-28 bg-secondary/50" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!data || !data.variants.length) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-center">
        <AlertTriangle className="w-12 h-12 text-muted-foreground mb-3" />
        <div className="text-muted-foreground text-sm">
          No sortie missions available
        </div>
        <div className="text-muted-foreground text-xs mt-1">
          Sortie missions will appear here when available
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <div className="w-full max-w-full">
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">{data.boss.replaceAll('_',' ')} · Daily Sortie</h2>
          <SortieTable isLoading={isLoading} data={data} />
          <p className="border-t pt-4 text-sm text-muted-foreground">Complete all missions for a random Sortie reward. <a className="text-primary underline" href="https://www.warframe.com/droptables">Reward pool ↗</a></p>
        </div>
      </div>
    </div>
  );
});

const SortieTable = memo(function SortieTable({
  isLoading,
  data,
  limit,
}: SortieTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <Skeleton className="h-6 w-24 bg-secondary/50" />
          <Skeleton className="h-6 w-20 bg-secondary/50" />
          <Skeleton className="h-6 w-28 bg-secondary/50" />
        </div>
      </div>
    );
  }

  if (!data || !data.variants.length) {
    return (
      <div className="flex flex-col items-center justify-center py-6 text-center">
        <AlertTriangle className="w-8 h-8 text-muted-foreground mb-2" />
        <div className="text-muted-foreground text-sm">
          No sortie missions available
        </div>
      </div>
    );
  }

  const variants = data.variants;
  const slice = limit !== undefined ? variants.slice(0, limit) : variants;

  return (
    <div className={limit ? "space-y-3" : "mission-steps"}>
      {slice.map((variant, index) => (
        <SortieRow
          key={variant.node}
          variant={variant}
          index={index}
          sortieData={data}
        />
      ))}
    </div>
  );
});

// Custom hook to process sortie expiration
function useSortieExpiration(data?: SortieResponse) {
  return useMemo(() => {
    if (!data?.eta || data.eta === "No sortie available") {
      return { expiresText: "—", isExpiringSoon: false };
    }

    // For now, we'll show the ETA as provided by the API
    // In a real implementation, you might want to parse the actual expiry time
    const expiresText = data.eta;
    const isExpiringSoon = data.eta.includes("m") && !data.eta.includes("h");

    return { expiresText, isExpiringSoon };
  }, [data]);
}

const SortieRow = memo(function SortieRow({
  variant,
  index,
  sortieData,
}: SortieRowProps) {
  const { expiresText, isExpiringSoon } = useSortieExpiration(sortieData);

  const missionTypeText = useMemo(() => {
    return resolveMissionType(variant.missionType) || variant.missionType;
  }, [variant.missionType]);

  const rawModifier = safeText(variant.modifierType)

  const modifier = rawModifier?.startsWith('SORTIE_MODIFIER_')
    ? rawModifier.slice('SORTIE_MODIFIER_'.length).toLowerCase()
        .replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    : rawModifier

  const locationText = useMemo(() => {
    const nodeLabel =
      variant.resolvedNodeLabel || variant.node || "Unknown Node";

    return `${nodeLabel} • ${missionTypeText}`;
  }, [variant, missionTypeText]);

  return (
    <div className="border-b border-border py-2">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-6 h-6 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center">
            <span className="text-xs font-bold text-amber-300">
              {index + 1}
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-1 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)_auto] sm:items-center sm:gap-3">
          <div className="mb-1 flex items-center gap-2 sm:mb-0">
            <Target className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <div className="text-sm font-medium text-foreground">
              {locationText}
            </div>
          </div>
          {modifier && (
            <div className="mb-1 flex items-start gap-2 text-xs text-primary sm:mb-0">
              <Shield className="mt-0.5 size-3 shrink-0 text-blue-400" />
              <span>{modifier}</span>
            </div>
          )}
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <div className="flex items-center gap-1 whitespace-nowrap tabular-nums">
              <Clock
                className={`w-3 h-3 ${isExpiringSoon ? "text-destructive-foreground" : "text-muted-foreground"}`}
              />
              <span
                className={`text-xs ${isExpiringSoon ? "text-destructive-foreground font-medium" : "text-muted-foreground"}`}
              >
                {expiresText}
              </span>
            </div>
            {isExpiringSoon && (
              <Badge className="bg-red-500/20 text-red-200 border-red-400/40 text-xs px-2 py-0.5 font-medium">
                Ends Soon
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
});
