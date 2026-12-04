"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ChevronUp, ChevronDown, Undo2, Lock } from "lucide-react";
import { SeverityPill } from "@/components/Badge";
import { AttackTimeline } from "@/components/AttackTimeline";
import { incidents } from "@/lib/data";
import { collapseVariants, panelEnter } from "@/lib/motion";
import { notFound } from "next/navigation";

const statusOptions = ["Open", "Investigating", "Resolved", "False Positive"];

export default function IncidentDetailPage() {
  const params = useParams<{ id: string }>();
  const incident = incidents.find((i) => i.id === params.id);
  const [status, setStatus] = useState("Open");
  const [logsOpen, setLogsOpen] = useState(true);
  const [breachOpen, setBreachOpen] = useState(false);
  const [decisions, setDecisions] = useState<Record<number, "approve" | "deny">>({});

  if (!incident) return notFound();

  function decide(index: number, decision: "approve" | "deny") {
    setDecisions((d) => ({ ...d, [index]: decision }));
  }

  return (
    <>
      <header className="flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant">
        <div className="flex items-center justify-between gap-gutter-md">
          <Link
            href="/incidents"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-on-surface-variant hover:text-on-surface transition-colors duration-100 ease-out"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Incidents
          </Link>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {incident.openedUtc}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm min-w-0">
            <span className="font-mono text-mono-md text-ember-orange shrink-0">{incident.id}</span>
            <SeverityPill severity={incident.severity} />
            <h1 className="font-headline text-headline-md text-on-surface text-balance">
              {incident.summary}
            </h1>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <label htmlFor="incident-status" className="font-label text-label-md text-on-surface-variant">
              Status
            </label>
            <select
              id="incident-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg py-gutter-xs pl-gutter-md pr-gutter-xl focus:border-ember-orange focus:ring-0"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
        <div className="xl:col-span-8 flex flex-col gap-gutter-lg min-w-0">
          <section
            aria-label="Attack timeline"
            className="flex flex-col gap-gutter-md p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-lg text-on-surface">Attack Timeline</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">
                MITRE ATT&CK · {incident.timeline[0].time} – {incident.timeline[incident.timeline.length - 1].time} UTC
              </span>
            </div>
            <AttackTimeline events={incident.timeline} />
          </section>

          <section
            aria-label="Raw correlated log events"
            className="flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
          >
            <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container-lowest">
              <div className="flex items-center gap-gutter-sm">
                <h2 className="font-title text-title-md text-on-surface">Raw Correlated Log Events</h2>
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {incident.rawEvents.length} events
                </span>
              </div>
              <button
                type="button"
                aria-expanded={logsOpen}
                onClick={() => setLogsOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-gutter-sm py-gutter-xs rounded bg-surface-container border border-outline-variant text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-100 ease-out"
              >
                {logsOpen ? "Collapse" : "Expand"}
                {logsOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
            </div>

            <AnimatePresence initial={false}>
              {logsOpen && (
                <motion.div
                  variants={collapseVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="overflow-x-auto overflow-hidden"
                >
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-outline-variant bg-surface-container-lowest">
                        <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                          Timestamp
                        </th>
                        <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                          Source
                        </th>
                        <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                          Raw event payload
                        </th>
                        <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                          Technique
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-outline-variant font-mono text-mono-sm">
                      {incident.rawEvents.map((ev, i) => (
                        <tr key={i} className="hover:bg-surface-container">
                          <td className="px-gutter-lg py-gutter-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                            {ev.timestamp}
                          </td>
                          <td className="px-gutter-md py-gutter-sm text-on-surface-variant whitespace-nowrap">
                            {ev.source}
                          </td>
                          <td className="px-gutter-md py-gutter-sm text-on-surface">{ev.payload}</td>
                          <td className="px-gutter-lg py-gutter-sm text-right text-on-surface-variant whitespace-nowrap">
                            {ev.technique}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        <div className="xl:col-span-4 flex flex-col gap-gutter-lg">
          <section
            aria-label="Affected Identity"
            className="flex flex-col gap-gutter-md p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
          >
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
              <h2 className="font-title text-title-lg text-on-surface">Affected Identity</h2>
            </header>

            <dl className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="font-label text-label-md text-on-surface-variant">Account</dt>
                <dd className="font-mono text-mono-sm text-on-surface text-right">{incident.identity.account}</dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="font-label text-label-md text-on-surface-variant">Source system</dt>
                <dd className="font-mono text-mono-sm text-on-surface text-right">{incident.identity.sourceSystem}</dd>
              </div>
              <div className="flex items-center justify-between gap-gutter-sm">
                <dt className="font-label text-label-md text-on-surface-variant">Last login</dt>
                <dd className="font-mono text-mono-sm text-on-surface tabular-nums text-right">
                  {incident.identity.lastLogin}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              aria-expanded={breachOpen}
              onClick={() => setBreachOpen((o) => !o)}
              className="w-full inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90"
            >
              Was Data Breached?
            </button>

            <AnimatePresence initial={false}>
              {breachOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1, transition: panelEnter }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div
                    className={`flex flex-col gap-gutter-xs p-gutter-md rounded border ${
                      incident.breach.found
                        ? "bg-ember-container border-ember-orange"
                        : "bg-surface-container-lowest border-outline-variant"
                    }`}
                  >
                    <p
                      className={`font-title text-title-md ${
                        incident.breach.found ? "text-on-ember-container" : "text-on-surface"
                      }`}
                    >
                      {incident.breach.headline}
                    </p>
                    <p
                      className={`font-body text-body-sm ${
                        incident.breach.found ? "text-on-ember-container" : "text-on-surface-variant"
                      }`}
                    >
                      {incident.breach.detail}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <section
            aria-label="Response Gateway actions"
            className="flex flex-col gap-gutter-md p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
          >
            <header className="flex items-center justify-between pb-gutter-sm border-b border-outline-variant">
              <h2 className="font-title text-title-lg text-on-surface">Response Gateway</h2>
              <span className="font-mono text-mono-sm text-on-surface-variant">{incident.id}</span>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {incident.responseActions.map((action, i) => {
                const decision = decisions[i];
                if (action.tier === "auto") {
                  return (
                    <div
                      key={i}
                      className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-lowest border border-outline-variant"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md text-on-surface">{action.title}</span>
                        <span className="inline-block px-gutter-sm py-0.5 rounded-sm bg-surface-container border border-outline-variant font-label text-label-sm text-on-surface-variant shrink-0">
                          Auto
                        </span>
                      </div>
                      <span className="font-mono text-mono-sm text-on-surface-variant">{action.firedAt}</span>
                    </div>
                  );
                }
                if (action.tier === "human") {
                  return (
                    <div
                      key={i}
                      className="flex flex-col gap-gutter-xs p-gutter-md rounded bg-surface-container-lowest border border-outline-variant"
                    >
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <span className="font-title text-title-md text-on-surface">{action.title}</span>
                        <Lock size={16} className="text-on-surface-variant shrink-0" aria-label="Manual execution locked" />
                      </div>
                      <span className="font-body text-body-sm text-on-surface-variant">{action.undoNote}</span>
                    </div>
                  );
                }
                return (
                  <div
                    key={i}
                    className={`flex flex-col gap-gutter-sm p-gutter-md rounded bg-surface-container-lowest border ${
                      decision ? "border-outline-variant" : "border-ember-orange"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-title text-title-md text-on-surface">{action.title}</span>
                      <span
                        className={`font-mono text-mono-sm shrink-0 ${
                          decision ? "text-on-surface-variant" : "text-ember-orange"
                        }`}
                      >
                        {decision ? (decision === "approve" ? "APPROVED" : "DENIED") : "AWAITING"}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Undo2 size={14} className="text-on-surface-variant" aria-hidden="true" />
                      <span className="font-body text-body-sm text-on-surface-variant">{action.undoNote}</span>
                    </div>
                    {!decision && (
                      <div className="flex items-center gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                        <button
                          type="button"
                          onClick={() => decide(i, "approve")}
                          className="flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(i, "deny")}
                          className="flex-1 inline-flex items-center justify-center px-gutter-md py-gutter-xs rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-lg transition-colors duration-100 ease-out hover:bg-surface-container-high"
                        >
                          Deny
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
