"use client";

import Image from "next/image";
import { useImperativeHandle, useRef, type Ref } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { GraduationCap, MapPin } from "lucide-react";
import type { FeedProfile, SwipeDirection } from "@/lib/types";

export type SwipeCardHandle = {
  swipe: (direction: SwipeDirection) => void;
};

type SwipeCardProps = {
  profile: FeedProfile;
  active: boolean;
  index: number;
  onSwipe: (direction: SwipeDirection) => void;
  ref?: Ref<SwipeCardHandle>;
};

export function SwipeCard({ profile, active, index, onSwipe, ref }: SwipeCardProps) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const busy = useRef(false);

  const rotate = useTransform(x, [-240, 0, 240], [-12, 0, 12]);
  const likeOpacity = useTransform(x, [20, 110], [0, 1]);
  const passOpacity = useTransform(x, [-20, -110], [0, 1]);

  const extraInterests = Math.max(0, profile.interests.length - 3);

  function swipe(direction: SwipeDirection) {
    if (busy.current) return;
    busy.current = true;

    if (reduceMotion) {
      onSwipe(direction);
      return;
    }

    void animate(x, direction === "like" ? 640 : -640, {
      duration: 0.32,
      ease: [0.32, 0.72, 0, 1],
    }).then(() => onSwipe(direction));
  }

  useImperativeHandle(ref, () => ({ swipe }));

  return (
    <motion.div
      className="absolute inset-0 touch-pan-y"
      style={{
        zIndex: 10 - index,
        x: active ? x : 0,
        rotate: active && !reduceMotion ? rotate : 0,
        willChange: "transform",
      }}
      animate={{
        scale: active ? 1 : 1 - index * 0.045,
        y: active ? 0 : index * 13,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      drag={active && !reduceMotion ? "x" : false}
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.9}
      dragMomentum={false}
      onDragEnd={(_, info) => {
        if (!active || busy.current) return;

        if (info.offset.x > 110 || info.velocity.x > 700) {
          swipe("like");
          return;
        }
        if (info.offset.x < -110 || info.velocity.x < -700) {
          swipe("pass");
          return;
        }

        void animate(x, 0, { type: "spring", stiffness: 420, damping: 34 });
      }}
    >
      <div className="relative h-full w-full overflow-hidden rounded-[28px] border-2 border-ink bg-soft shadow-[5px_5px_0_var(--color-ink)]">
        <Image
          src={profile.photo}
          alt=""
          fill
          sizes="(max-width: 640px) 92vw, 380px"
          priority={index < 2}
          draggable={false}
          className="pointer-events-none select-none object-cover"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-gradient-to-t from-black/95 via-black/45 to-transparent" />

        <motion.div
          aria-hidden="true"
          style={{ opacity: likeOpacity }}
          className="pointer-events-none absolute left-5 top-5 z-20 -rotate-[11deg] rounded-xl border-[3px] border-pink-strong bg-white/95 px-3.5 py-1.5 text-[22px] font-extrabold uppercase leading-none tracking-[0.04em] text-pink-strong"
        >
          Like
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ opacity: passOpacity }}
          className="pointer-events-none absolute right-5 top-5 z-20 rotate-[11deg] rounded-xl border-[3px] border-ink bg-white/95 px-3.5 py-1.5 text-[22px] font-extrabold uppercase leading-none tracking-[0.04em] text-ink"
        >
          Nope
        </motion.div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-5 text-white">
          <div className="flex items-end gap-2">
            <h2 className="text-[30px] font-extrabold leading-[0.95] tracking-[-0.035em]">
              {profile.name}
            </h2>
            <span className="pb-0.5 text-[21px] font-semibold text-white/75">
              {profile.age}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-medium text-white/80">
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin size={13} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{profile.city}</span>
            </span>
            {profile.college ? (
              <span className="inline-flex min-w-0 items-center gap-1">
                <GraduationCap size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{profile.college}</span>
              </span>
            ) : null}
          </div>

          <p className="mt-2.5 line-clamp-2 text-[13.5px] font-medium leading-snug text-white/90">
            {profile.bio}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {profile.interests.slice(0, 3).map((interest) => (
              <span
                key={interest}
                className="rounded-full border border-white/30 bg-white/15 px-2.5 py-1 text-[11px] font-semibold leading-none backdrop-blur-sm"
              >
                {interest}
              </span>
            ))}
            {extraInterests > 0 ? (
              <span className="rounded-full border border-white/25 bg-black/20 px-2.5 py-1 text-[11px] font-semibold leading-none">
                +{extraInterests}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
