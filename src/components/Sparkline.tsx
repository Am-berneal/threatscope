"use client";

import { motion } from "framer-motion";

export function CoverageSparkline({
  points,
}: {
  points: { label: string; value: number }[];
}) {
  const w = 360;
  const h = 48;
  const min = Math.min(...points.map((p) => p.value)) - 3;
  const max = Math.max(...points.map((p) => p.value)) + 2;
  const coords = points.map((p, i) => {
    const x = (i / (points.length - 1)) * w;
    const y = h - 8 - ((p.value - min) / (max - min)) * (h - 16);
    return `${x},${y}`;
  });
  const pathD = `M${coords.join(" L")}`;
  const last = coords[coords.length - 1].split(",").map(Number);
  const first = coords[0].split(",").map(Number);

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="w-full h-12 overflow-visible"
      role="img"
      aria-label={`ATT&CK coverage trend sparkline rising from ${points[0].value}% six months ago to ${points[points.length - 1].value}% now`}
    >
      <line x1="0" y1={h - 8} x2={w} y2={h - 8} stroke="#303032" strokeWidth="1" />
      <line x1="0" y1={h - 28} x2={w} y2={h - 28} stroke="#303032" strokeWidth="1" strokeDasharray="3 3" />
      <motion.path
        d={pathD}
        fill="none"
        stroke="#E8762C"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, ease: [0.2, 0, 0, 1] }}
      />
      <circle cx={first[0]} cy={first[1]} r="2.5" fill="#787679" />
      <motion.circle
        cx={last[0]}
        cy={last[1]}
        r="3"
        fill="#E8762C"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, duration: 0.2 }}
      />
    </svg>
  );
}
