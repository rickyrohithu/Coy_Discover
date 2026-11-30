"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Heart, Lock, RefreshCw } from "lucide-react";
import { fetchMatches } from "@/lib/client";
import { timeAgo } from "@/lib/time";
import type { MatchProfile } from "@/lib/types";
import { TopBar } from "./top-bar";

type MatchesProps = {
  active: boolean;
  onCountChange: (count: number) => void;
  onOpenDiscover: () => void;
};

export function Matches({ active, onCountChange, onOpenDiscover }: MatchesProps) {
  const [matches, setMatches] = useState<MatchProfile[] | null>(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchMatches();
      setMatches(data);
      setError(false);
      onCountChange(data.length);
    } catch {
      setError(true);
    }
  }, [onCountChange]);

  useEffect(() => {
    let cancelled = false;

    fetchMatches()
      .then((data) => {
        if (cancelled) return;
        setMatches(data);
        setError(false);
        onCountChange(data.length);
      })
      .catch(() => {
        if (cancelled) return;
        setError(true);
      });

    return () => {
      cancelled = true;
    };
  }, [active, onCountChange]);

  return (
    <div className="min-h-full pb-8">
      <TopBar
        title="Matches"
        right={
          <span className="pill">
            {matches === null ? "—" : `${matches.length} total`}
          </span>
        }
      />

      <div className="px-5">
        <div className="flex items-start gap-3 rounded-[22px] border-2 border-ink bg-lilac p-4 shadow-hard-sm">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-white">
            <Lock size={16} aria-hidden="true" />
          </div>
          <p className="pt-0.5 text-[12.5px] font-semibold leading-snug text-ink/80">
            Only mutual likes show up here. If someone likes you first, they stay
            a secret.
          </p>
        </div>

        {matches === null && !error ? <MatchesSkeleton /> : null}

        {error ? (
          <div className="mt-5 rounded-[24px] border-2 border-ink bg-white p-6 text-center shadow-hard-sm">
            <h2 className="text-[20px] font-extrabold tracking-[-0.03em]">
              Couldn&rsquo;t load matches
            </h2>
            <p className="mt-1.5 text-[13px] font-medium text-muted">
              Give it another try in a second.
            </p>
            <button
              type="button"
              className="btn btn-sm mt-4"
              onClick={() => {
                setError(false);
                void load();
              }}
            >
              <RefreshCw size={15} aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : null}

        {matches && matches.length === 0 && !error ? (
          <div className="mt-5 rounded-[28px] border-2 border-ink bg-lilac px-6 py-7 text-center shadow-hard">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-white">
              <Heart size={24} aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-[24px] font-extrabold leading-tight tracking-[-0.035em]">
              No matches yet
            </h2>
            <p className="mx-auto mt-2 max-w-[260px] text-[13px] font-medium leading-snug text-muted">
              When you and your crush both swipe right, it&rsquo;s a match — and
              they&rsquo;ll show up here.
            </p>
            <button
              type="button"
              className="btn btn-sm mt-5"
              onClick={onOpenDiscover}
            >
              Go to Discover
            </button>
          </div>
        ) : null}

        {matches && matches.length > 0 && !error ? (
          <>
            <h2 className="mt-6 text-[10.5px] font-extrabold uppercase tracking-[0.2em] text-muted">
              Your matches
            </h2>
            <ul className="mt-1 divide-y divide-line">
              {matches.map((match) => (
                <li key={match.id} className="flex items-center gap-3 py-3.5">
                  <div className="relative h-[58px] w-[58px] shrink-0">
                    <div className="relative h-full w-full overflow-hidden rounded-full border-2 border-ink bg-soft">
                      <Image
                        src={match.photo}
                        alt=""
                        fill
                        sizes="58px"
                        className="object-cover"
                      />
                    </div>
                    <span className="absolute -bottom-0.5 -right-1 grid h-[22px] w-[22px] place-items-center rounded-full border-2 border-ink bg-pink">
                      <Heart
                        size={10}
                        fill="currentColor"
                        className="text-ink"
                        aria-hidden="true"
                      />
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[16px] font-extrabold leading-tight tracking-[-0.02em]">
                      {match.name}, {match.age}
                    </p>
                    <p className="mt-0.5 truncate text-[12.5px] font-medium text-muted">
                      {match.city} · Matched {timeAgo(match.matchedAt)}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-full bg-pink-soft px-2.5 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.06em] text-pink-strong">
                    Match
                  </span>
                </li>
              ))}
            </ul>

            <p className="mt-5 text-center text-[11px] font-semibold text-muted">
              Matches are mutual. Always.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}

function MatchesSkeleton() {
  return (
    <div className="mt-6 space-y-4" aria-busy="true" aria-label="Loading matches">
      {[0, 1, 2].map((index) => (
        <div key={index} className="flex items-center gap-3">
          <div className="skeleton h-[58px] w-[58px] shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-32 rounded-full" />
            <div className="skeleton h-3 w-44 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
