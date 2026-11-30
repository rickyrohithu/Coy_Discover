"use client";

import { House } from "lucide-react";
import { TopBar } from "./top-bar";

export function Home({ onOpenDiscover }: { onOpenDiscover: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <TopBar title="Home" subtitle="Intentionally left blank." />

      <div className="flex flex-1 items-center justify-center px-5 pb-10">
        <div className="w-full rounded-[28px] border-2 border-ink bg-lilac p-6 text-center shadow-hard">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-white">
            <House size={24} aria-hidden="true" />
          </div>
          <h2 className="mt-4 text-[23px] font-extrabold leading-tight tracking-[-0.035em]">
            This tab is blank on purpose
          </h2>
          <p className="mx-auto mt-2 max-w-[250px] text-[13px] font-medium leading-snug text-muted">
            The assignment lives in Discover. Go find someone worth swiping
            right for.
          </p>
          <button type="button" className="btn btn-sm mt-5" onClick={onOpenDiscover}>
            Open Discover
          </button>
        </div>
      </div>
    </div>
  );
}
