import { validatePlatform } from '@/lib/warframe/platform'
import { TrackerPage, TrackerLoadError } from "@/components/TrackerPage";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { fetchArchonHunt } from "@/lib/warframe/api";
import { resolveMissionType, safeText } from "@/lib/helpers/helpers";
import { Skeleton } from "@/components/ui/skeleton";
import type {
  ArchonHuntResponse,
  ArchonMission,
} from "./api/warframe/archonHunt";

export const Route = createFileRoute("/archon-hunt")({
  component: ArchonHuntPage,
});

function ArchonHuntPage() {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const archon = useQuery({
    queryKey: ["wf", platform, "archonHunt"],
    queryFn: () => fetchArchonHunt(platform),
    staleTime: 15 * 60_000,
  });

  return (
    <TrackerPage title="Archon Hunt">
      <div className="space-y-4">
        {archon.isError && !archon.data ? (
          <TrackerLoadError
            subject="the Archon Hunt"
            retry={() => void archon.refetch()}
          />
        ) : archon.isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-3/4 bg-secondary" />
            <Skeleton className="h-4 w-2/3 bg-secondary" />
            <Skeleton className="h-4 w-1/2 bg-secondary" />
          </div>
        ) : (
          <ArchonHuntSteps data={archon.data} />
        )}
      </div>
    </TrackerPage>
  );
}

function ArchonHuntSteps({ data }: { data?: ArchonHuntResponse }) {
  const missions: ArchonMission[] = Array.isArray(data?.missions)
    ? data.missions
    : [];

  if (!missions.length) {
    return (
      <div className="text-muted-foreground text-sm">
        No Archon Hunt available.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-semibold">
        {data?.boss.replaceAll("_", " ")} · Weekly hunt
      </h2>
      <p className="text-sm tabular-nums text-muted-foreground">
        Resets in {data?.eta || "—"}
      </p>
      <div className="mission-steps">
        {missions.map((m, i) => (
          <MissionStep key={m.node} mission={m} index={i} />
        ))}
      </div>
      <p className="border-t pt-4 text-sm text-muted-foreground">
        Weekly reward · Archon Shard and a random hunt reward
      </p>
    </div>
  );
}

function MissionStep({
  mission,
  index,
}: {
  mission: ArchonMission;
  index: number;
}) {
  const nodeLabel = mission.resolvedNodeLabel || mission.node || "Unknown Node";
  const missionType = resolveMissionType(safeText(mission.missionType) || "");

  return (
    <div className="flex items-start gap-4">
      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-primary text-sm text-primary">
        {index + 1}
      </span>
      <div>
        <h3 className="font-medium">{missionType}</h3>
        <p className="text-sm text-muted-foreground">{nodeLabel}</p>
      </div>
    </div>
  );
}
