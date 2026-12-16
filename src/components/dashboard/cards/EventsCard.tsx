import { validatePlatform } from '@/lib/warframe/platform'
import { Progress } from "@/components/ui/progress";
import { TrackerLoadError } from "@/components/TrackerPage";
import { parseEventDate } from "@/lib/helpers/event-date";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { resolveEventDescription, safeText } from "@/lib/helpers/helpers";
import { Calendar, MapPin, Gift } from "lucide-react";
import { fetchEvents } from "@/lib/warframe/api";
import { useQuery } from "@tanstack/react-query";
import { useSearch } from "@tanstack/react-router";
import { Suspense, useEffect, useRef, useState } from "react";

export function EventsCard({ full = false }: { full?: boolean }) {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const events = useQuery({
    queryKey: ["wf", platform, "events"],
    queryFn: () => fetchEvents(platform),
    staleTime: 2 * 60_000, // 2 minutes - events change less frequently than alerts
  });

  if (full && events.isError && !events.data) {
    return (
      <TrackerLoadError subject="events" retry={() => void events.refetch()} />
    );
  }

  return (
    <ExpandableCard
      inline={full}
      title="Special Events"
      expanded={
        <EventsExpanded isLoading={events.isLoading} data={events.data} />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-gradient-to-br from-muted/50 to-card/50 backdrop-blur-sm hover:from-muted/70 hover:to-card/70 flex flex-col h-72 md:h-80 overflow-hidden">
        <CardHeader className="px-4 border-b border-border">
          <CardTitle className="flex items-center gap-3 text-foreground">
            <span className="text-lg font-semibold">Special Events</span>
            <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="w-3 h-3" />
              <span>{events.data?.length || 0} active</span>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto">
          <div className="min-h-full">
            {events.isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <Skeleton className="h-20 w-full bg-gradient-to-r from-secondary/50 to-slate-600/50 rounded-xl" />
                  </div>
                ))}
              </div>
            ) : full ? (
              <EventsExpanded isLoading={false} data={events.data} />
            ) : (
              <EventsList items={events.data} limit={1} />
            )}
          </div>
        </CardContent>
      </Card>
    </ExpandableCard>
  );
}

function EventsExpanded({
  isLoading,
  data,
}: {
  isLoading: boolean;
  data?: any[];
}) {
  if (isLoading) {
    return (
      <div className="grid gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="animate-pulse">
            <Skeleton className="h-32 w-full bg-gradient-to-r from-secondary/50 to-slate-600/50 rounded-xl" />
          </div>
        ))}
      </div>
    );
  }

  return <EventsList items={data} expanded />;
}

function EventsList({
  items,
  limit,
  expanded,
}: {
  items?: any[];
  limit?: number;
  expanded?: boolean;
}) {
  const rows = [...(items ?? [])].sort(
    (a, b) =>
      (Number(a.Expiry?.$date?.$numberLong) || Infinity) -
      (Number(b.Expiry?.$date?.$numberLong) || Infinity),
  );

  const slice = limit !== undefined ? rows.slice(0, limit) : rows;

  if (slice.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-full text-muted-foreground">
        <Calendar className="w-12 h-12 mb-4 opacity-50" />
        <p className="text-sm">No active events</p>
      </div>
    );
  }

  return (
    <div
      className={`space-y-4 ${expanded ? "ml-2 border-l pl-5 [&>div]:before:absolute [&>div]:before:-left-[25px] [&>div]:before:top-6 [&>div]:before:size-2 [&>div]:before:rounded-full [&>div]:before:bg-primary" : ""}`}
    >
      {slice.map((ev: any, index: number) => (
        <EventItem
          key={ev.id || ev._id?.$oid || ev.Desc || `event-${index}`}
          event={ev}
        />
      ))}
    </div>
  );
}

function EventItem({ event }: { event: any }) {
  const isActive = event.active || event.isActive;
  const count = event.Count || 0;
  const goal = event.Goal || 0;
  const healthPct = event.HealthPct || 0;
  const interimGoals = event.InterimGoals || [];
  const activation = parseEventDate(event.Activation?.$date?.$numberLong);
  const expiry = parseEventDate(event.Expiry?.$date?.$numberLong);

  const [description, setDescription] = useState(
    event.Desc || event.ToolTip || event.description || event.tooltip || "",
  );

  const isLoading = useRef(false);
  useEffect(() => {
    if (isLoading.current) return;
    isLoading.current = true;

    const fetchDescription = async () => {
      const desc = await resolveEventDescription(description);
      setDescription(desc);
      isLoading.current = false;
    };

    void fetchDescription();
  }, [description]);
  const location = event.resolvedLocation || event.Node || "";
  const faction = event.resolvedFaction || event.faction || "";
  const rewards = event.resolvedRewards || [];

  // Calculate progress percentage for community events
  const progressPercentage = goal > 0 ? Math.round((count / goal) * 100) : 0;

  // Format dates
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getFactionColor = (faction?: string) => {
    if (!faction)
      return "bg-purple-500/20 text-purple-300 border-purple-400/30";
    const factionKey = faction.toLowerCase();

    if (factionKey.includes("grineer"))
      return "bg-red-500/20 text-destructive-foreground border-red-400/30";

    if (factionKey.includes("corpus"))
      return "bg-primary/20 text-primary border-primary/30";

    if (factionKey.includes("infested"))
      return "bg-green-500/20 text-green-300 border-green-400/30";

    if (factionKey.includes("orokin"))
      return "bg-yellow-500/20 text-yellow-300 border-yellow-400/30";

    return "bg-purple-500/20 text-purple-300 border-purple-400/30";
  };

  return (
    <div className="group relative border-b py-4">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <Badge className={`text-xs font-medium ${getFactionColor(faction)}`}>
            {safeText(faction) || "Event"}
          </Badge>
          {isActive && (
            <div className="flex items-center gap-1 text-green-400">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium">Active</span>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        {/* Event Description */}
        <Suspense
          fallback={
            <Skeleton className="h-4 w-full bg-gradient-to-r from-secondary/50 to-slate-600/50 rounded-xl" />
          }
        >
          <p className="text-sm text-foreground capitalize leading-relaxed line-clamp-2">
            {description}
          </p>
        </Suspense>

        {/* Location Information */}
        {location && (
          <div className="flex items-center gap-2 text-xs text-secondary-foreground">
            <MapPin className="w-3 h-3" />
            <span>Location: {location}</span>
          </div>
        )}

        {/* Community Event Progress */}
        {goal > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-secondary-foreground">
                Community Progress
              </span>
              <span className="text-muted-foreground">
                {count.toLocaleString()} / {goal.toLocaleString()}
              </span>
            </div>
            <Progress
              aria-label="Community progress"
              value={Math.max(0, Math.min(progressPercentage, 100))}
            />
            <div className="text-xs text-muted-foreground text-center">
              {progressPercentage}% Complete
            </div>
          </div>
        )}

        {/* Health Percentage for Events */}
        {healthPct > 0 && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-secondary-foreground">Event Health</span>
            <span className="text-orange-400 font-medium">
              {Math.round(healthPct * 100)}%
            </span>
          </div>
        )}

        {/* Interim Goals Progress */}
        {interimGoals.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs text-secondary-foreground mb-2">
              Milestone Rewards
            </div>
            <div className="flex flex-wrap gap-1">
              {interimGoals.map((goal: number) => {
                const isCompleted = count >= goal;

                return (
                  <div
                    key={goal}
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      isCompleted
                        ? "bg-green-500/20 text-green-300 border border-green-400/30"
                        : "bg-input/30 text-muted-foreground border border-border"
                    }`}
                  >
                    {goal}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Event Duration */}
        {(activation || expiry) && (
          <div className="space-y-1 text-xs">
            {activation && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Started</span>
                <time
                  className="text-secondary-foreground"
                  dateTime={activation.toISOString()}
                >
                  {formatDate(activation)}
                </time>
              </div>
            )}
            {expiry && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Ends</span>
                <time
                  className="text-secondary-foreground"
                  dateTime={expiry.toISOString()}
                >
                  {formatDate(expiry)}
                </time>
              </div>
            )}
          </div>
        )}

        {/* Rewards Display */}
        {rewards.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-secondary-foreground">
              <Gift className="w-3 h-3" />
              <span>Rewards</span>
            </div>
            <div className="flex flex-wrap gap-1">
              {rewards.map((reward: string) => (
                <div
                  key={reward}
                  className="px-2 py-1 rounded text-xs font-medium bg-purple-500/20 text-purple-300 border border-purple-400/30"
                >
                  {reward}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
