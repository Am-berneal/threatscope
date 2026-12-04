"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { StatTile } from "@/components/StatTile";
import { SeverityDot, SeverityPill } from "@/components/Badge";
import { AttackTimeline } from "@/components/AttackTimeline";
import { incidents } from "@/lib/data";
import { staggerContainer, staggerItem, detailPanelVariants } from "@/lib/motion";

export default function DashboardPage() {
  const [selectedId, setSelectedId] = useState(incidents[0].id);
  const [panelOpen, setPanelOpen] = useState(true);
  const selected = incidents.find((i) => i.id === selectedId) ?? incidents[0];

  const critCount = incidents.filter((i) => i.severity === "CRITICAL").length;
  const highCount = incidents.filter((i) => i.severity === "HIGH").length;
  const deadRules = 2;

  return (
    <>
      <TopHeader title="Incident Dashboard" />

      <motion.section
        aria-label="Key telemetry metrics"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md items-stretch"
      >
        <StatTile
          label="Open Incidents"
          value={String(incidents.length)}
          meta={`${critCount} crit · ${highCount} high`}
          context="24h"
        />
        <StatTile label="Rule Coverage %" value="94.2%" meta="113/120 hosts" context="MITRE v15" />
        <StatTile
          label="Rules Silently Dead"
          value={String(deadRules)}
          meta="silent >6h"
          context=""
          alert
        />
        <StatTile label="Actions Pending Approval" value="3" meta="1 isolate · 2 revoke" context="queue" />
      </motion.section>

      <div className="flex-1 min-h-0 grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <section
          aria-label="Grouped incidents"
          className={`${panelOpen ? "xl:col-span-7" : "xl:col-span-12"} flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden transition-[grid-column] duration-200`}
        >
          <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container-lowest">
            <div className="flex items-center gap-gutter-sm">
              <h2 className="font-title text-title-md text-on-surface">Grouped Incidents</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {incidents.length} open
              </span>
            </div>
            <span className="font-label text-label-md text-on-surface-variant hidden sm:inline">
              Select a row to inspect timeline
            </span>
          </div>

          <motion.ul
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="divide-y divide-outline-variant max-h-[560px] overflow-y-auto"
            role="listbox"
            aria-label="Incident rows"
          >
            {incidents.map((inc) => {
              const active = inc.id === selectedId;
              return (
                <motion.li key={inc.id} variants={staggerItem} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(inc.id);
                      setPanelOpen(true);
                    }}
                    className={`w-full flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md text-left border-l-2 transition-colors duration-100 ease-out hover:bg-surface-container ${
                      active ? "bg-surface-container border-ember-orange" : "border-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md min-w-0 flex-1">
                      <SeverityDot severity={inc.severity} />
                      <span className="font-body text-body-md text-on-surface truncate">
                        {inc.summary}
                      </span>
                    </div>
                    <div className="flex items-center gap-gutter-lg shrink-0">
                      <span className="font-mono text-mono-sm text-on-surface-variant hidden md:inline">
                        {inc.host}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums w-14 text-right">
                        {inc.time}
                      </span>
                    </div>
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        <AnimatePresence mode="wait">
          {panelOpen && (
            <motion.aside
              key={selected.id}
              variants={detailPanelVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              aria-label="Incident detail"
              className="xl:col-span-5 flex flex-col gap-gutter-lg p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
            >
              <div className="flex items-start justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
                <div className="flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-sm flex-wrap">
                    <span className="font-mono text-mono-md text-ember-orange">{selected.id}</span>
                    <SeverityPill severity={selected.severity} />
                    <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                      {selected.time}
                    </span>
                  </div>
                  <h2 className="font-title text-title-lg text-on-surface text-pretty">
                    {selected.summary}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close detail panel"
                  onClick={() => setPanelOpen(false)}
                  className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container border border-outline-variant text-on-surface-variant transition-colors duration-100 ease-out hover:bg-surface-container-high hover:text-on-surface shrink-0"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-sm p-gutter-md rounded bg-surface-container-lowest border border-outline-variant">
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm text-on-surface-variant">Host / User</dt>
                  <dd className="font-mono text-mono-sm text-on-surface">{selected.host}</dd>
                </div>
                <div className="flex flex-col gap-0.5">
                  <dt className="font-label text-label-sm text-on-surface-variant">Source IP / ASN</dt>
                  <dd className="font-mono text-mono-sm text-on-surface tabular-nums">{selected.ip}</dd>
                </div>
                <div className="flex flex-col gap-0.5 col-span-2">
                  <dt className="font-label text-label-sm text-on-surface-variant">Artifact Hash</dt>
                  <dd className="font-mono text-mono-sm text-on-surface-variant truncate">{selected.hash}</dd>
                </div>
              </dl>

              <section aria-label="Attack timeline" className="flex flex-col gap-gutter-sm">
                <div className="flex items-center justify-between">
                  <h3 className="font-title text-title-md text-on-surface">Attack Timeline</h3>
                  <span className="font-mono text-mono-sm text-on-surface-variant">MITRE ATT&CK</span>
                </div>
                <AttackTimeline events={selected.timeline} dense />
              </section>

              <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-md border-t border-outline-variant">
                <Link
                  href={`/incidents/${selected.id}`}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember-orange"
                >
                  {selected.action}
                </Link>
                <Link
                  href={`/incidents/${selected.id}`}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg transition-colors duration-100 ease-out hover:bg-surface-container-high"
                >
                  Investigate
                </Link>
              </footer>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
