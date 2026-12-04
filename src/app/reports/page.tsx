"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { TopHeader } from "@/components/TopHeader";
import { closedIncidents, weeklyIncidentsSparkline } from "@/lib/data";
import { staggerContainer, staggerItem } from "@/lib/motion";

const severityTone: Record<string, string> = {
  Critical: "text-on-surface-variant",
  High: "text-on-surface-variant",
  Medium: "text-on-surface-variant",
  Low: "text-on-surface-variant",
};

function WeeklySparkline({ values }: { values: number[] }) {
  const w = 120;
  const h = 28;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = h - 4 - ((v - min) / (max - min || 1)) * (h - 8);
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-28 h-7 overflow-visible" role="img" aria-label="Incidents per week sparkline">
      <line x1="0" y1={h - 4} x2={w} y2={h - 4} stroke="#303032" strokeWidth="1" />
      <polyline fill="none" stroke="#ACAAAD" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" points={pts} />
    </svg>
  );
}

export default function ReportsPage() {
  const [from, setFrom] = useState("2026-10-01");
  const [to, setTo] = useState("2026-12-04");
  const [format, setFormat] = useState("CSV");
  const [feedback, setFeedback] = useState<string | null>(null);

  function exportReport() {
    setFeedback(
      `Prepared ${format} report for ${from} to ${to} (${closedIncidents.length * 4} closed incidents).`
    );
  }

  return (
    <>
      <TopHeader title="Reports & Export" />

      <section
        aria-label="Report controls"
        className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md rounded bg-surface-container-low border border-outline-variant"
      >
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm">
            <label htmlFor="date-from" className="font-label text-label-md text-on-surface-variant">
              Range
            </label>
            <input
              id="date-from"
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-sm px-gutter-sm py-gutter-xs focus:border-outline focus:ring-0"
            />
            <span className="font-mono text-mono-sm text-on-surface-variant">to</span>
            <input
              id="date-to"
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-sm px-gutter-sm py-gutter-xs focus:border-outline focus:ring-0"
            />
          </div>

          <div className="flex items-center gap-gutter-md pl-0 sm:pl-gutter-md sm:border-l border-outline-variant">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-on-surface-variant">Incidents / week</span>
              <span className="font-mono text-mono-sm text-on-surface tabular-nums">3.2 avg · 29 closed</span>
            </div>
            <WeeklySparkline values={weeklyIncidentsSparkline} />
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <select
            aria-label="Export format"
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="rounded bg-surface-container border border-outline-variant text-on-surface font-mono text-mono-sm py-gutter-xs pl-gutter-sm pr-gutter-lg focus:border-outline focus:ring-0"
          >
            <option value="CSV">CSV</option>
            <option value="PDF">PDF</option>
          </select>
          <button
            type="button"
            onClick={exportReport}
            className="inline-flex items-center justify-center px-gutter-lg py-gutter-xs rounded bg-ember-orange text-on-ember-orange font-label text-label-lg hover:opacity-90 transition-colors duration-100 ease-out"
          >
            Export
          </button>
        </div>
      </section>

      {feedback && <p className="font-mono text-mono-sm text-on-surface-variant">{feedback}</p>}

      <section
        aria-label="Closed incidents"
        className="flex-1 min-h-0 flex flex-col rounded bg-surface-container-low border border-outline-variant overflow-hidden"
      >
        <div className="flex items-center justify-between px-gutter-lg py-gutter-sm border-b border-outline-variant bg-surface-container-lowest">
          <h2 className="font-title text-title-md text-on-surface">Closed Incidents</h2>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {closedIncidents.length} of 29 shown
          </span>
        </div>

        <div className="overflow-x-auto overflow-y-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-lowest">
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Date
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Title
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Severity
                </th>
                <th scope="col" className="px-gutter-md py-gutter-sm font-label text-label-md text-on-surface-variant">
                  Resolution
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-sm font-label text-label-md text-on-surface-variant text-right">
                  Time-to-respond
                </th>
              </tr>
            </thead>
            <motion.tbody variants={staggerContainer} initial="initial" animate="animate" className="divide-y divide-outline-variant">
              {closedIncidents.map((row) => (
                <motion.tr key={row.date + row.title} variants={staggerItem} className="hover:bg-surface-container">
                  <td className="px-gutter-lg py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">{row.title}</td>
                  <td className={`px-gutter-md py-gutter-sm font-mono text-mono-sm whitespace-nowrap ${severityTone[row.severity]}`}>
                    {row.severity}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface-variant whitespace-nowrap">
                    {row.resolution}
                  </td>
                  <td className="px-gutter-lg py-gutter-sm font-mono text-mono-sm text-on-surface tabular-nums text-right whitespace-nowrap">
                    {row.timeToRespond}
                  </td>
                </motion.tr>
              ))}
            </motion.tbody>
          </table>
        </div>
      </section>
    </>
  );
}
