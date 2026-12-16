import { Tabs, TabsTrigger, TabsList, TabsContent } from "@/components/ui/tabs";
import { TrackerLoadError } from "@/components/TrackerPage";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { safeText } from "@/lib/helpers/helpers";
import { fetchNews, Platform } from "@/lib/warframe/api";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function NewsCard({
  platform,
  full = false,
}: {
  platform: Platform;
  full?: boolean;
}) {
  const [showCommunity, setShowCommunity] = useState(false);

  const news = useQuery({
    queryKey: ["wf", platform, "news"],
    queryFn: () => fetchNews(platform),
    staleTime: 10 * 60_000, // 10 minutes - news updates infrequently
  });

  // Filter news based on community/news selection
  const filteredNews =
    news.data?.filter((n: any) =>
      showCommunity ? n.community : !n.community,
    ) || [];

  if (full && news.isError && !news.data) {
    return (
      <TrackerLoadError subject="news" retry={() => void news.refetch()} />
    );
  }

  return (
    <ExpandableCard
      inline={full}
      title={`${showCommunity ? "Community" : "News"} & Updates`}
      expanded={
        <NewsExpanded
          isLoading={news.isLoading}
          data={news.data}
          showCommunity={showCommunity}
          onToggleCommunity={() => setShowCommunity((c) => !c)}
        />
      }
    >
      <Card className="group hover:shadow-xl transition-all duration-300 border-border bg-muted/50 backdrop-blur-sm hover:bg-muted/70 flex flex-col h-72 md:h-80">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-foreground">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              {showCommunity ? "Community" : "News"} & Updates
            </CardTitle>
            <div className="flex items-center gap-2">
              <Label
                htmlFor="news-toggle"
                className="text-xs text-secondary-foreground"
              >
                {showCommunity ? "Community" : "News"}
              </Label>
              <Switch
                id="news-toggle"
                checked={showCommunity}
                onCheckedChange={() => setShowCommunity((c) => !c)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 overflow-auto pr-4">
          {news.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-3/4 bg-secondary" />
              <Skeleton className="h-4 w-2/3 bg-secondary" />
              <Skeleton className="h-4 w-1/2 bg-secondary" />
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNews.slice(0, 3).map((n: any) => (
                <div
                  key={n.id}
                  className="flex items-start gap-3 p-2 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors"
                >
                  <Badge
                    variant="secondary"
                    className={`text-xs ${
                      n.community
                        ? "bg-purple-500/20 text-purple-300 border-purple-400/30"
                        : "bg-primary/20 text-primary border-primary/30"
                    }`}
                  >
                    {n.community ? "Community" : "News"}
                  </Badge>
                  <span className="text-sm text-foreground leading-relaxed">
                    {safeText(n.title) || String(n.title || "")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </ExpandableCard>
  );
}

function NewsExpanded({
  isLoading,
  data,
  showCommunity,
  onToggleCommunity,
}: {
  isLoading: boolean;
  data?: any[];
  showCommunity: boolean;
  onToggleCommunity: () => void;
}) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-4 w-3/4 bg-secondary" />
        <Skeleton className="h-4 w-2/3 bg-secondary" />
        <Skeleton className="h-4 w-1/2 bg-secondary" />
      </div>
    );
  }

  return (
    <Tabs
      value={showCommunity ? "community" : "news"}
      onValueChange={(value) => {
        if ((value === "community") !== showCommunity) onToggleCommunity();
      }}
    >
      <TabsList aria-label="News category">
        <TabsTrigger value="news">Official news</TabsTrigger>
        <TabsTrigger value="community">Community</TabsTrigger>
      </TabsList>
      {["news", "community"].map((category) => {
        const entries =
          data?.filter(
            (n) => Boolean(n.community) === (category === "community"),
          ) ?? [];

        return (
          <TabsContent key={category} value={category} className="divide-y">
            {!entries.length && (
              <p className="py-6 text-muted-foreground">
                No posts in this category.
              </p>
            )}
            {entries.map((n, i) => {
              const date = Date.parse(n.eta);
              const title = safeText(n.title) || "Untitled update";

              return (
                <article
                  key={n.id || i}
                  className="grid items-baseline gap-2 py-5 sm:grid-cols-[8rem_1fr]"
                >
                  <span className="text-sm text-muted-foreground">
                    {Number.isFinite(date) &&
                      new Date(date).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                  </span>
                  <h3
                    className={
                      i
                        ? "font-medium"
                        : "text-2xl font-semibold tracking-tight"
                    }
                  >
                    {/^https?:\/\//i.test(n.url) ? (
                      <a
                        href={n.url}
                        className="hover:text-primary hover:underline"
                      >
                        {title} ↗
                      </a>
                    ) : (
                      title
                    )}
                  </h3>
                </article>
              );
            })}
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
