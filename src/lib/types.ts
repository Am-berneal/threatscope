export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export interface TimelineEvent {
  time: string;
  title: string;
  mitre: string;
  mitreLabel?: string;
  dot: "neutral" | "warning" | "ember" | "error";
  highlight?: boolean;
  detail?: string;
}

export interface Incident {
  id: string;
  severity: Severity;
  time: string;
  summary: string;
  host: string;
  ip: string;
  hash: string;
  action: string;
  openedUtc: string;
  identity: {
    account: string;
    sourceSystem: string;
    lastLogin: string;
  };
  breach: {
    found: boolean;
    headline: string;
    detail: string;
  };
  responseActions: {
    title: string;
    tier: "auto" | "approval" | "human";
    detail: string;
    firedAt?: string;
    reversible: boolean;
    undoNote: string;
  }[];
  rawEvents: {
    timestamp: string;
    source: string;
    payload: string;
    technique: string;
  }[];
  timeline: TimelineEvent[];
}

export type RuleStatus = "Healthy" | "Field Drift Detected" | "Silently Dead";

export interface SigmaRule {
  id: string;
  name: string;
  description: string;
  logSource: string;
  status: RuleStatus;
  lastFiring: string;
  technique: string;
  drift?: {
    summary: string;
    expected: string[];
    actual: string[];
  };
}

export interface ResponseAction {
  id: string;
  title: string;
  incidentId: string;
  host: string;
  tier: "auto" | "approval" | "human";
  firedAt?: string;
  reversible: boolean;
  undoNote: string;
}

export interface AuditEntry {
  time: string;
  label: string;
  outcome: string;
}

export interface LogSource {
  name: string;
  detail: string;
  status: "Connected" | "Drift Detected" | "Silent";
}

export interface ClosedIncident {
  date: string;
  title: string;
  severity: Exclude<Severity, "CRITICAL"> | "Critical" | "High" | "Medium" | "Low";
  resolution: string;
  timeToRespond: string;
}

export interface TierAction {
  id: string;
  title: string;
  detail: string;
  tier: "auto" | "approval" | "human";
}
