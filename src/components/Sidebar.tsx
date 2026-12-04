"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Radar,
  ShieldAlert,
  HeartPulse,
  History,
  SlidersHorizontal,
} from "lucide-react";
import { navItems, workspace } from "@/lib/data";

const icons = {
  radar: Radar,
  crisis_alert: ShieldAlert,
  monitor_heart: HeartPulse,
  history: History,
  tune: SlidersHorizontal,
} as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="w-full lg:w-56 shrink-0 bg-surface-container-lowest border-b lg:border-b-0 lg:border-r border-outline-variant flex flex-col justify-between"
    >
      <div className="flex flex-col gap-gutter-lg p-gutter-md">
        {/* Brand mark */}
        <Link
          href="/dashboard"
          className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded transition-colors duration-100 ease-out hover:bg-surface-container-low"
        >
          <div className="flex items-center gap-gutter-sm">
            <motion.div whileHover={{ rotate: 8 }} transition={{ duration: 0.15 }}>
              <Image
                src="/logo-mark.png"
                alt="ThreatScope"
                width={20}
                height={20}
                className="shrink-0"
                priority
              />
            </motion.div>
            <span className="font-headline text-headline-md text-on-surface tracking-tight">
              ThreatScope
            </span>
          </div>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {workspace.version}
          </span>
        </Link>

        {/* Primary navigation */}
        <nav aria-label="Main menu">
          <ul className="flex flex-row lg:flex-col gap-gutter-xs overflow-x-auto">
            {navItems.map((item) => {
              const Icon = icons[item.icon];
              const active =
                pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href} className="relative">
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex items-center justify-between gap-gutter-sm px-gutter-md py-gutter-sm rounded font-label text-label-lg whitespace-nowrap transition-colors duration-100 ease-out ${
                      active
                        ? "text-ember-orange"
                        : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-active-pill"
                        className="absolute inset-0 rounded bg-surface-container"
                        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                        style={{ zIndex: 0 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-gutter-sm">
                      <Icon size={16} strokeWidth={2} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {"badge" in item && item.badge && (
                      <span className="relative z-10 inline-flex items-center justify-center px-gutter-sm py-0.5 rounded bg-surface-container-high text-on-surface font-mono tabular-nums">
                        <span className="font-label text-label-sm">{item.badge}</span>
                      </span>
                    )}
                    {"dotAlert" in item && item.dotAlert && (
                      <span
                        className="relative z-10 inline-block w-2 h-2 rounded-full bg-ember-orange"
                        aria-label="Dead rules alert"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Team workspace footer */}
      <div className="hidden lg:flex flex-col gap-gutter-xs p-gutter-md border-t border-outline-variant">
        <div className="flex items-center justify-between">
          <span className="font-mono text-mono-sm text-on-surface">{workspace.name}</span>
          <span className="font-mono text-mono-sm text-on-surface-variant">
            {workspace.seats}
          </span>
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">
          {workspace.onCall}
        </span>
      </div>
    </motion.aside>
  );
}
