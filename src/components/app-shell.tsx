"use client";

import { useState } from "react";
import { BottomNav, type Tab } from "./bottom-nav";
import { Discover } from "./discover";
import { Home } from "./home";
import { Matches } from "./matches";

export function AppShell() {
  const [tab, setTab] = useState<Tab>("discover");
  const [matchCount, setMatchCount] = useState(0);

  return (
    <div className="app-frame">
      <div className="app-column">
        <main className="relative min-h-0 flex-1">
          <section
            aria-label="Home"
            className={
              tab === "home" ? "absolute inset-0 flex flex-col" : "hidden"
            }
          >
            <Home onOpenDiscover={() => setTab("discover")} />
          </section>

          <section
            aria-label="Discover"
            className={
              tab === "discover" ? "absolute inset-0 flex flex-col" : "hidden"
            }
          >
            <Discover
              active={tab === "discover"}
              onMatch={() => setMatchCount((count) => count + 1)}
              onOpenMatches={() => setTab("matches")}
              onReset={() => setMatchCount(0)}
            />
          </section>

          <section
            aria-label="Matches"
            className={tab === "matches" ? "absolute inset-0 overflow-y-auto" : "hidden"}
          >
            <Matches
              active={tab === "matches"}
              onCountChange={setMatchCount}
              onOpenDiscover={() => setTab("discover")}
            />
          </section>
        </main>

        <BottomNav active={tab} matchCount={matchCount} onChange={setTab} />
      </div>
    </div>
  );
}
