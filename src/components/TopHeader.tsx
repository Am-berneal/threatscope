"use client";

import { useEffect, useState } from "react";
import { workspace } from "@/lib/data";

export function TopHeader({ title }: { title: string }) {
  const [syncedAgo, setSyncedAgo] = useState(12);

  useEffect(() => {
    const id = setInterval(() => setSyncedAgo((s) => (s >= 59 ? 1 : s + 1)), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-sm border-b border-outline-variant">
      <div className="flex items-baseline gap-gutter-md">
        <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          Last synced {syncedAgo}s ago
        </span>
      </div>
      <div className="flex items-center gap-gutter-sm">
        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
          {workspace.activeHosts} active hosts
        </span>
      </div>
    </header>
  );
}
