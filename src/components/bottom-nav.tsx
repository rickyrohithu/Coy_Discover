"use client";

import { Compass, Heart, House } from "lucide-react";

export type Tab = "home" | "discover" | "matches";

type BottomNavProps = {
  active: Tab;
  matchCount: number;
  onChange: (tab: Tab) => void;
};

const TABS = [
  { id: "home", label: "Home", Icon: House },
  { id: "discover", label: "Discover", Icon: Compass },
  { id: "matches", label: "Matches", Icon: Heart },
] satisfies { id: Tab; label: string; Icon: typeof House }[];

export function BottomNav({ active, matchCount, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="safe-bottom shrink-0 border-t-2 border-ink bg-white px-2 pt-2.5"
    >
      <div className="flex items-start justify-around">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = active === id;

          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? "page" : undefined}
              className="flex min-w-[78px] cursor-pointer flex-col items-center gap-1.5 rounded-2xl pb-0.5"
            >
              <span
                className={`relative grid h-10 w-[74px] place-items-center rounded-full transition-colors ${
                  isActive
                    ? "border-2 border-ink bg-pink shadow-[2px_2px_0_var(--color-ink)]"
                    : "border-2 border-transparent"
                }`}
              >
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.4 : 2}
                  className={isActive ? "text-ink" : "text-muted"}
                  fill={isActive && id === "matches" ? "currentColor" : "none"}
                />
                {id === "matches" && matchCount > 0 && !isActive ? (
                  <span
                    aria-hidden="true"
                    className="absolute right-[17px] top-[3px] h-[7px] w-[7px] rounded-full border border-white bg-pink"
                  />
                ) : null}
              </span>
              <span
                className={`text-[11.5px] font-bold leading-none ${
                  isActive ? "text-ink" : "text-muted"
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
