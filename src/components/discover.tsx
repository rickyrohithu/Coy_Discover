"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, RotateCcw, X } from "lucide-react";
import { fetchFeed, postSwipe, resetDemo } from "@/lib/client";
import type {
  FeedProfile,
  MatchProfile,
  SwipeDirection,
} from "@/lib/types";
import { MatchModal } from "./match-modal";
import { SwipeCard, type SwipeCardHandle } from "./swipe-card";
import { TopBar } from "./top-bar";

type DiscoverProps = {
  active: boolean;
  onMatch: () => void;
  onOpenMatches: () => void;
  onReset: () => void;
};

export function Discover({
  active,
  onMatch,
  onOpenMatches,
  onReset,
}: DiscoverProps) {
  const [feed, setFeed] = useState<FeedProfile[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [match, setMatch] = useState<MatchProfile | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deckKey, setDeckKey] = useState(0);
  const [resetting, setResetting] = useState(false);

  const topCardRef = useRef<SwipeCardHandle | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const loadFeed = useCallback(async () => {
    try {
      const profiles = await fetchFeed();
      setFeed(profiles);
      setLoadError(false);
      setDeckKey((key) => key + 1);
    } catch {
      setFeed(null);
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetchFeed()
      .then((profiles) => {
        if (cancelled) return;
        setFeed(profiles);
        setLoadError(false);
        setDeckKey((key) => key + 1);
      })
      .catch(() => {
        if (cancelled) return;
        setFeed(null);
        setLoadError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!active || match || !feed || feed.length === 0) return;

      if (event.key === "ArrowRight") {
        event.preventDefault();
        topCardRef.current?.swipe("like");
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        topCardRef.current?.swipe("pass");
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, feed, match]);

  function handleSwipe(direction: SwipeDirection) {
    const profile = feed?.[0];
    if (!profile) return;

    // Optimistic UI: the card is already flying out, so drop it from the deck
    // immediately. The server remains the source of truth on reload.
    setFeed((current) => (current ? current.slice(1) : current));

    void postSwipe(profile.id, direction)
      .then((result) => {
        if (result.matched && result.match) {
          setMatch(result.match);
          onMatch();
        }
      })
      .catch(() => {
        showToast("Couldn't save that swipe. Refreshing your deck…");
        void loadFeed();
      });
  }

  async function handleReset() {
    const confirmed = window.confirm(
      "Start over? This clears every swipe and match in the demo.",
    );
    if (!confirmed) return;

    setResetting(true);
    try {
      await resetDemo();
      setMatch(null);
      onReset();
      await loadFeed();
      showToast("Deck reset. Fresh faces incoming.");
    } catch {
      showToast("Couldn't reset the demo. Please try again.");
    } finally {
      setResetting(false);
    }
  }

  const isLoading = feed === null && !loadError;
  const isDeckEmpty = feed !== null && feed.length === 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <TopBar
        title="Discover"
        right={
          <span
            className={`pill ${
              feed && feed.length > 0 && feed.length <= 5 ? "pill-pink" : ""
            }`}
          >
            {feed === null ? "Loading" : `${feed.length} left`}
          </span>
        }
      />

      <div className="flex min-h-0 flex-1 flex-col px-4 pb-2 pt-2.5">
        <div className="relative min-h-0 flex-1">
          {isLoading ? <DeckSkeleton /> : null}

          {loadError ? (
            <div className="grid h-full place-items-center">
              <div className="w-full rounded-[28px] border-2 border-ink bg-lilac p-6 text-center shadow-hard">
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-white">
                  <X size={22} aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-[22px] font-extrabold tracking-[-0.03em]">
                  Your deck didn&rsquo;t load
                </h2>
                <p className="mt-1.5 text-[13px] font-medium leading-snug text-muted">
                  Check that the app is running, then try once more.
                </p>
                <button
                  type="button"
                  className="btn btn-sm mt-4"
                  onClick={() => {
                    setLoadError(false);
                    void loadFeed();
                  }}
                >
                  Try again
                </button>
              </div>
            </div>
          ) : null}

          {isDeckEmpty ? (
            <div className="grid h-full place-items-center">
              <div className="w-full rounded-[28px] border-2 border-ink bg-lilac p-6 text-center shadow-hard">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border-2 border-ink bg-white">
                  <Heart size={24} aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-[24px] font-extrabold leading-[1.05] tracking-[-0.035em]">
                  That&rsquo;s everyone
                  <br />
                  for now
                </h2>
                <p className="mt-2 text-[13px] font-medium leading-snug text-muted">
                  You&rsquo;ve seen all 32 profiles. New people show up all the
                  time — check back soon.
                </p>
                <button
                  type="button"
                  className="btn btn-sm mt-4 w-full"
                  onClick={onOpenMatches}
                >
                  See your matches
                </button>
                <button
                  type="button"
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] font-bold text-ink underline decoration-2 underline-offset-4 disabled:cursor-not-allowed disabled:opacity-50"
                  onClick={() => void handleReset()}
                  disabled={resetting}
                >
                  <RotateCcw size={13} aria-hidden="true" />
                  {resetting ? "Resetting…" : "Start over (demo)"}
                </button>
              </div>
            </div>
          ) : null}

          {feed && feed.length > 0 ? (
            <div className="relative h-full">
              {feed.slice(0, 3).map((profile, index) => (
                <SwipeCard
                  key={`${deckKey}-${profile.id}`}
                  ref={index === 0 ? topCardRef : undefined}
                  profile={profile}
                  index={index}
                  active={index === 0}
                  onSwipe={handleSwipe}
                />
              ))}
            </div>
          ) : null}
        </div>

        {feed && feed.length > 0 ? (
          <div className="mt-4 flex shrink-0 flex-col items-center gap-1.5 pb-1">
            <div className="flex items-center gap-6">
              <button
                type="button"
                aria-label="Pass"
                onClick={() => topCardRef.current?.swipe("pass")}
                className="group flex cursor-pointer flex-col items-center gap-1"
              >
                <span className="grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-ink bg-white shadow-[3px_3px_0_var(--color-ink)] transition-transform duration-100 group-hover:-translate-x-px group-hover:-translate-y-px group-hover:shadow-[4px_4px_0_var(--color-ink)] group-active:translate-x-[2px] group-active:translate-y-[2px] group-active:shadow-[1px_1px_0_var(--color-ink)]">
                  <X size={23} strokeWidth={2.4} className="text-ink" aria-hidden="true" />
                </span>
                <span className="text-[10.5px] font-bold text-muted">Pass</span>
              </button>

              <button
                type="button"
                aria-label="Like"
                onClick={() => topCardRef.current?.swipe("like")}
                className="group flex cursor-pointer flex-col items-center gap-1"
              >
                <span className="grid h-[52px] w-[52px] place-items-center rounded-full border-2 border-ink bg-pink shadow-[3px_3px_0_var(--color-ink)] transition-transform duration-100 group-hover:-translate-x-px group-hover:-translate-y-px group-hover:shadow-[4px_4px_0_var(--color-ink)] group-active:translate-x-[2px] group-active:translate-y-[2px] group-active:shadow-[1px_1px_0_var(--color-ink)]">
                  <Heart
                    size={22}
                    strokeWidth={2.2}
                    fill="currentColor"
                    className="text-ink"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-[10.5px] font-bold text-muted">Like</span>
              </button>
            </div>

            <p className="text-[11px] font-semibold text-muted sm:hidden">
              Swipe or tap &middot; right to like, left to pass
            </p>
            <p className="hidden text-[11px] font-semibold text-muted sm:block">
              Drag the card, or use &larr; &rarr;
            </p>
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {match ? (
          <MatchModal
            match={match}
            onClose={() => setMatch(null)}
            onViewMatches={() => {
              setMatch(null);
              onOpenMatches();
            }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {toast ? (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none absolute bottom-3 left-1/2 z-40 w-max max-w-[calc(100%-32px)] -translate-x-1/2 rounded-full border border-white/15 bg-ink px-4 py-2.5 text-center text-[12px] font-semibold leading-snug text-white shadow-lg"
          >
            {toast}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function DeckSkeleton() {
  return (
    <div
      className="relative h-full overflow-hidden rounded-[28px] border-2 border-ink bg-soft shadow-[5px_5px_0_var(--color-ink)]"
      aria-busy="true"
      aria-label="Loading profiles"
    >
      <div className="skeleton h-full w-full opacity-70" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-5">
        <div className="skeleton h-7 w-36 rounded-full" />
        <div className="skeleton h-3.5 w-52 rounded-full" />
        <div className="skeleton h-3.5 w-44 rounded-full" />
        <div className="flex gap-2 pt-1">
          <div className="skeleton h-6 w-20 rounded-full" />
          <div className="skeleton h-6 w-16 rounded-full" />
          <div className="skeleton h-6 w-24 rounded-full" />
        </div>
      </div>
    </div>
  );
}
