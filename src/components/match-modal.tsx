"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Heart, Lock } from "lucide-react";
import type { MatchProfile } from "@/lib/types";

type MatchModalProps = {
  match: MatchProfile;
  onClose: () => void;
  onViewMatches: () => void;
};

const CONFETTI = [
  { left: "10%", top: "16%", size: 14, delay: "0s", color: "#ff3d81" },
  { left: "22%", top: "44%", size: 10, delay: "0.7s", color: "#d81e63" },
  { left: "34%", top: "10%", size: 9, delay: "1.2s", color: "#ffffff" },
  { left: "50%", top: "36%", size: 12, delay: "0.35s", color: "#ff3d81" },
  { left: "66%", top: "12%", size: 10, delay: "1.6s", color: "#ffffff" },
  { left: "78%", top: "40%", size: 15, delay: "0.9s", color: "#ff3d81" },
  { left: "88%", top: "20%", size: 9, delay: "0.15s", color: "#d81e63" },
  { left: "58%", top: "54%", size: 8, delay: "2s", color: "#ffffff" },
];

export function MatchModal({ match, onClose, onViewMatches }: MatchModalProps) {
  const reduceMotion = useReducedMotion();
  const primaryRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    primaryRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-ink/45 p-5 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.18 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="match-title"
        aria-describedby="match-description"
        className="w-full max-w-[370px] overflow-hidden rounded-[30px] border-2 border-ink bg-white shadow-[7px_7px_0_var(--color-ink)]"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.9, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={reduceMotion ? {} : { opacity: 0, scale: 0.95, y: 10 }}
        transition={{ type: "spring", stiffness: 330, damping: 27 }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative overflow-hidden border-b-2 border-ink bg-lilac px-5 pb-6 pt-7 text-center">
          {CONFETTI.map((heart, index) => (
            <Heart
              key={index}
              aria-hidden="true"
              size={heart.size}
              fill="currentColor"
              strokeWidth={0}
              className="confetti-heart"
              style={{
                left: heart.left,
                top: heart.top,
                animationDelay: heart.delay,
                color: heart.color,
              }}
            />
          ))}

          <p className="text-[10px] font-extrabold uppercase tracking-[0.24em] text-ink/55">
            Mutual like
          </p>

          <div className="mt-4 flex items-center justify-center">
            <div className="relative h-[86px] w-[86px] -rotate-6 overflow-hidden rounded-full border-2 border-ink bg-white shadow-hard-sm">
              <Image
                src={match.photo}
                alt=""
                fill
                sizes="86px"
                className="object-cover"
              />
            </div>
            <div className="relative z-10 -mx-3 grid h-[86px] w-[86px] rotate-6 place-items-center rounded-full border-2 border-ink bg-pink text-[30px] font-extrabold text-ink shadow-hard-sm">
              R
            </div>
          </div>

          <h2
            id="match-title"
            className="mt-5 text-[46px] font-extrabold leading-[0.86] tracking-[-0.05em] text-ink"
          >
            It&rsquo;s a<br />
            match!
          </h2>
        </div>

        <div className="px-6 pb-6 pt-5 text-center">
          <p
            id="match-description"
            className="text-[14px] font-medium leading-snug text-muted"
          >
            You and{" "}
            <span className="font-extrabold text-ink">{match.name}</span> liked
            each other. The secret&rsquo;s out — say hi before the spark fades.
          </p>

          <button
            ref={primaryRef}
            type="button"
            className="btn mt-5 w-full"
            onClick={onViewMatches}
          >
            See your matches
          </button>

          <button
            type="button"
            className="mt-3 cursor-pointer text-[13.5px] font-bold text-ink underline decoration-2 underline-offset-4"
            onClick={onClose}
          >
            Keep swiping
          </button>

          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-muted">
            <Lock size={11} aria-hidden="true" />
            Only mutual likes are ever revealed.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
