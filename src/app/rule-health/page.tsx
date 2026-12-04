"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TopHeader } from "@/components/TopHeader";
import { StatusPill } from "@/components/Badge";
import { CoverageSparkline } from "@/components/Sparkline";
import { sigmaRules, coverageTrend } from "@/lib/data";
import { staggerContainer, staggerItem, collapseVariants } from "@/lib/motion";
import type { SigmaRule } from "@/lib/types";

const statusTone: Record<SigmaRule["status"], "neutral" | "ember" | "error"> = {
  Healthy: "neutral",
  "Field Drift Detected": "ember",
  "Silently Dead": "error",
};

export default function RuleHealthPage() {
  const [expanded, setExpanded] = useState<string | null>(
    sigmaRules.find((r) => r.status === "Field Drift Detected")?.id ?? null
  );

  return (
    <>
      <TopHeader title="Rule Health" />

      <section
        aria-label="ATT&CK coverage trend"
        className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
      >
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-on-surface-variant">
            Coverage now vs. 6 months ago
          </span>
          <div className="flex items-baseline gap-gutter-md">
            <span className="font-headline text-headline-lg text-on-surface tabular-nums">
              {coverageTrend.current}%
            </span>
            <span className="font-mono text-mono-sm text-ember-orange tabular-nums">
              +{(coverageTrend.current - coverageTrend.sixMonthsAgo).toFixed(1)}% vs{" "}
              {coverageTrend.sixMonthsAgo}% (Jun)
            </span>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {coverageTrend.footnote}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs md:w-96 shrink-0">
          <div className="flex items-center justify-between font-mono text-mono-sm text-on-surface-variant tabular-nums">
            <span>
              {coverageTrend.points[0].label}: {coverageTrend.points[0].value}%
            </span>
            <span>
              {coverageTrend.points[3].label}: {coverageTrend.points[3].value}%
            </span>
            <span className="text-on-surface">
              {coverageTrend.points[6].label}: {coverageTrend.points[6].value}%
            </span>
          </div>
          <CoverageSparkline points={coverageTrend.points} />
        </div>
      </section>

      <section
        aria-label="Active Sigma rules"
        className="flex-1 min-h-0 flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container-lowest">
          <div className="flex items-center gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Active Sigma Rules</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {sigmaRules.length} shown
            </span>
          </div>
          <span className="font-label text-label-md text-on-surface-variant hidden sm:inline">
            Click a Field Drift Detected row to inspect schema mismatch
          </span>
        </div>

        <div className="overflow-x-auto overflow-y-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-lowest sticky top-0">
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Rule name
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Log source
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Status
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Last confirmed firing
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  ATT&CK technique
                </th>
              </tr>
            </thead>
            <motion.tbody
              variants={staggerContainer}
              initial="initial"
              animate="animate"
              className="divide-y divide-outline-variant"
            >
              {sigmaRules.map((rule) => {
                const clickable = rule.status === "Field Drift Detected";
                const isOpen = expanded === rule.id;
                return (
                  <motion.tr
                    key={rule.id}
                    variants={staggerItem}
                    role={clickable ? "button" : undefined}
                    tabIndex={clickable ? 0 : undefined}
                    aria-expanded={clickable ? isOpen : undefined}
                    onClick={clickable ? () => setExpanded(isOpen ? null : rule.id) : undefined}
                    onKeyDown={
                      clickable
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setExpanded(isOpen ? null : rule.id);
                            }
                          }
                        : undefined
                    }
                    className={`transition-colors duration-100 ease-out hover:bg-surface-container ${
                      clickable ? "cursor-pointer" : ""
                    } ${isOpen ? "bg-surface-container" : ""}`}
                  >
                    <td colSpan={5} className="p-0">
                      <div className="grid grid-cols-[1fr] ">
                        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center">
                          <div className="px-gutter-lg py-gutter-md flex flex-col gap-0.5">
                            <span className="font-mono text-mono-md text-on-surface">{rule.name}</span>
                            <span className="font-body text-body-sm text-on-surface-variant">
                              {rule.description}
                            </span>
                          </div>
                          <div className="px-gutter-md py-gutter-md font-mono text-mono-sm text-on-surface-variant">
                            {rule.logSource}
                          </div>
                          <div className="px-gutter-md py-gutter-md">
                            <StatusPill tone={statusTone[rule.status]}>{rule.status}</StatusPill>
                          </div>
                          <div
                            className={`px-gutter-md py-gutter-md font-mono text-mono-sm tabular-nums text-right ${
                              rule.status === "Silently Dead"
                                ? "text-error"
                                : rule.status === "Field Drift Detected"
                                ? "text-ember-orange"
                                : "text-on-surface-variant"
                            }`}
                          >
                            {rule.lastFiring}
                          </div>
                          <div className="px-gutter-lg py-gutter-md text-right">
                            <span className="inline-block px-gutter-sm py-0.5 rounded-sm bg-surface-container border border-outline-variant font-mono text-mono-sm text-on-surface">
                              {rule.technique}
                            </span>
                          </div>
                        </div>

                        <AnimatePresence initial={false}>
                          {isOpen && rule.drift && (
                            <motion.div
                              variants={collapseVariants}
                              initial="initial"
                              animate="animate"
                              exit="exit"
                              className="overflow-hidden bg-surface-container-lowest"
                            >
                              <div className="px-gutter-lg py-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
                                <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                                  <span className="font-label text-label-md text-ember-orange">
                                    {rule.drift.summary}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={(e) => e.stopPropagation()}
                                    className="inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90"
                                  >
                                    Remap Fields
                                  </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                                  <div className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-low border border-outline-variant">
                                    <span className="font-label text-label-sm text-on-surface-variant">
                                      Expected field name (Sigma rule)
                                    </span>
                                    <div className="flex flex-col gap-1 font-mono text-mono-sm text-on-surface">
                                      {rule.drift.expected.map((f) => (
                                        <span key={f}>{f}</span>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-low border border-ember-orange">
                                    <span className="font-label text-label-sm text-ember-orange">
                                      Arriving in live events
                                    </span>
                                    <div className="flex flex-col gap-1 font-mono text-mono-sm text-on-ember-container">
                                      {rule.drift.actual.map((f) => (
                                        <span key={f}>{f}</span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </td>
                  </motion.tr>
                );
              })}
            </motion.tbody>
          </table>
        </div>
      </section>
    </>
  );
}
