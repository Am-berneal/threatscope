import type { Transition, Variants } from "framer-motion";

/**
 * Timing lifted directly from threatscope_design_system.md — "Motion &
 * Micro-interaction". Fast, mechanical, zero bounce. Nothing pulses or
 * loops decoratively; everything here resolves quickly and settles.
 */
export const stateChange: Transition = {
  duration: 0.1,
  ease: "easeOut",
};

export const panelEnter: Transition = {
  duration: 0.18,
  ease: [0.2, 0, 0, 1],
};

export const panelExit: Transition = {
  duration: 0.12,
  ease: [0.3, 0, 1, 1],
};

/** Page-level fade/slide used for route transitions. */
export const pageVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.2, 0, 0, 1] } },
  exit: { opacity: 0, y: -4, transition: panelExit },
};

/** Stat tiles / list rows stagger container. */
export const staggerContainer: Variants = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.045, delayChildren: 0.02 },
  },
};

export const staggerItem: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.2, 0, 0, 1] } },
};

/** Right-side detail panel slide-in, per spec: 180ms enter / 120ms exit. */
export const detailPanelVariants: Variants = {
  initial: { opacity: 0, x: 16 },
  animate: { opacity: 1, x: 0, transition: panelEnter },
  exit: { opacity: 0, x: 12, transition: panelExit },
};

/** Expand/collapse for drift rows, raw log tables, breach reveal, etc. */
export const collapseVariants: Variants = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1, transition: panelEnter },
  exit: { height: 0, opacity: 0, transition: panelExit },
};
