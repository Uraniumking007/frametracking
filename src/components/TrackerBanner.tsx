import { useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useArbitrationStore } from "@/lib/store/arbitrationStore";

function updated(at: number) {
  return at
    ? "Updated " +
        new Date(at).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
    : "Waiting for data";
}

function ScheduleStatus() {
  const { data, isLoading } = useArbitrationStore();

  return (
    <>
      {isLoading
        ? "Refreshing…"
        : data.error
          ? "Refresh failed"
          : updated(data.lastUpdated ?? 0)}
    </>
  );
}

function FeedStatus() {
  const cache = useQueryClient().getQueryCache();

  const status = useSyncExternalStore(
    (notify) => cache.subscribe(notify),
    () => {
      const feeds = cache.findAll({
        type: "active",
        predicate: (q) =>
          ["wf", "oracle", "browse"].includes(String(q.queryKey[0])),
      });

      if (feeds.some((q) => q.state.fetchStatus === "fetching"))
        return "Refreshing…";

      if (feeds.some((q) => q.state.fetchStatus === "paused"))
        return "Refresh paused";

      if (feeds.some((q) => q.state.status === "error"))
        return "Some data unavailable";

      return feeds.length
        ? updated(Math.min(...feeds.map((q) => q.state.dataUpdatedAt)))
        : "";
    },
    () => "",
  );

  return <>{status}</>;
}

export function TrackerBanner({ title }: { title: string }) {
  const seed = Array.from(title).reduce((sum, c) => sum + c.charCodeAt(0), 0);
  const eclipse = ["Void Fissures", "Archon Hunt", "Sortie"].includes(title);
  const moons = ["Bounties", "Open World Cycles", "Invasions"].includes(title);

  const tint = eclipse
    ? "var(--steel)"
    : moons
      ? "var(--chart-2)"
      : "var(--primary)";

  const x = 530 + (seed % 120);

  return (
    <div className="tracker-banner" style={{ color: tint }}>
      <svg
        aria-hidden="true"
        viewBox="0 0 840 160"
        className="absolute right-0 top-0 h-full w-auto max-w-none"
      >
        <defs>
          <linearGradient id="atmosphere" x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".02" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".53" />
          </linearGradient>
          <linearGradient id="moon" x1="0" y1="0" x2=".65" y2=".85">
            <stop stopColor="#fff6ce" />
            <stop offset=".45" stopColor="currentColor" />
            <stop offset="1" stopColor="#132331" />
          </linearGradient>
        </defs>
        <rect width="840" height="160" fill="url(#atmosphere)" />
        {Array.from({ length: 79 }, (_, i) => (
          <circle
            key={i}
            cx={(i * 137 + seed) % 840}
            cy={(i * i * 13 + seed) % 111}
            r={i % 8 ? 0.65 : 1.3}
            fill="#e5fbff"
            opacity=".68"
          />
        ))}
        <g transform={`translate(${x} 78) rotate(-14)`}>
          <circle r="58" fill="url(#moon)" />
          {eclipse && (
            <>
              <circle cx="7" cy="3" r="55" fill="var(--background)" />
              <path
                d="M-22 -74 2 -9 -9 -4 12 68 5 9 18 2Z"
                fill="currentColor"
              />
            </>
          )}
          {moons && (
            <>
              <circle cx="-116" cy="-50" r="21" fill="url(#moon)" />
              <circle cx="-170" cy="-64" r="9" fill="url(#moon)" />
            </>
          )}
          <circle
            r="68"
            fill="none"
            stroke="currentColor"
            opacity=".36"
            strokeDasharray="125 8 2 8"
          />
          <path
            d="M-54 -20 C-290 -10 -198 35 0 22 S242 -14 56 -17"
            fill="none"
            stroke="#ffe8bd"
            strokeWidth="1.4"
          />
          <ellipse
            rx="238"
            ry="32"
            fill="none"
            stroke="currentColor"
            opacity=".4"
          />
          <circle cx="134" cy="-26" r="6" fill="url(#moon)" />
        </g>
        <path
          fill="#254552"
          d="M0 154 236 104 310 124 408 85 453 112 505 97 598 132 725 77 755 95 840 57V160H0Z"
        />
        <path
          fill="#122631"
          d="M0 160 295 101 387 135 443 109 546 148 643 112 690 125 779 76 840 93V160Z"
        />
        <path
          fill="#08121c"
          d="M0 160 300 130 460 154 602 146 698 132 718 111 726 58 734 106 745 120 771 109 780 91 788 106 840 85V160Z"
        />
        <path
          fill="#ffcf88"
          d="M725 76h2v25h-2zM737 125h8v1h-8zM753 120h4v1h-4z"
        />
      </svg>
      <div className="relative z-10">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <div className="mt-2 min-h-5 text-sm tabular-nums text-secondary-foreground">
          {title === "Arbitration" ? <ScheduleStatus /> : <FeedStatus />}
        </div>
      </div>
    </div>
  );
}
