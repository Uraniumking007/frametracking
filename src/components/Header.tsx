import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Menu, ChevronDown,Settings as SettingsIcon,Search as SearchIcon } from "lucide-react";
import { Link, useNavigate } from "@tanstack/react-router";

import { useEffect, useRef, useState, useMemo } from "react";
import { PlatformSelect } from "./PlatformSelect";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { useDashboardPrefs, togglePref } from "@/lib/store/dashboardPrefs";
import { rankItem } from "@tanstack/match-sorter-utils";

type RouteItem = {
  key: string;
  label: string;
  to: string;
  keywords?: string[];
};

const routes: RouteItem[] = [
  { key: "dashboard", label: "Dashboard", to: "/", keywords: ["home", "main"] },
  { key: "alerts", label: "Alerts", to: "/alerts" },
  { key: "events", label: "Events", to: "/events" },
  {
    key: "fissures",
    label: "Void Fissures",
    to: "/fissures",
    keywords: ["fissure", "relic", "void"],
  },
  {
    key: "invasions",
    label: "Invasions",
    to: "/invasions",
    keywords: ["invasion"],
  },
  { key: "bounties", label: "Bounties", to: "/bounties", keywords: ["bounty"] },
  {
    key: "archon-hunt",
    label: "Archon Hunt",
    to: "/archon-hunt",
    keywords: ["archon", "hunt"],
  },
  {
    key: "arbitration",
    label: "Arbitration",
    to: "/arbitration",
    keywords: ["arbi", "arb"],
  },
  {
    key: "cycles",
    label: "Open World Cycles",
    to: "/cycles",
    keywords: ["cycle", "cetus", "vallis", "cambion"],
  },
  { key: "sortie", label: "Sortie", to: "/sortie" },
  { key: "news", label: "News", to: "/news" },
];

export default function Header() {
  const [drawer, setDrawer] = useState(false);
  const prefs = useDashboardPrefs();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Fuzzy search with ranking
  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) return [];

    const scoredRoutes = routes
      .flatMap((route) => {
        // Create searchable text from label, key, and keywords
        const searchableText = [
          route.label.toLowerCase(),
          route.key.toLowerCase(),
          ...(route.keywords || []).map((k) => k.toLowerCase()),
        ].join(" ");

        // Rank the item using fuzzy matching
        const rank = rankItem(searchableText, query);

        return rank.passed ? [{ ...route, rank }] : [];
      })
      .sort((a, b) => {
        // Sort by rank (better matches first)
        if (a.rank.rank < b.rank.rank) return -1;

        if (a.rank.rank > b.rank.rank) return 1;

        return 0;
      })
      .slice(0, 5); // Limit to top 5 results

    return scoredRoutes;
  }, [searchText]);


  function handleSearchSubmit(route?: RouteItem) {
    const targetRoute = route || searchResults.at(selectedIndex);

    if (!targetRoute) return;

    void navigate({
      to: targetRoute.to,
      params: (prev) => prev,
      search: (prev) => prev,
    });
    setSearchText("");
    setSelectedIndex(0);
    setIsOpen(false);
    searchRef.current?.blur();
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const isMac = navigator.platform.toUpperCase().includes("MAC");

      if (
        (isMac && e.metaKey && e.key.toLowerCase() === "k") ||
        (!isMac && e.ctrlKey && e.key.toLowerCase() === "k")
      ) {
        e.preventDefault();
        searchRef.current?.focus();
        setIsOpen(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();

      if (searchResults.length > 0) {
        handleSearchSubmit();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        Math.min(prev + 1, Math.max(0, searchResults.length - 1)),
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === "Escape") {
      setIsOpen(false);
      searchRef.current?.blur();
    }
  }

  useEffect(() => {
    // Scroll selected item into view
    if (dropdownRef.current && selectedIndex >= 0) {
      const selectedElement = dropdownRef.current.children.item(selectedIndex);

      if (selectedElement) {
        selectedElement.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex]);

  const prefDefs: Array<{ key: keyof typeof prefs; label: string }> = [
    { key: "showNews", label: "News" },
    { key: "showArbitration", label: "Arbitration" },
    { key: "showAlerts", label: "Alerts" },
    { key: "showEvents", label: "Events" },
    { key: "showFissures", label: "Void Fissures" },
    { key: "showBounties", label: "Bounties" },
    { key: "showSortie", label: "Sortie" },
    { key: "showArchon", label: "Archon Hunt" },
    { key: "showInvasions", label: "Invasions" },
    { key: "showCycles", label: "Open World Cycles" },
    { key: "showOmniFirst", label: "Show Omnia Fissures First" },
  ];

  return (
    <header className="relative z-40 border-b border-border bg-background text-foreground">
      <div className="mx-auto grid max-w-[92rem] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3 px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-6 sm:px-6 lg:px-10">
        <Link
          to="/"
          search={(previous) => previous}
          className="flex min-w-0 items-center gap-2.5 rounded-sm focus-visible:outline-2 focus-visible:outline-ring"
        >
          <img
            src="/frametracking.svg"
            alt=""
            width={36}
            height={36}
            className="size-9 shrink-0"
          />
          <span className="truncate text-base font-semibold tracking-tight sm:text-lg">
            FrameTracking
          </span>
        </Link>

        <div className="relative col-span-2 row-start-2 w-full sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-self-end sm:max-w-xs">
          <div className="relative">
            <SearchIcon
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"
              size={16}
            />
            <Input
              placeholder="Find a page…"
              aria-label="Search routes"
              ref={searchRef}
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setSelectedIndex(0);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              onBlur={() => {
                // Delay closing to allow clicking on dropdown items
                setTimeout(() => setIsOpen(false), 200);
              }}
              onKeyDown={handleKeyDown}
              className="h-10 border-border bg-card pl-9 pr-4 text-foreground placeholder:text-muted-foreground focus-visible:ring-ring/60"
            />
          </div>

          {/* Fuzzy search dropdown */}
          {isOpen && searchText.trim() && searchResults.length > 0 && (
            <div
              ref={dropdownRef}
              className="absolute top-full mt-1 w-full max-h-64 overflow-y-auto bg-card border border-border rounded-lg shadow-2xl z-50"
            >
              {searchResults.map((route, index) => (
                <button
                  key={route.key}
                  aria-label={route.label}
                  type="button"
                  onClick={() => handleSearchSubmit(route)}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full text-left px-4 py-2.5 hover:bg-muted/80 transition-colors ${
                    index === selectedIndex
                      ? "bg-muted/80 border-l-2 border-primary"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-foreground font-medium">
                      {route.label}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {route.to === "/" ? "Home" : route.to.slice(1)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* No results message */}
          {isOpen && searchText.trim() && searchResults.length === 0 && (
            <div className="absolute top-full mt-1 w-full bg-card border border-border rounded-lg shadow-2xl z-50 p-4">
              <p className="text-sm text-muted-foreground text-center">
                No routes found for "{searchText}"
              </p>
            </div>
          )}
        </div>

        <div className="col-start-2 row-start-1 flex items-center gap-2 sm:col-start-3">
          <PlatformSelect />

          <Dialog>
            <DialogTrigger asChild>
              <button
                type="button"
                className="grid size-10 shrink-0 place-items-center rounded-md border border-border text-secondary-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                aria-label="Dashboard settings"
                title="Dashboard settings"
              >
                <SettingsIcon size={20} aria-hidden="true" />
              </button>
            </DialogTrigger>
            <DialogContent
              aria-describedby={undefined}
              className="dark max-h-[85dvh] overflow-auto border-border bg-background text-foreground sm:max-w-md"
            >
              <DialogHeader>
                <DialogTitle className="text-foreground tracking-tight">
                  Dashboard Settings
                </DialogTitle>
              </DialogHeader>
              <div className="grid grid-cols-1 gap-3 py-2">
                {prefDefs.map((p) => (
                  <div
                    key={p.key}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/60 hover:bg-secondary/70 transition-colors border border-border"
                  >
                    <Label
                      htmlFor={p.key}
                      className="text-foreground cursor-pointer"
                    >
                      {p.label}
                    </Label>
                    <Switch
                      id={p.key}
                      checked={Boolean(prefs[p.key])}
                      onCheckedChange={() => togglePref(p.key)}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <nav aria-label="Primary" className="border-t border-border">
        <div className="mx-auto hidden max-w-[92rem] items-center sm:flex gap-x-4 px-4 sm:gap-x-6 sm:px-6 lg:px-10">
          {routes.map((route) => ["dashboard", "fissures", "bounties", "cycles"].includes(
                route.key,
              ) && (
              <Link
                key={route.key}
                to={route.to}
                search={(previous) => previous}
                activeOptions={{ exact: true }}
                className="border-b-2 border-transparent py-2.5 text-sm text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                activeProps={{ className: "border-primary text-foreground" }}
              >
                {route.key === "fissures"
                  ? "Fissures"
                  : route.key === "cycles"
                    ? "World Cycles"
                    : route.label}
              </Link>
            ))}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost">
                More <ChevronDown />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              {["Missions", "Intel"].map((group) => (
                <DropdownMenuGroup key={group}>
                  <DropdownMenuLabel className="text-xs uppercase tracking-widest text-primary">
                    {group}
                  </DropdownMenuLabel>
                  {routes.map((r) => (group === "Missions"
                        ? ["sortie", "archon-hunt", "arbitration", "invasions"]
                        : ["alerts", "events", "news"]
                      ).includes(r.key) && (
                      <DropdownMenuItem key={r.key} asChild>
                        <Link
                          to={r.to}
                          search={(prev) => prev}
                          activeProps={{ className: "text-primary" }}
                        >
                          {r.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                </DropdownMenuGroup>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetTrigger asChild>
            <Button variant="ghost" className="m-1 text-primary sm:hidden">
              <Menu />
              Browse trackers
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            aria-describedby={undefined}
            className="overflow-y-auto p-6"
          >
            <SheetTitle>Trackers</SheetTitle>
            <nav className="grid">
              {routes.map((r) => (
                <Link
                  key={r.key}
                  to={r.to}
                  search={(prev) => prev}
                  onClick={() => setDrawer(false)}
                  activeOptions={{ exact: true }}
                  activeProps={{ className: "text-primary" }}
                  className="border-b py-3"
                >
                  {r.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </nav>
    </header>
  );
}
