"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { recommendedTierActions, tierCopy } from "@/lib/data";
import type { TierAction } from "@/lib/types";

const steps = [
  { n: "01", label: "Connect Sources", state: "done" },
  { n: "02", label: "Import Rules", state: "done" },
  { n: "03", label: "Set Response Tiers", state: "active" },
  { n: "04", label: "Review", state: "upcoming" },
] as const;

const tiers: TierAction["tier"][] = ["auto", "approval", "human"];

export default function SetupResponseTiersPage() {
  const [actions, setActions] = useState<TierAction[]>(recommendedTierActions);
  const [dragOverTier, setDragOverTier] = useState<TierAction["tier"] | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  function reassign(id: string, tier: TierAction["tier"]) {
    setActions((prev) => prev.map((a) => (a.id === id ? { ...a, tier } : a)));
  }

  function resetDefaults() {
    setActions(recommendedTierActions);
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <header className="border-b border-outline-variant bg-surface-container-lowest px-gutter-xl py-gutter-lg">
        <div className="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <Image src="/logo-mark.png" alt="ThreatScope" width={20} height={20} />
              <span className="font-headline text-headline-md text-on-surface tracking-tight">
                ThreatScope
              </span>
            </div>
            <span className="font-mono text-mono-sm text-on-surface-variant">
              First-run setup · Step 3 of 4
            </span>
          </div>

          <nav aria-label="Setup steps" className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {steps.map((s) => (
              <div key={s.n} className="flex flex-col gap-gutter-xs" aria-current={s.state === "active" ? "step" : undefined}>
                <div className="h-1 rounded-full overflow-hidden bg-surface-container-high">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: s.state === "upcoming" ? "0%" : "100%" }}
                    transition={{ duration: 0.4, ease: [0.2, 0, 0, 1] }}
                    className={`h-full ${s.state === "active" ? "bg-ember-orange" : "bg-outline"}`}
                  />
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      s.state === "active" ? "text-ember-orange" : "text-on-surface-variant"
                    }`}
                  >
                    {s.n}
                  </span>
                  <span
                    className={`font-label text-label-md ${
                      s.state === "active" ? "text-ember-orange" : "text-on-surface-variant"
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              </div>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto flex flex-col justify-between p-gutter-xl gap-gutter-lg">
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-headline text-headline-lg text-on-surface">Set Response Tiers</h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Assign each response action to a tier before launch. Drag cards between columns or use
                the tier selector on any action.
              </p>
            </div>
            <button
              type="button"
              onClick={resetDefaults}
              className="font-label text-label-lg text-on-surface-variant hover:text-on-surface underline underline-offset-4 transition-colors duration-100 ease-out shrink-0"
            >
              Use recommended defaults
            </button>
          </div>

          <section aria-label="Response tier columns" className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch">
            {tiers.map((tier) => {
              const items = actions.filter((a) => a.tier === tier);
              return (
                <div
                  key={tier}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverTier(tier);
                  }}
                  onDragLeave={() => setDragOverTier((t) => (t === tier ? null : t))}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (draggedId) reassign(draggedId, tier);
                    setDragOverTier(null);
                    setDraggedId(null);
                  }}
                  className={`h-full flex flex-col gap-gutter-md p-gutter-md rounded bg-surface-container-lowest border transition-colors duration-100 ease-out ${
                    dragOverTier === tier ? "border-ember-orange" : "border-outline-variant"
                  }`}
                >
                  <header className="flex flex-col gap-gutter-xs pb-gutter-sm border-b border-outline-variant">
                    <div className="flex items-center justify-between">
                      <h2 className="font-title text-title-lg text-on-surface">{tierCopy[tier].title}</h2>
                      <motion.span
                        key={items.length}
                        initial={{ scale: 1.3 }}
                        animate={{ scale: 1 }}
                        className="font-mono text-mono-sm text-on-surface-variant tabular-nums"
                      >
                        {items.length}
                      </motion.span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {tierCopy[tier].description}
                    </p>
                  </header>

                  <div className="flex-1 flex flex-col gap-gutter-sm min-h-[120px]">
                    <AnimatePresence>
                      {items.map((item) => (
                        <motion.article
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                          draggable
                          onDragStart={() => setDraggedId(item.id)}
                          className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-low border border-outline-variant cursor-grab active:cursor-grabbing hover:bg-surface-container transition-colors duration-100 ease-out"
                        >
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                            <select
                              aria-label={`Tier for ${item.title}`}
                              value={item.tier}
                              onChange={(e) => reassign(item.id, e.target.value as TierAction["tier"])}
                              className="rounded bg-surface-container border border-outline-variant text-on-surface-variant font-mono text-mono-sm py-0.5 pl-gutter-sm pr-gutter-lg focus:border-outline focus:ring-0"
                            >
                              <option value="auto">Auto</option>
                              <option value="approval">Approval</option>
                              <option value="human">Human</option>
                            </select>
                          </div>
                          <p className="font-body text-body-sm text-on-surface-variant">{item.detail}</p>
                        </motion.article>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </section>
        </div>

        <footer className="flex items-center justify-between pt-gutter-lg border-t border-outline-variant">
          <button
            type="button"
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-high transition-colors duration-100 ease-out"
          >
            Back
          </button>
          <button
            type="button"
            className="inline-flex items-center justify-center px-gutter-xl py-gutter-sm rounded bg-ember-orange text-on-ember-orange font-label text-label-lg hover:opacity-90 transition-colors duration-100 ease-out"
          >
            Continue
          </button>
        </footer>
      </main>
    </div>
  );
}
