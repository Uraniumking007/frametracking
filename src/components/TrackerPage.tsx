import { TrackerBanner } from "@/components/TrackerBanner";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

export function TrackerPage({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6 lg:px-10 lg:py-7">
        <TrackerBanner title={title} />
        <div
          className={`tracker-content space-y-8 ${["Bounties", "Void Fissures", "Invasions"].includes(title) ? "" : "mx-auto max-w-4xl"}`}
        >
          {children}
        </div>
      </div>
    </main>
  );
}

export function TrackerLoadError({
  subject,
  retry,
}: {
  subject: string;
  retry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 border-y border-border py-4"
    >
      <p className="text-sm text-secondary-foreground">
        Couldn’t load {subject}.
      </p>
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="dark"
        onClick={retry}
      >
        Try again
      </Button>
    </div>
  );
}
