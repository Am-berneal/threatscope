"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TopHeader } from "@/components/TopHeader";
import { StatusPill } from "@/components/Badge";
import { logSources } from "@/lib/data";
import { staggerContainer, staggerItem } from "@/lib/motion";
import type { LogSource } from "@/lib/types";

const statusTone: Record<LogSource["status"], "neutral" | "ember" | "error"> = {
  Connected: "neutral",
  "Drift Detected": "ember",
  Silent: "error",
};

const sections = [
  { id: "log-sources", label: "Log Sources" },
  { id: "sigma-rule-packs", label: "Sigma Rule Packs" },
  { id: "response-gateway-tiers", label: "Response Gateway Tiers" },
  { id: "breach-check-api", label: "Breach-Check API" },
  { id: "team-access", label: "Team & Access" },
];

export default function IntegrationsPage() {
  const [active, setActive] = useState("log-sources");
  const [testing, setTesting] = useState<Record<string, boolean>>({});
  const [apiKey, setApiKey] = useState("ts_bc_live_8f4c29a1d7e03b66c192");
  const [verifyStatus, setVerifyStatus] = useState<string | null>(null);

  function testConnection(name: string) {
    setTesting((t) => ({ ...t, [name]: true }));
    setTimeout(() => setTesting((t) => ({ ...t, [name]: false })), 2200);
  }

  function verifyKey(e: React.FormEvent) {
    e.preventDefault();
    if (apiKey.trim().length > 8) {
      setVerifyStatus("Key verified · quota 9,840 / 10,000 lookups remaining");
    } else {
      setVerifyStatus("Invalid key format · expected ts_bc_live_*");
    }
  }

  return (
    <>
      <TopHeader title="Integrations & Setup" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <nav
          aria-label="Settings sections"
          className="lg:col-span-3 rounded bg-surface-container-low border border-outline-variant p-gutter-sm"
        >
          <ul className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto">
            {sections.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  onClick={() => setActive(s.id)}
                  className={`block px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out ${
                    active === s.id
                      ? "bg-surface-container text-ember-orange"
                      : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                  }`}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-9 flex flex-col gap-gutter-lg min-w-0">
          <section
            id="log-sources"
            aria-label="Log Sources"
            className="flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
          >
            <header className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant bg-surface-container-lowest">
              <div className="flex flex-col gap-0.5">
                <h2 className="font-title text-title-lg text-on-surface">Log Sources</h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Connected telemetry streams across auth, firewall, and endpoint collectors.
                </p>
              </div>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {logSources.length} configured
              </span>
            </header>

            <motion.ul variants={staggerContainer} initial="initial" animate="animate" className="divide-y divide-outline-variant">
              {logSources.map((src) => (
                <motion.li
                  key={src.name}
                  variants={staggerItem}
                  className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-title text-title-md text-on-surface">{src.name}</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant">{src.detail}</span>
                  </div>
                  <div className="flex items-center gap-gutter-md shrink-0">
                    <StatusPill tone={statusTone[src.status]}>{src.status}</StatusPill>
                    <button
                      type="button"
                      onClick={() => testConnection(src.name)}
                      className="px-gutter-md py-gutter-xs rounded bg-surface-container border border-outline-variant text-on-surface font-label text-label-md hover:bg-surface-container-high transition-colors duration-100 ease-out"
                    >
                      {testing[src.name] ? "Tested OK (42ms)" : "Test connection"}
                    </button>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          </section>

          <section
            id="breach-check-api"
            aria-label="Breach-Check API"
            className="flex flex-col gap-gutter-md p-gutter-lg rounded bg-surface-container-low border border-outline-variant"
          >
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-lg text-on-surface">Breach-Check API</h2>
              <p className="font-body text-body-md text-on-surface-variant">
                Checks exposed-credential risk for accounts in incidents.
              </p>
            </div>

            <form onSubmit={verifyKey} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-gutter-md">
              <div className="flex-1 flex flex-col gap-gutter-xs">
                <label htmlFor="breach-api-key" className="font-label text-label-md text-on-surface-variant">
                  API key
                </label>
                <input
                  id="breach-api-key"
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  autoComplete="off"
                  className="w-full rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md px-gutter-md py-gutter-sm focus:border-ember-orange focus:ring-0"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-ember-orange text-on-ember-orange font-label text-label-lg transition-colors duration-100 ease-out hover:opacity-90 shrink-0"
              >
                Verify key
              </button>
            </form>

            {verifyStatus && (
              <p className="font-mono text-mono-sm text-on-surface-variant">{verifyStatus}</p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
