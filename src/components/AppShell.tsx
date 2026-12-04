"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar } from "@/components/Sidebar";
import { pageVariants } from "@/lib/motion";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isWizard = pathname.startsWith("/setup");

  if (isWizard) {
    // The first-run setup wizard is a full-bleed flow with its own header
    // and progress bar — no left nav rail, matching the Stitch export.
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key={pathname}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col p-page-margin gap-gutter-lg">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="flex-1 min-h-0 flex flex-col gap-gutter-lg"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
