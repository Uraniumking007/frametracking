import {
  Table,
  TableCaption,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import rewardTables from "@/data/open-world-bounty-rewards.json";

type Rotation = "A" | "B" | "C";

export function OpenWorldBountyRewards({ rotation }: { rotation: Rotation }) {
  return (
    <Tabs defaultValue={rewardTables[0].hub}>
      <TabsList aria-label="Open world" className="max-w-full">
        {rewardTables.map(({ hub }) => (
          <TabsTrigger key={hub} value={hub}>
            {hub}
          </TabsTrigger>
        ))}
      </TabsList>
      {rewardTables.map((world) => (
        <TabsContent key={world.hub} value={world.hub}>
          <WorldRewards world={world} rotation={rotation} />
        </TabsContent>
      ))}
      <Button variant="link" className="w-fit px-0" asChild>
        <a href="https://www.warframe.com/droptables">
          Official drop tables ↗
        </a>
      </Button>
    </Tabs>
  );
}

function WorldRewards({
  world,
  rotation,
}: {
  world: (typeof rewardTables)[number];
  rotation: Rotation;
}) {
  const [tier, setTier] = useState(0);
  const { hub, location, tiers } = world;
  const { level, rotations } = tiers[tier];
  const stages = rotations[rotation];

  return (
    <div className="grid items-start gap-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
      <div>
        <h4 className="mb-3 text-sm font-medium">{location}</h4>
        <div className="flex flex-wrap gap-1 sm:flex-col">
          {tiers.map((item, i) => (
            <Button
              key={item.level}
              size="sm"
              variant={i === tier ? "secondary" : "ghost"}
              aria-pressed={i === tier}
              className="justify-start"
              onClick={() => setTier(i)}
            >
              Level {item.level}
            </Button>
          ))}
        </div>
      </div>
      <div className="min-w-0 rounded-lg border bg-card">
        {stages ? (
          <Table className="w-full text-left text-xs text-foreground">
            <TableCaption className="sr-only">
              {hub}, level {level}, rotation {rotation} bounty rewards
            </TableCaption>
            <TableHeader className="text-muted-foreground">
              <TableRow>
                <TableHead scope="col" className="px-3 py-1 font-medium">
                  Reward
                </TableHead>
                <TableHead
                  scope="col"
                  className="px-3 py-1 text-right font-medium"
                >
                  Chance
                </TableHead>
              </TableRow>
            </TableHeader>
            {stages.map(({ name, rewards }) => (
              <TableBody key={name}>
                <TableRow className="bg-secondary/50">
                  <TableHead
                    scope="rowgroup"
                    colSpan={2}
                    className="whitespace-normal px-3 py-1.5"
                  >
                    {name}
                  </TableHead>
                </TableRow>
                {rewards.map(([item, chance]) => (
                  <TableRow
                    key={item}
                    className="border-b border-border last:border-0"
                  >
                    <TableCell className="whitespace-normal px-3 py-1.5">
                      {item}
                    </TableCell>
                    <TableCell className="whitespace-normal px-3 py-1.5 text-right tabular-nums">
                      {chance}%
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            ))}
          </Table>
        ) : (
          <p className="px-3 pb-2 text-xs text-muted-foreground">
            No table published for rotation {rotation}.
          </p>
        )}
      </div>
    </div>
  );
}
