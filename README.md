<p align="center">
  <img src="public/logo-mark.png" alt="ThreatScope" width="88">
</p>

<h1 align="center">ThreatScope</h1>
<p align="center">security monitoring for teams too small for a SOC</p>

<p align="left">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-black?logo=next.js">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white">
  <img alt="Framer Motion" src="https://img.shields.io/badge/Framer%20Motion-animated-E8762C">
  <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind%20CSS-v4-38BDF8?logo=tailwindcss&logoColor=white">
  <img alt="Status" src="https://img.shields.io/badge/status-UI%20prototype-lightgrey">
  <img alt="License" src="https://img.shields.io/badge/license-MIT-blue">
</p>

Grouped incidents with an attack timeline.  ·  Rules that tell you when they've gone quiet.  ·  Response actions gated by how hard they are to undo.

### Contents

- [ThreatScope in 30 seconds](#-threatscope-in-30-seconds)
- [The problem](#-the-problem)
- [What ThreatScope does](#-what-threatscope-does)
- [See it](#-see-it)
- [Watch it](#-watch-it)
- [How it works](#-how-it-works)
- [Design system](#-design-system)
- [Quick start](#-quick-start)
- [Troubleshooting](#-troubleshooting)
- [Project structure](#-project-structure)
- [Honest status, by screen](#-honest-status-by-screen)
- [Roadmap](#-roadmap)
- [Brand](#-brand)
- [License](#-license)

## ✦ ThreatScope in 30 seconds

A 1–5 person engineering team runs its own infrastructure and gets the
same raw auth logs, CloudTrail events, and endpoint telemetry a big
company's SOC gets — with none of the staff to watch it.

ThreatScope groups that telemetry into incidents with a readable attack
timeline, watches its own detection rules for silent failure, and gates
every automated response by how reversible it is:

| | |
|---|---|
| 🧩 **Incidents, not raw alerts** | Correlated events become one incident with a plain-English summary and a MITRE ATT&CK timeline, not a wall of logs. |
| 🩺 **Rules that report on themselves** | Every Sigma rule is watched for *field drift* (the schema moved) and *silent death* (it stopped firing) — the two failure modes a dashboard full of green checkmarks won't show you. |
| 🔒 **Response gated by blast radius** | Actions are tiered **Auto** / **Approval** / **Human-only** by how reversible they are, not by severity — an IAM key you can revoke is not the same risk as a database you can't un-rotate. |
| 🕵️ **Breach-check, in context** | Investigating an identity surfaces whether its credentials show up in a known breach, right where you're already looking. |
| 🧾 **Everything is audited** | Every fired, approved, or denied action lands in a chronological log — who, what, when. |

ThreatScope helps a small team see what's happening. It does not replace
having an incident-response plan, and it is not a substitute for a real
detection engineer reviewing the rules it ships with.

## ✦ The problem

| What a real SOC has | What a 5-person team has |
|---|---|
| A detection engineer who notices a rule stopped matching | Nobody looking until the next incident it should have caught |
| A SIEM that separates "nothing happened" from "the pipe broke" | Dashboards that look identical either way |
| A change-management process before anything auto-remediates | Either no automation, or automation nobody fully trusts |
| Tooling priced and licensed for a security team's budget | Enterprise SIEM pricing built for hundreds of analysts |

Wazuh, Security Onion, and Graylog solve ingestion and correlation well,
and are free or cheap. What they don't do is tell you when a rule has
gone quiet, or make automated response something you can trust enough to
turn on. That's the gap this prototype's design targets — see the
[architecture notes](#-honest-status-by-screen) for how much of it is
actually built here versus scoped for later.

## ✦ What ThreatScope does

| Capability | Screen | Details |
|---|---|---|
| Grouped incident dashboard | `/dashboard` | Stat tiles (open incidents, rule coverage, dead rules, pending approvals) plus a live list with a split detail panel. |
| Full incident investigation | `/incidents/[id]` | Attack timeline, raw correlated log events, affected-identity card, breach-check, and the Response Gateway actions scoped to that one incident. |
| Rule health | `/rule-health` | ATT&CK coverage trend over time, and a table of every active Sigma rule flagged **Healthy** / **Field Drift Detected** / **Silently Dead**, with an inline expected-vs-actual field comparison. |
| Response Gateway | `/response-gateway` | Three lanes — Auto-Execute, Approval Required, Human-Only — plus a chronological audit log that updates as you approve or deny. |
| Integrations & setup | `/integrations` | Connected log sources with live status, and the Breach-Check API key. |
| Reports & export | `/reports` | Date-range filter, a per-week incident sparkline, and closed-incident history. |
| First-run setup wizard | `/setup/response-tiers` | Drag response actions between the three tiers (or use the dropdown) before the system goes live. |

## ✦ See it

**Incident Dashboard** — grouped incidents, stat tiles, and a split detail panel with the attack timeline.

![Incident Dashboard](docs/screenshots/dashboard.png)

**Incident Detail** — the full investigation workspace: timeline, raw logs, affected identity, breach-check, and per-incident Response Gateway actions.

![Incident Detail](docs/screenshots/incident-detail.png)

**Rule Health** — ATT&CK coverage trend plus field-drift inspection for every active Sigma rule.

![Rule Health](docs/screenshots/rule-health.png)

**Response Gateway** — three reversibility lanes and a live, chronological audit log.

![Response Gateway](docs/screenshots/response-gateway.png)

<details>
<summary>More screens — Integrations, Reports, Setup wizard</summary>

**Integrations & Setup**

![Integrations](docs/screenshots/integrations.png)

**Reports & Export**

![Reports](docs/screenshots/reports.png)

**First-run setup wizard**

![Setup wizard](docs/screenshots/setup-wizard.png)

</details>

## ✦ Watch it

![ThreatScope walkthrough](docs/demo.gif)

That's a 16-second clip. The full ~24-second recording — selecting
incidents, expanding a drift row, approving a Response Gateway action,
dragging a card between tiers in the setup wizard — is at
[`docs/demo.mp4`](docs/demo.mp4).

## ✦ How it works

### Design principles

| Principle | In practice |
|---|---|
| Group first, alert second | A dashboard full of individually-triaged alerts is the failure mode this is built against. Incidents are the unit of work. |
| Silence is a signal | A rule with zero hits can mean "no attacks" or "the pipe broke." Rule Health exists to tell those apart. |
| Gate by reversibility, not severity | A critical incident can still only justify an auto-reversible action. The tier is about the action, not the incident. |
| Abstain over over-trust | Newly imported rules default to alert-only until they've proven themselves, rather than being trusted on day one. |
| Everything is auditable | Every tier-gated decision — fired, approved, denied — is timestamped and attributed. |

### Incident lifecycle

```
raw log events  →  Sigma correlation  →  grouped incident
                                              │
                          attack timeline ← MITRE ATT&CK mapping
                                              │
                                   Response Gateway action(s)
                                   ┌──────────┼──────────┐
                              Auto-Execute  Approval   Human-Only
                               (reversible,  Required   (never
                                low blast   (on-call    automatic)
                                 radius)     approves)
                                              │
                                        chronological
                                          audit log
```

### Rule Health, specifically

A Sigma rule is only as good as the fields it expects. Two failure modes
look identical on a dashboard that only shows "rule exists" — ThreatScope
separates them:

| Status | Means | Shown as |
|---|---|---|
| **Healthy** | Rule has matched recently, on schedule for its expected firing rate | Neutral badge |
| **Field Drift Detected** | The upstream log source renamed or restructured a field the rule depends on | Ember badge + an expected-vs-actual field diff, inline |
| **Silently Dead** | No match in longer than its expected baseline — the rule, or its source, has gone quiet | Red badge + how long it's been silent |

## ✦ Design system

Implemented exactly as specified in the project's own
`threatscope_design_system.md` export, as CSS theme tokens in
[`src/app/globals.css`](src/app/globals.css):

| | |
|---|---|
| **Color** | Deep charcoal (`#1C1C1E`) surfaces, off-white text, a single ember-orange (`#E8762C`) accent. No blue anywhere, by design — not a missed accessibility pass, an explicit brand constraint. |
| **Typography** | A deliberate three-role pairing: **Alata** (geometric, architectural) for page titles and stat numerals, **Instrument Sans** for dense UI labels and body copy, **Source Code Pro** for every hash, hostname, rule ID, and MITRE technique code. Self-hosted via `@fontsource` so builds don't depend on a live Google Fonts fetch. |
| **Motion** | Fast and mechanical, per the design system's own spec: 100ms state changes, a 180ms-enter / 120ms-exit easing pair for anything sliding or expanding. Built with Framer Motion — a shared `layoutId` animates the active nav pill between routes, list rows and stat tiles stagger in, and `prefers-reduced-motion` collapses all of it to near-instant. |
| **Logo** | The real Gemini-generated mark (crosshair/scope + wordmark) — cropped into a standalone icon for the nav rail and wizard header, and into every favicon/app-icon size. No placeholder logo anywhere. |

## ✦ Quick start

Requires Node.js 18.17+.

```bash
npm install
npm run dev
```

Open http://localhost:3000 — it redirects straight to `/dashboard`.

```bash
npm run build   # production build
npm run lint    # eslint
```

## ✦ Troubleshooting

| Problem | Fix |
|---|---|
| `npm install` fails on fonts or native deps | Delete `node_modules` and `package-lock.json`, then `npm install` again. Node 18.17+ is required — check with `node -v`. |
| Fonts look wrong / fall back to system font | Fonts are self-hosted via `@fontsource/*` (Alata, Instrument Sans, Source Code Pro) rather than fetched from Google at build time. Confirm `@fontsource/alata`, `@fontsource/instrument-sans`, and `@fontsource/source-code-pro` installed correctly under `node_modules`. |
| `next build` fails on `usePathname()` / prerender error | Make sure `cacheComponents` and `partialPrefetching` are **not** enabled in `next.config.ts` — Next 16's Cache Components feature conflicts with `usePathname()` outside `<Suspense>`, which the sidebar relies on. |
| Port 3000 already in use | `npm run dev -- -p 3001` (or kill whatever's holding 3000). |
| Blank/500 page after pulling latest changes | Stop the dev server, delete the `.next` cache folder, and run `npm run dev` again — stale build cache is the usual cause after a dependency or config change. |
| TypeScript errors after editing `src/lib/data.ts` | Check `src/lib/types.ts` first — most fixtures are strongly typed against shared interfaces (`Incident`, `ResponseAction`, `SigmaRule`, …), so a shape mismatch there will surface as a type error at the usage site, not the data file. |

## ✦ Project structure

```
threatscope/
├── src/
│   ├── app/                  Next.js App Router routes, one folder per screen
│   │   ├── dashboard/
│   │   ├── incidents/[id]/
│   │   ├── rule-health/
│   │   ├── response-gateway/
│   │   ├── integrations/
│   │   ├── reports/
│   │   └── setup/response-tiers/
│   ├── components/            Sidebar · TopHeader · AttackTimeline · Badge · StatTile · Sparkline · AppShell
│   └── lib/
│       ├── data.ts            All sample content — incidents, Sigma rules, audit log, …
│       ├── types.ts           Shared TypeScript types
│       └── motion.ts          Shared Framer Motion variants and timings
├── public/
│   ├── logo-mark.png          Cropped standalone mark (nav rail, wizard header)
│   ├── logo-lockup.png        Full mark + wordmark lockup
│   └── logo-16/32/48/180/512.png   Favicon / app-icon sizes
└── docs/
    ├── screenshots/
    ├── demo.gif
    └── demo.mp4
```

## ✦ Honest status, by screen

This is a **front-end prototype**: real React/TypeScript, real
interactivity, real motion, realistic content — not connected to a real
log pipeline, Sigma engine, or breach-check account. Here's the line,
screen by screen:

| Area | Status |
|---|---|
| UI, layout, typography, motion | Real — fully implemented |
| Client-side interactivity (approve/deny, drift expand, breach reveal, drag-and-drop tiers, status changes) | Real — local component state, no backend |
| Incidents, Sigma rules, audit log, closed incidents | Simulated — realistic fixtures in `src/lib/data.ts`, not live telemetry |
| Log ingestion, Sigma/RSigma evaluation, MITRE ATT&CK scoring | Not implemented — this repo is a UI layer only |
| Breach-Check API (HaveIBeenPwned) | Not implemented — "Was Data Breached?" reveals a canned result |
| Response Gateway enforcement | Not implemented — approving an action here calls nothing; the real version would gate execution at the credential/IAM boundary |

The engine-level work — RSigma integration, field-drift diffing against
live schemas, the Response Gateway's actual enforcement boundary, the
real HaveIBeenPwned integration, and how all of this survives a rule
update six months from now — is scoped in the companion architecture
document, not in this repository.

## ✦ Roadmap

- [ ] Wire `/rule-health` to a real RSigma deployment's `DetectionTrace` output
- [ ] Real Response Gateway enforcement at the IAM/credential boundary, not just UI state
- [ ] Real HaveIBeenPwned integration (Pwned Passwords k-anonymity API first — no key required)
- [ ] Persist Response Gateway tier assignments and audit log server-side
- [ ] Auth and multi-user roles (on-call approver vs. read-only)

## ✦ Brand

The mark: a crosshair that's also a scope lens, with a single needle —
precision instrumentation, not a weapon. Ember-orange on charcoal,
everywhere; no blue.

Type: **Alata** for display, **Instrument Sans** for UI and body copy,
**Source Code Pro** for anything that's an identifier. All three are
self-hosted via `@fontsource`.

Files: `public/logo-mark.png`, `public/logo-lockup.png`, and the
generated favicon/app-icon set.

## ✦ License

[MIT](LICENSE).
