import { validatePlatform } from '@/lib/warframe/platform'
import { Progress } from "@/components/ui/progress";
import { TrackerLoadError } from "@/components/TrackerPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { useQuery } from "@tanstack/react-query";
import { fetchInvasions } from "@/lib/warframe/api";
import { useSearch } from "@tanstack/react-router";

export function InvasionsCard({ full = false }: { full?: boolean }) {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const invasions = useQuery({
    queryKey: ["wf", platform, "invasions"],
    queryFn: () => fetchInvasions(platform),
    staleTime: 3 * 60_000, // 3 minutes - invasions change moderately
  });

  if (full && invasions.isError && !invasions.data) {
    return (
      <TrackerLoadError
        subject="invasions"
        retry={() => void invasions.refetch()}
      />
    );
  }

  return (
    <ExpandableCard
      inline={full}
      title="Ongoing Invasions"
      expanded={
        <InvasionsExpanded
          isLoading={invasions.isLoading}
          data={invasions.data}
        />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-2 text-foreground">
            <div className="w-2 h-2 bg-pink-400 rounded-full"></div>
            Ongoing Invasions
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          {invasions.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-8 w-full bg-secondary" />
              <Skeleton className="h-8 w-3/4 bg-secondary" />
              <Skeleton className="h-8 w-2/3 bg-secondary" />
            </div>
          ) : full ? (
            <InvasionsExpanded isLoading={false} data={invasions.data} />
          ) : (
            <InvasionsList items={invasions.data} limit={2} />
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  );
}

function InvasionsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean;
  data?: any[];
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-full bg-secondary" />
        <Skeleton className="h-8 w-3/4 bg-secondary" />
        <Skeleton className="h-8 w-2/3 bg-secondary" />
      </div>
    );
  }

  return <InvasionsList items={data} />;
}

function InvasionsList({ items, limit }: { items?: any[]; limit?: number }) {
  const rows = items || [];

  if (!rows.length)
    return <p className="text-muted-foreground">No active invasions.</p>;
  const slice = limit !== undefined ? rows.slice(0, limit) : rows;

  return (
    <div className="space-y-3">
      {slice.map((inv: any, index: number) => {
        // Calculate completion percentage based on Count and Goal
        let percent: number | undefined = undefined;

        try {
          const count = Number(inv.Count || 0);
          const goal = Number(inv.Goal || 0);

          if (Number.isFinite(count) && Number.isFinite(goal) && goal > 0) {
            // For negative counts (infested winning), calculate based on absolute values
            const absCount = Math.abs(count);
            percent = Math.max(
              0,
              Math.min(100, Math.round((absCount / goal) * 100)),
            );
          }
        } catch {}

        return (
          <div
            key={inv._id?.$oid || inv.id || `invasion-${index}`}
            className="border-b py-4"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground truncate">
                {inv.resolvedNodeLabel || String(inv.Node || inv.node || "")}
              </span>
              <Badge
                variant={inv.Completed ? "secondary" : "default"}
                className={`text-xs ${inv.Completed ? "bg-slate-500/20 text-secondary-foreground border-border" : "bg-pink-500/20 text-pink-300 border-pink-400/30"}`}
              >
                {inv.Completed ? "Completed" : "Active"}
              </Badge>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-4 text-sm">
              <div className="break-words">
                <p className="text-muted-foreground">Attacker</p>
                {inv.resolvedAttackerFaction || "—"}
                <p className="text-primary">{inv.attackerRewardText}</p>
              </div>
              <div className="break-words text-right">
                <p className="text-muted-foreground">Defender</p>
                {inv.resolvedDefenderFaction || "—"}
                <p className="text-steel">{inv.defenderRewardText}</p>
              </div>
            </div>
            {percent !== undefined ? (
              <div>
                <Progress value={percent} aria-label="Invasion progress" />
                <div className="mt-1 text-sm tabular-nums text-muted-foreground">
                  {percent}% ({inv.Count || 0}/{inv.Goal || 0})
                </div>
              </div>
            ) : (
              inv.Count && (
                <div className="text-sm tabular-nums text-muted-foreground">
                  Progress: {inv.Count}/{inv.Goal || "N/A"}
                </div>
              )
            )}
          </div>
        );
      })}
    </div>
  );
}
