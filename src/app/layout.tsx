import type { Metadata } from "next";
import "@fontsource/alata/400.css";
import "@fontsource/instrument-sans/400.css";
import "@fontsource/instrument-sans/500.css";
import "@fontsource/instrument-sans/600.css";
import "@fontsource/instrument-sans/700.css";
import "@fontsource/source-code-pro/400.css";
import "@fontsource/source-code-pro/500.css";
import "@fontsource/source-code-pro/600.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const title = "ThreatScope — Security Operations";
const description =
  "ThreatScope is a security monitoring and incident response prototype for lean 1–5 person engineering and security teams: grouped incidents, MITRE ATT&CK timelines, continuous Sigma rule-health monitoring, and a reversibility-gated response gateway.";

export const metadata: Metadata = {
  title,
  description,
  icons: {
    icon: [
      { url: "/logo-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo-48.png", sizes: "48x48", type: "image/png" },
      { url: "/logo-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/logo-180.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title,
    description,
    images: [{ url: "/logo-lockup.png", width: 1130, height: 190 }],
  },
};

export const viewport = {
  themeColor: "#1c1c1e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-surface text-on-surface font-body antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
