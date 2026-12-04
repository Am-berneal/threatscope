"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { AlertTriangle } from "lucide-react";
import { staggerItem } from "@/lib/motion";

export function StatTile({
  label,
  value,
  meta,
  context,
  alert,
}: {
  label: string;
  value: string;
  meta: string;
  context: string;
  alert?: boolean;
}) {
  return (
    <motion.article
      variants={staggerItem}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.12, ease: "easeOut" }}
      className={clsx(
        "h-full flex flex-col justify-between gap-gutter-sm p-gutter-lg rounded bg-surface-container-low border",
        alert ? "border-ember-orange" : "border-outline-variant"
      )}
    >
      <header className="flex items-center justify-between gap-gutter-sm">
        <h2
          className={clsx(
            "font-label text-label-md",
            alert ? "text-ember-orange" : "text-on-surface-variant"
          )}
        >
          {label}
        </h2>
        {alert ? (
          <AlertTriangle size={14} className="text-ember-orange" aria-hidden="true" />
        ) : (
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {context}
          </span>
        )}
      </header>
      <div className="flex items-baseline justify-between gap-gutter-sm">
        <p
          className={clsx(
            "font-headline text-headline-lg tabular-nums",
            alert ? "text-ember-orange" : "text-on-surface"
          )}
        >
          {value}
        </p>
        <span
          className={clsx(
            "font-mono text-mono-sm tabular-nums",
            alert ? "text-ember-orange" : "text-on-surface-variant"
          )}
        >
          {meta}
        </span>
      </div>
    </motion.article>
  );
}
