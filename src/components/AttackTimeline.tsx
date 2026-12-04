"use client";

import clsx from "clsx";
import { motion } from "framer-motion";
import type { TimelineEvent } from "@/lib/types";
import { staggerContainer, staggerItem } from "@/lib/motion";

const dotClass: Record<TimelineEvent["dot"], string> = {
  neutral: "bg-outline",
  warning: "bg-warning",
  ember: "bg-ember-orange",
  error: "bg-error",
};

export function AttackTimeline({
  events,
  dense = false,
}: {
  events: TimelineEvent[];
  dense?: boolean;
}) {
  return (
    <div className="overflow-x-auto pb-gutter-sm">
      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className={clsx(
          "relative grid gap-gutter-sm pt-gutter-sm",
          dense ? "grid-cols-4 min-w-[460px]" : "grid-cols-4 gap-gutter-md min-w-[540px]"
        )}
      >
        <div className="absolute top-4 left-4 right-4 h-px bg-outline-variant" aria-hidden="true" />
        {events.map((ev, i) => (
          <motion.div key={i} variants={staggerItem} className="relative flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-xs">
              <span
                className={clsx(
                  "relative z-10 w-2.5 h-2.5 rounded-full border border-surface shrink-0",
                  dotClass[ev.dot]
                )}
              />
              <span
                className={clsx(
                  "font-mono text-mono-sm tabular-nums",
                  ev.highlight ? "text-ember-orange" : "text-on-surface-variant"
                )}
              >
                {ev.time}
                {!dense ? " UTC" : ""}
              </span>
            </div>
            <p className={clsx("font-body text-on-surface leading-snug", dense ? "text-body-sm" : "text-body-md")}>
              {ev.title}
            </p>
            {!dense && ev.detail && (
              <span className="font-mono text-mono-sm text-on-surface-variant">{ev.detail}</span>
            )}
            <span
              className={clsx(
                "self-start font-mono text-mono-sm px-1.5 py-0.5 rounded-sm border",
                ev.highlight
                  ? "bg-ember-container border-ember-orange text-on-ember-container"
                  : "bg-surface-container border-outline-variant text-on-surface-variant"
              )}
            >
              {ev.mitre}
              {!dense && ev.mitreLabel ? ` · ${ev.mitreLabel}` : ""}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
