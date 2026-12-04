"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TopHeader } from "@/components/TopHeader";
import { SeverityDot } from "@/components/Badge";
import { incidents } from "@/lib/data";
import { staggerContainer, staggerItem } from "@/lib/motion";

export default function IncidentsPage() {
  return (
    <>
      <TopHeader title="Incidents" />
      <section
        aria-label="All incidents"
        className="flex-1 min-h-0 flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container-lowest">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">All Incidents</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {incidents.length} open
            </span>
          </div>
          <span className="font-label text-label-md text-on-surface-variant hidden sm:inline">
            Open a row for the full investigation workspace
          </span>
        </div>

        <motion.ul
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="divide-y divide-outline-variant overflow-y-auto"
        >
          {incidents.map((inc) => (
            <motion.li key={inc.id} variants={staggerItem}>
              <Link
                href={`/incidents/${inc.id}`}
                className="w-full flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-left border-l-2 border-transparent transition-colors duration-100 ease-out hover:bg-surface-container hover:border-ember-orange"
              >
                <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                  <SeverityDot severity={inc.severity} />
                  <span className="font-mono text-mono-sm text-ember-orange shrink-0">{inc.id}</span>
                  <span className="font-body text-body-md text-on-surface truncate">{inc.summary}</span>
                </div>
                <div className="flex items-center gap-gutter-lg shrink-0">
                  <span className="font-mono text-mono-sm text-on-surface-variant hidden md:inline">
                    {inc.host}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums w-14 text-right">
                    {inc.time}
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </section>
    </>
  );
}
