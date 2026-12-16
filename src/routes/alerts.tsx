import { validatePlatform } from '@/lib/warframe/platform'
import { useTime, formatTimeRemaining } from "@/hooks/use-time";
import { TrackerPage, TrackerLoadError } from "@/components/TrackerPage";
import * as React from "react";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import type { Alert } from "@/lib/warframe/types";
import { fetchAlerts } from "@/lib/warframe/api";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, Clock, Gift, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { resolveMissionType, safeText } from "@/lib/helpers/helpers";
import { useNodeLabel } from "@/lib/helpers/node-resolver";
import { useResolvedItemNames } from "@/lib/helpers/resolveItems";

export const Route = createFileRoute("/alerts")({
  component: AlertsPage,
});

function AlertsPage() {
  const search: {platform?: string} = useSearch({ strict: false })
  const platform = validatePlatform(search.platform ?? null)

  const alerts = useQuery({
    queryKey: ["wf", platform, "alerts"],
    queryFn: () => fetchAlerts(platform),
    staleTime: 45_000,
  });

  return (
    <TrackerPage title="Alerts">
      <div className="space-y-4">
        {alerts.isError && !alerts.data ? (
          <TrackerLoadError
            subject="alerts"
            retry={() => void alerts.refetch()}
          />
        ) : alerts.isLoading ? (
          <div className="space-y-3">
            <div className="flex gap-2">
              <Skeleton className="h-6 w-24 bg-secondary/50" />
              <Skeleton className="h-6 w-20 bg-secondary/50" />
              <Skeleton className="h-6 w-28 bg-secondary/50" />
            </div>
          </div>
        ) : !alerts.data || alerts.data.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mb-3" />
            <div className="text-muted-foreground text-sm">
              No active alerts
            </div>
            <div className="text-muted-foreground text-xs mt-1">
              Alerts will appear here when available
            </div>
          </div>
        ) : (
          <AlertsList data={alerts.data} />
        )}
      </div>
    </TrackerPage>
  );
}

function useAlertRewards(alert: Alert) {
  const itemIdentifiers = React.useMemo(() => {
    const identifiers: string[] = [];
    const { missionReward = {} } = alert.MissionInfo;

    if (Array.isArray(missionReward.items))
      identifiers.push(...missionReward.items);

    if (Array.isArray(missionReward.countedItems)) {
      for (const item of missionReward.countedItems) {
        const identifier =
          safeText(item.type) || safeText(item._id) || safeText(item.item);

        if (identifier) identifiers.push(identifier);
      }
    }

    return identifiers;
  }, [alert.MissionInfo]);

  const { resolvedNames, isLoading } = useResolvedItemNames(itemIdentifiers);

  const rewardText = React.useMemo(() => {
    const parts: string[] = [];
    const { missionReward = {} } = alert.MissionInfo;

    const itemStr =
      safeText(missionReward.itemString) || safeText(missionReward.asString);

    if (itemStr) {
      parts.push(itemStr);
    } else {
      if (Array.isArray(missionReward.countedItems)) {
        for (const item of missionReward.countedItems) {
          const qty = item.count || item.quantity || item.qty;

          const identifier =
            safeText(item.type) || safeText(item._id) || safeText(item.item);

          const name = identifier
            ? resolvedNames[identifier] || identifier
            : safeText(item.name);

          if (name) parts.push(`${qty ? `${qty}x ` : ""}${name}`);
        }
      }

      if (missionReward.credits) parts.push(`${missionReward.credits}cr`);

      if (Array.isArray(missionReward.items)) {
        const resolvedItems = missionReward.items.map(
          (it) => resolvedNames[it] || it,
        );

        if (resolvedItems.length) parts.push(resolvedItems.join(" + "));
      }
    }

    return parts.length ? parts.join(" + ") : "—";
  }, [alert.MissionInfo, resolvedNames]);

  return { rewardText, isLoading };
}

function alertExpiry(alert: Alert) {
  return (
    Number(alert.Expiry?.$date.$numberLong) ||
    Number(alert.ExpiryTime) ||
    Number(alert.Expiration) ||
    Number(alert.ExpiryDate) ||
    Infinity
  );
}

function useAlertExpiration(alert: Alert) {
  const end = alertExpiry(alert);
  const now = useTime();
  const left = formatTimeRemaining(String(end), now);

  return {
    expiresText: left === "0m 0s" ? "Expired" : left || "—",
    isExpiringSoon: end > now.getTime() && end - now.getTime() < 1800000,
  };
}

function AlertsList({ data }: { data: Alert[] }) {
  const rows = [...data].sort((a, b) => alertExpiry(a) - alertExpiry(b));

  return (
    <div className="space-y-3">
      {rows.map((alert) => (
        <AlertRow key={alert.id} alert={alert} />
      ))}
    </div>
  );
}

function AlertRow({ alert }: { alert: Alert }) {
  const { rewardText, isLoading: rewardsLoading } = useAlertRewards(alert);
  const { expiresText, isExpiringSoon } = useAlertExpiration(alert);

  const rawLocation =
    alert.MissionInfo.location || alert.MissionInfo.Node || alert.Node;

  const location = useNodeLabel(
    alert.resolvedNodeLabel ? undefined : rawLocation,
  );

  const resolvedLocation = alert.resolvedNodeLabel || location.data || "—";
  const locationLoading = location.isLoading;

  const locationText = React.useMemo(() => {
    const missionType =
      resolveMissionType(alert.MissionInfo.missionType) || "Unknown Mission";

    return `${resolvedLocation} • ${missionType}`;
  }, [resolvedLocation, alert.MissionInfo.missionType]);

  return (
    <div className="group p-3 rounded-lg bg-secondary/30 border border-border hover:bg-secondary/50 hover:border-border transition-all duration-200">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          <MapPin className="w-4 h-4 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <div className="text-sm font-medium text-foreground break-words">
              {locationLoading ? "Loading location..." : locationText}
            </div>
          </div>
          {rewardText !== "—" && (
            <div className="flex items-center gap-2 mb-2">
              <Gift className="w-3 h-3 text-emerald-400 flex-shrink-0" />
              <div className="text-xs text-emerald-200 font-medium break-words">
                {rewardsLoading ? "Loading rewards..." : rewardText}
              </div>
            </div>
          )}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Clock
                className={`w-3 h-3 ${isExpiringSoon ? "text-destructive-foreground" : "text-muted-foreground"}`}
              />
              <span
                className={`text-xs tabular-nums ${isExpiringSoon ? "text-destructive-foreground font-medium" : "text-muted-foreground"}`}
              >
                {expiresText}
              </span>
            </div>
            {isExpiringSoon && (
              <Badge className="bg-red-500/20 text-red-200 border-red-400/40 text-xs px-2 py-0.5 font-medium">
                Expiring Soon
              </Badge>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
