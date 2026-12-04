import clsx from "clsx";
import type { Severity } from "@/lib/types";

const severityDot: Record<Severity, string> = {
  CRITICAL: "bg-error",
  HIGH: "bg-ember-orange",
  MEDIUM: "bg-warning",
  LOW: "bg-neutral-muted",
};

export function SeverityDot({ severity }: { severity: Severity }) {
  return (
    <span
      role="status"
      aria-label={`${severity} severity`}
      className={clsx("inline-block w-2.5 h-2.5 rounded-full shrink-0", severityDot[severity])}
    />
  );
}

const severityPill: Record<Severity, string> = {
  CRITICAL: "bg-error-container border-error text-on-error-container",
  HIGH: "bg-ember-container border-ember-orange text-on-ember-container",
  MEDIUM: "bg-surface-container-high border-outline-variant text-on-surface",
  LOW: "bg-surface-container-high border-outline-variant text-on-surface-variant",
};

export function SeverityPill({ severity }: { severity: Severity }) {
  return (
    <span
      className={clsx(
        "inline-block px-gutter-sm py-0.5 rounded-sm border font-mono text-mono-sm",
        severityPill[severity]
      )}
    >
      {severity}
    </span>
  );
}

export function StatusPill({
  tone,
  children,
}: {
  tone: "neutral" | "ember" | "error";
  children: React.ReactNode;
}) {
  const toneClass = {
    neutral: "bg-surface-container border-outline-variant text-on-surface-variant",
    ember: "bg-ember-container border-ember-orange text-on-ember-container",
    error: "bg-error-container border-error text-on-error-container",
  }[tone];

  return (
    <span
      className={clsx(
        "inline-block px-gutter-sm py-0.5 rounded-sm border font-label text-label-sm whitespace-nowrap",
        toneClass
      )}
    >
      {children}
    </span>
  );
}

export function TierTag({ tier }: { tier: "auto" | "approval" | "human" }) {
  const label = { auto: "Auto", approval: "Approval", human: "Human-only" }[tier];
  const toneClass =
    tier === "auto"
      ? "bg-surface-container border-outline-variant text-on-surface-variant"
      : "bg-ember-container border-ember-orange text-on-ember-container";
  return (
    <span
      className={clsx(
        "inline-block px-gutter-sm py-0.5 rounded-sm border font-label text-label-sm shrink-0",
        toneClass
      )}
    >
      {label}
    </span>
  );
}
