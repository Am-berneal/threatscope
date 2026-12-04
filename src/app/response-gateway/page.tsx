"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Undo2, Lock, CheckCircle2 } from "lucide-react";
import { TopHeader } from "@/components/TopHeader";
import { responseActions as initialActions, auditLog as initialAudit } from "@/lib/data";
import { staggerContainer, staggerItem } from "@/lib/motion";

type Decision = "approve" | "deny";

export default function ResponseGatewayPage() {
  const [approval, setApproval] = useState(
    initialActions.approval.map((a) => ({ ...a, decision: null as Decision | null }))
  );
  const [audit, setAudit] = useState(initialAudit);

  function decide(id: string, decision: Decision) {
    const action = approval.find((a) => a.id === id);
    if (!action || action.decision) return;

    setApproval((prev) => prev.map((a) => (a.id === id ? { ...a, decision } : a)));

    const now = new Date();
    const ts = now.toISOString().slice(11, 19) + " UTC";
    setAudit((prev) => [
      {
        time: ts,
        label: action.title,
        outcome: decision === "approve" ? "approved by M. Chen" : "blocked",
      },
      ...prev,
    ]);
  }

  const awaiting = approval.filter((a) => !a.decision).length;

  return (
    <>
      <TopHeader title="Response Gateway" />

      <section
        aria-label="Reversibility lanes"
        className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-md items-stretch"
      >
        {/* Lane 1: Auto-Execute */}
        <div className="h-full flex flex-col gap-gutter-sm p-gutter-md rounded bg-surface-container-lowest border border-outline-variant">
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-title text-title-md text-on-surface">Auto-Execute (low blast radius)</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {initialActions.auto.length}
            </span>
          </header>
          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="flex flex-col gap-gutter-sm">
            {initialActions.auto.map((a) => (
              <motion.article
                key={a.id}
                variants={staggerItem}
                className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-low border border-outline-variant"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">{a.title}</h3>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                    {a.firedAt}
                  </span>
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {a.incidentId} · {a.host}
                </span>
                <div className="flex items-center gap-1.5 pt-gutter-xs border-t border-outline-variant">
                  <Undo2 size={14} className="text-on-surface-variant" aria-hidden="true" />
                  <span className="font-body text-body-sm text-on-surface-variant">{a.undoNote}</span>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>

        {/* Lane 2: Approval Required */}
        <div className="h-full flex flex-col gap-gutter-sm p-gutter-md rounded bg-surface-container-lowest border border-outline-variant">
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2
              className={`font-title text-title-md ${
                awaiting > 0 ? "text-ember-orange" : "text-on-surface"
              }`}
            >
              Approval Required (medium)
            </h2>
            <span
              className={`font-mono text-mono-sm tabular-nums ${
                awaiting > 0 ? "text-ember-orange" : "text-on-surface-variant"
              }`}
            >
              {awaiting} awaiting
            </span>
          </header>
          <AnimatePresence>
            {awaiting === 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-low border border-outline-variant">
                  <CheckCircle2 size={16} className="text-on-surface-variant shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    All caught up — nothing waiting on an on-call decision.
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <motion.div
            layout
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="flex flex-col gap-gutter-sm"
          >
            <AnimatePresence>
              {approval.map((a) => (
                <motion.article
                  key={a.id}
                  layout
                  variants={staggerItem}
                  exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
                  className={`flex flex-col gap-gutter-sm p-gutter-md rounded bg-surface-container-low border ${
                    a.decision ? "border-outline-variant" : "border-ember-orange"
                  }`}
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <h3 className="font-title text-title-md text-on-surface">{a.title}</h3>
                    <span
                      className={`font-mono text-mono-sm shrink-0 ${
                        a.decision ? "text-on-surface-variant" : "text-ember-orange"
                      }`}
                    >
                      {a.decision ? (a.decision === "approve" ? "APPROVED" : "DENIED") : "AWAITING"}
                    </span>
                  </div>
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    {a.incidentId} · {a.host}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Undo2 size={14} className="text-on-surface-variant" aria-hidden="true" />
                    <span className="font-body text-body-sm text-on-surface-variant">{a.undoNote}</span>
                  </div>
                  {!a.decision && (
                    <footer className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                      <button
                        type="button"
                        onClick={() => decide(a.id, "approve")}
                        className="flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => decide(a.id, "deny")}
                        className="flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg transition-colors duration-100 ease-out hover:bg-surface-container-high"
                      >
                        Deny
                      </button>
                    </footer>
                  )}
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Lane 3: Human-Only */}
        <div className="h-full flex flex-col gap-gutter-sm p-gutter-md rounded bg-surface-container-lowest border border-outline-variant">
          <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
            <h2 className="font-title text-title-md text-on-surface">Human-Only (high)</h2>
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {initialActions.human.length} locked
            </span>
          </header>
          <motion.div variants={staggerContainer} initial="initial" animate="animate" className="flex flex-col gap-gutter-sm">
            {initialActions.human.map((a) => (
              <motion.article
                key={a.id}
                variants={staggerItem}
                className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-low border border-outline-variant"
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <h3 className="font-title text-title-md text-on-surface">{a.title}</h3>
                  <Lock size={16} className="text-on-surface-variant shrink-0" aria-label="Manual execution locked" />
                </div>
                <span className="font-mono text-mono-sm text-on-surface-variant">
                  {a.incidentId} · {a.host}
                </span>
                <div className="pt-gutter-xs border-t border-outline-variant">
                  <span className="font-body text-body-sm text-on-surface-variant">{a.undoNote}</span>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      <section
        aria-label="Chronological audit log"
        className="flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-sm border-b border-outline-variant bg-surface-container-lowest">
          <h2 className="font-title text-title-md text-on-surface">Audit Log</h2>
          <span className="font-mono text-mono-sm text-on-surface-variant">Chronological · UTC</span>
        </div>

        <ul className="divide-y divide-outline-variant">
          <AnimatePresence initial={false}>
            {audit.map((entry, i) => (
              <motion.li
                key={`${entry.time}-${entry.label}-${i}`}
                layout
                initial={{ opacity: 0, backgroundColor: "rgba(232,118,44,0.12)" }}
                animate={{ opacity: 1, backgroundColor: "rgba(232,118,44,0)" }}
                transition={{ duration: 0.5 }}
                className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm"
              >
                <div className="flex items-center gap-gutter-lg min-w-0">
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
                    {entry.time}
                  </span>
                  <span className="font-body text-body-md text-on-surface truncate">{entry.label}</span>
                </div>
                <span
                  className={`font-mono text-mono-sm shrink-0 ${
                    entry.outcome === "blocked" ? "text-on-surface-variant" : "text-on-surface"
                  }`}
                >
                  {entry.outcome}
                </span>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>
    </>
  );
}
