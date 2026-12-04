import type {
  AuditEntry,
  ClosedIncident,
  Incident,
  LogSource,
  ResponseAction,
  SigmaRule,
  TierAction,
} from "./types";

export const workspace = {
  name: "acme-prod",
  seats: "4/5 seats",
  onCall: "On-call: M. Chen",
  version: "v2.4",
  activeHosts: 120,
};

export const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "radar" },
  { href: "/incidents", label: "Incidents", icon: "crisis_alert", badge: "7" },
  { href: "/rule-health", label: "Rule Health", icon: "monitor_heart", dotAlert: true },
  { href: "/response-gateway", label: "Response Log", icon: "history" },
  { href: "/integrations", label: "Settings", icon: "tune" },
] as const;

export const incidents: Incident[] = [
  {
    id: "INC-4821",
    severity: "CRITICAL",
    time: "4m ago",
    summary:
      "SSH key added to authorized_keys after 14 failed logins from unfamiliar ASN",
    host: "prod-api-03 · deploy",
    ip: "185.220.101.42 · AS205100",
    hash: "sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    action: "Approve Quarantine",
    openedUtc: "Opened 00:41:12 UTC · 4 events grouped",
    identity: {
      account: "deploy (d.kim@acme.dev)",
      sourceSystem: "prod-api-03 · Linux PAM",
      lastLogin: "00:42:08 UTC · 185.220.101.42",
    },
    breach: {
      found: true,
      headline: "Found in 2 known breaches — most recent: NexusCloud Leak, Oct 2025",
      detail: "Exposed credentials raise this incident's priority.",
    },
    responseActions: [
      {
        title: "Rate-limit SSH source ASN",
        tier: "auto",
        detail: "AS205100",
        firedAt: "Fired at 00:41:14 UTC · AS205100",
        reversible: true,
        undoNote: "Expires automatically in 60m",
      },
      {
        title: "Quarantine host egress :4444",
        tier: "approval",
        detail: "prod-api-03",
        reversible: true,
        undoNote: "Can be undone: yes — restores security group",
      },
      {
        title: "Revoke deploy SSH keys & rotate cert",
        tier: "human",
        detail: "prod-api-03",
        reversible: false,
        undoNote: "Can be undone: no — invalidates active deploy sessions",
      },
    ],
    rawEvents: [
      {
        timestamp: "00:41:12.408",
        source: "linux/auth.log",
        payload:
          'sshd[1842]: Failed password for deploy from 185.220.101.42 port 51922 (x14)',
        technique: "T1110.001",
      },
      {
        timestamp: "00:42:08.119",
        source: "linux/auth.log",
        payload:
          'sshd[1899]: Accepted password for deploy from 185.220.101.42 port 52014 ssh2',
        technique: "T1078",
      },
      {
        timestamp: "00:42:19.004",
        source: "linux/auditd",
        payload:
          'SYSCALL arch=c000003e syscall=openat comm="tee" path="/home/deploy/.ssh/authorized_keys"',
        technique: "T1098.004",
      },
      {
        timestamp: "00:43:02.771",
        source: "linux/ebpf",
        payload: 'tcp_connect pid=1944 comm="nc" dst=10.24.8.19 dport=5432 syn_count=38',
        technique: "T1046",
      },
    ],
    timeline: [
      { time: "00:41:12", title: "14 failed SSH logins", mitre: "T1110.001", mitreLabel: "Brute Force", dot: "neutral", detail: "185.220.101.42" },
      { time: "00:42:08", title: "SSH login accepted", mitre: "T1078", mitreLabel: "Valid Accounts", dot: "warning", detail: "user: deploy" },
      { time: "00:42:19", title: "SSH key appended", mitre: "T1098.004", mitreLabel: "Auth Keys", dot: "ember", highlight: true, detail: "~/.ssh/authorized_keys" },
      { time: "00:43:02", title: "Internal port scan", mitre: "T1046", mitreLabel: "Net Discovery", dot: "error", detail: "10.24.0.0/16 :5432" },
    ],
  },
  {
    id: "INC-4820",
    severity: "CRITICAL",
    time: "19m ago",
    summary: "Worker container spawned curl pipe to sh and opened outbound port 4444",
    host: "k8s-node-07 · www-data",
    ip: "45.148.10.91 · AS49870",
    hash: "sha256:3c94e72a1d04b981e05f83f22b71c6a0944b5212a101902263fa48c7d419d211",
    action: "Approve Pod Kill",
    openedUtc: "Opened 00:24:05 UTC · 4 events grouped",
    identity: {
      account: "www-data (service account)",
      sourceSystem: "k8s-node-07 · containerd",
      lastLogin: "00:24:05 UTC · internal scheduler",
    },
    breach: { found: false, headline: "No breach records for this service account", detail: "Service accounts are not checked against personal credential leaks." },
    responseActions: [
      {
        title: "Snapshot container memory",
        tier: "auto",
        detail: "k8s-node-07",
        firedAt: "Fired at 00:43:11 UTC",
        reversible: true,
        undoNote: "Can be undone: yes — read-only capture",
      },
      {
        title: "Kill worker pod & cordon node",
        tier: "approval",
        detail: "k8s-node-07",
        reversible: true,
        undoNote: "Can be undone: yes — pod rescheduled",
      },
    ],
    rawEvents: [
      { timestamp: "00:24:05.112", source: "k8s/falco", payload: 'shell_spawned comm="sh" parent="curl" container=worker-7f3a', technique: "T1059.004" },
      { timestamp: "00:24:11.400", source: "k8s/falco", payload: 'file_written path="/tmp/.cache/upd" size=48212', technique: "T1105" },
      { timestamp: "00:24:18.902", source: "k8s/cilium", payload: 'egress_allow pod=worker-7f3a dst=45.148.10.91 dport=4444 proto=tcp', technique: "T1571" },
      { timestamp: "00:25:01.117", source: "k8s/falco", payload: 'syscall unshare(CLONE_NEWNS) comm="upd" uid=0', technique: "T1611" },
    ],
    timeline: [
      { time: "00:24:05", title: "curl | sh executed", mitre: "T1059.004", dot: "warning" },
      { time: "00:24:11", title: "Payload written /tmp", mitre: "T1105", dot: "neutral" },
      { time: "00:24:18", title: "Egress TCP :4444", mitre: "T1571", dot: "ember", highlight: true },
      { time: "00:25:01", title: "Container escape probe", mitre: "T1611", dot: "error" },
    ],
  },
  {
    id: "INC-4819",
    severity: "HIGH",
    time: "47m ago",
    summary: "IAM access key created by service role outside CI runner IP range",
    host: "aws-prod · ci-deployer",
    ip: "91.132.147.18 · AS206092",
    hash: "arn:aws:iam::84920193:user/ci-deployer",
    action: "Revoke IAM Key",
    openedUtc: "Opened 00:04:19 UTC · 4 events grouped",
    identity: {
      account: "ci-deployer (service role)",
      sourceSystem: "aws-prod · IAM",
      lastLogin: "00:04:19 UTC · 91.132.147.18",
    },
    breach: { found: false, headline: "No breach records for this service account", detail: "Service accounts are not checked against personal credential leaks." },
    responseActions: [
      {
        title: "Revoke CI IAM access key",
        tier: "approval",
        detail: "aws-prod",
        reversible: false,
        undoNote: "Can be undone: no — key permanently deleted",
      },
    ],
    rawEvents: [
      { timestamp: "00:04:19.004", source: "aws/cloudtrail", payload: "AssumeRole requested by ci-deployer from 91.132.147.18", technique: "T1078.004" },
      { timestamp: "00:04:42.118", source: "aws/cloudtrail", payload: "CreateAccessKey for user ci-deployer", technique: "T1098.001" },
      { timestamp: "00:05:10.552", source: "aws/cloudtrail", payload: "ListBuckets returned 214 buckets", technique: "T1619" },
      { timestamp: "00:06:02.009", source: "aws/cloudtrail", payload: "GetObject burst: 318 objects in 52s", technique: "T1530" },
    ],
    timeline: [
      { time: "00:04:19", title: "AssumeRole API call", mitre: "T1078.004", dot: "neutral" },
      { time: "00:04:42", title: "CreateAccessKey", mitre: "T1098.001", dot: "ember", highlight: true },
      { time: "00:05:10", title: "ListBuckets sweep", mitre: "T1619", dot: "warning" },
      { time: "00:06:02", title: "S3 GetObject burst", mitre: "T1530", dot: "error" },
    ],
  },
  {
    id: "INC-4818",
    severity: "HIGH",
    time: "1h ago",
    summary: "Postgres read replica queried 18k user rows after off-hours VPN login",
    host: "db-rep-02 · analytics",
    ip: "10.24.8.19 · vpn-pool-b",
    hash: "query_id:pg_88210a4c9f11e2b0",
    action: "Suspend VPN Session",
    openedUtc: "Opened 23:41:02 UTC · 4 events grouped",
    identity: {
      account: "analytics (d.silva@acme.dev)",
      sourceSystem: "db-rep-02 · Postgres",
      lastLogin: "23:43:15 UTC · 10.24.8.19",
    },
    breach: { found: true, headline: "Found in 1 known breach — CredStuff Combo List, Apr 2025", detail: "Password reuse is possible; recommend forced reset." },
    responseActions: [
      {
        title: "Rotate production DB credentials",
        tier: "human",
        detail: "db-rep-02",
        reversible: false,
        undoNote: "Can be undone: no — invalidates active app pools",
      },
    ],
    rawEvents: [
      { timestamp: "23:41:02.004", source: "vpn/openvpn", payload: "auth success user=analytics off-hours flag=true", technique: "T1133" },
      { timestamp: "23:43:15.221", source: "postgres/pg_audit", payload: "connection established role=analytics db=prod_replica", technique: "T1078" },
      { timestamp: "23:44:01.887", source: "postgres/pg_audit", payload: "SELECT returned 18420 rows table=users", technique: "T1005" },
      { timestamp: "23:45:20.410", source: "linux/auditd", payload: 'file_written path="/tmp/export.csv.gz" size=2.1MB', technique: "T1560.001" },
    ],
    timeline: [
      { time: "23:41:02", title: "Off-hours VPN auth", mitre: "T1133", dot: "neutral" },
      { time: "23:43:15", title: "Replica psql connect", mitre: "T1078", dot: "warning" },
      { time: "23:44:01", title: "18k row SELECT dump", mitre: "T1005", dot: "ember", highlight: true },
      { time: "23:45:20", title: "CSV gzip in /tmp", mitre: "T1560.001", dot: "neutral" },
    ],
  },
  {
    id: "INC-4817",
    severity: "HIGH",
    time: "3h ago",
    summary: "Crontab modified with base64-encoded python payload on staging bastion",
    host: "bastion-01 · root",
    ip: "10.12.0.5 · internal",
    hash: "sha256:7b119e3c4a208771b2e91f00d48b3d177c2f1098e5543c2a1b0987654321fedc",
    action: "Approve Quarantine",
    openedUtc: "Opened 21:48:11 UTC · 4 events grouped",
    identity: {
      account: "root",
      sourceSystem: "bastion-01 · Linux",
      lastLogin: "21:47:02 UTC · 10.12.0.5",
    },
    breach: { found: false, headline: "No breach records for this account", detail: "Shared root account — breach-check is less meaningful here." },
    responseActions: [
      {
        title: "Drop production VPC NAT gateway",
        tier: "human",
        detail: "bastion-01",
        reversible: false,
        undoNote: "Can be undone: no — drops all outbound NAT",
      },
    ],
    rawEvents: [
      { timestamp: "21:48:11.004", source: "linux/auditd", payload: "sudo su escalation by user ops.temp", technique: "T1548.003" },
      { timestamp: "21:49:04.118", source: "linux/auditd", payload: "crontab -e write by root", technique: "T1053.003" },
      { timestamp: "21:50:00.552", source: "linux/auditd", payload: "python3 -c base64.b64decode(...) executed", technique: "T1059.006" },
      { timestamp: "21:50:12.009", source: "dns/coredns", payload: "TXT query burst to v2-sync-check.xyz", technique: "T1071.004" },
    ],
    timeline: [
      { time: "21:48:11", title: "sudo su escalation", mitre: "T1548.003", dot: "warning" },
      { time: "21:49:04", title: "crontab -e write", mitre: "T1053.003", dot: "ember", highlight: true },
      { time: "21:50:00", title: "Base64 python exec", mitre: "T1059.006", dot: "neutral" },
      { time: "21:50:12", title: "DNS beacon attempt", mitre: "T1071.004", dot: "neutral" },
    ],
  },
  {
    id: "INC-4816",
    severity: "MEDIUM",
    time: "5h ago",
    summary: "Repeated sudoers read attempts followed by /etc/shadow stat calls",
    host: "build-mac-02 · runner",
    ip: "10.14.2.88 · ci-lan",
    hash: "pid:44918 · /usr/bin/cat",
    action: "Isolate Runner",
    openedUtc: "Opened 19:40:10 UTC · 4 events grouped",
    identity: {
      account: "runner (CI service user)",
      sourceSystem: "build-mac-02 · macOS",
      lastLogin: "19:39:40 UTC · 10.14.2.88",
    },
    breach: { found: false, headline: "No breach records for this service account", detail: "Service accounts are not checked against personal credential leaks." },
    responseActions: [
      {
        title: "Isolate host",
        tier: "approval",
        detail: "build-mac-02",
        reversible: true,
        undoNote: "Can be undone: yes — quarantine except SSH management",
      },
    ],
    rawEvents: [
      { timestamp: "19:40:10.004", source: "macos/esf", payload: "cat /etc/sudoers by runner", technique: "T1082" },
      { timestamp: "19:40:14.118", source: "macos/esf", payload: "stat /etc/shadow by runner", technique: "T1003.008" },
      { timestamp: "19:40:30.552", source: "macos/esf", payload: "id && groups enumeration", technique: "T1087.001" },
      { timestamp: "19:41:02.009", source: "macos/esf", payload: "process exited status=1", technique: "T1059" },
    ],
    timeline: [
      { time: "19:40:10", title: "cat /etc/sudoers", mitre: "T1082", dot: "neutral" },
      { time: "19:40:14", title: "stat /etc/shadow", mitre: "T1003.008", dot: "ember", highlight: true },
      { time: "19:40:30", title: "id & groups enum", mitre: "T1087.001", dot: "neutral" },
      { time: "19:41:02", title: "Process exited (1)", mitre: "T1059", dot: "neutral" },
    ],
  },
  {
    id: "INC-4815",
    severity: "LOW",
    time: "9h ago",
    summary: "Unusual DNS TXT lookup burst to newly registered domain",
    host: "eng-laptop-14 · jpark",
    ip: "172.16.40.21 · corp-wifi",
    hash: "dns_qname:txt.v2-sync-check.xyz",
    action: "Block Domain",
    openedUtc: "Opened 15:12:04 UTC · 4 events grouped",
    identity: {
      account: "jpark (j.park@acme.dev)",
      sourceSystem: "eng-laptop-14 · macOS",
      lastLogin: "15:10:02 UTC · corp-wifi",
    },
    breach: { found: true, headline: "Found in 1 known breach — StealerLog Aggregate, Jan 2026", detail: "Browser-stored credentials were exposed; recommend password reset + 2FA check." },
    responseActions: [
      {
        title: "Sinkhole outbound DNS domain",
        tier: "auto",
        detail: "eng-laptop-14",
        firedAt: "Fired at 00:54:18 UTC",
        reversible: true,
        undoNote: "Can be undone: yes — removes sinkhole entry",
      },
    ],
    rawEvents: [
      { timestamp: "15:12:04.004", source: "macos/esf", payload: "Chrome spawned child process (renderer)", technique: "T1204.002" },
      { timestamp: "15:12:09.118", source: "dns/coredns", payload: "42 TXT queries to v2-sync-check.xyz in 5s", technique: "T1071.004" },
      { timestamp: "15:12:40.552", source: "dns/coredns", payload: "NXDOMAIN sinkholed by policy", technique: "T1568" },
      { timestamp: "15:13:00.009", source: "dns/coredns", payload: "Burst terminated, host flagged", technique: "T1071" },
    ],
    timeline: [
      { time: "15:12:04", title: "Chrome child spawn", mitre: "T1204.002", dot: "neutral" },
      { time: "15:12:09", title: "42 DNS TXT queries", mitre: "T1071.004", dot: "ember", highlight: true },
      { time: "15:12:40", title: "NXDOMAIN sinkholed", mitre: "T1568", dot: "neutral" },
      { time: "15:13:00", title: "Burst terminated", mitre: "T1071", dot: "neutral" },
    ],
  },
];

export const sigmaRules: SigmaRule[] = [
  {
    id: "sigma_ssh_authorized_keys_append",
    name: "sigma_ssh_authorized_keys_append",
    description: "Appends public key after failed SSH auth burst",
    logSource: "linux/auth.log",
    status: "Healthy",
    lastFiring: "4m ago",
    technique: "T1098.004",
  },
  {
    id: "sigma_aws_iam_key_outside_ci",
    name: "sigma_aws_iam_key_outside_ci",
    description: "IAM CreateAccessKey outside allowed CI runner CIDR",
    logSource: "aws/cloudtrail",
    status: "Field Drift Detected",
    lastFiring: "47m ago",
    technique: "T1098.001",
    drift: {
      summary: "Schema mismatch: 2 expected fields missing in live CloudTrail events",
      expected: [
        'event.sourceIPAddress: "185.220.101.42"',
        'userIdentity.arn: "arn:aws:iam::84920193:user/ci-deployer"',
      ],
      actual: [
        'source_ip: "91.132.147.18"',
        'actor.principal_arn: "arn:aws:iam::84920193:user/ci-deployer"',
      ],
    },
  },
  {
    id: "sigma_k8s_curl_pipe_sh",
    name: "sigma_k8s_curl_pipe_sh",
    description: "Container shell spawns curl piped into sh/bash",
    logSource: "k8s/falco",
    status: "Healthy",
    lastFiring: "19m ago",
    technique: "T1059.004",
  },
  {
    id: "sigma_ebpf_ptrace_inject",
    name: "sigma_ebpf_ptrace_inject",
    description: "Process memory injection via ptrace PTRACE_POKETEXT",
    logSource: "linux/ebpf",
    status: "Silently Dead",
    lastFiring: "11h 42m ago",
    technique: "T1055.008",
  },
  {
    id: "sigma_postgres_bulk_user_select",
    name: "sigma_postgres_bulk_user_select",
    description: "Read replica query returning >10k user rows off-hours",
    logSource: "postgres/pg_audit",
    status: "Field Drift Detected",
    lastFiring: "1h ago",
    technique: "T1005",
    drift: {
      summary: "Schema mismatch: pg_audit v16 renamed row count field",
      expected: ["pg.rows_returned: 18420", 'pg.db_user: "analytics"'],
      actual: ["audit.row_count: 18420", 'audit.role_name: "analytics"'],
    },
  },
  {
    id: "sigma_dns_txt_tunnel_burst",
    name: "sigma_dns_txt_tunnel_burst",
    description: "High-entropy DNS TXT query burst to newly seen domain",
    logSource: "dns/coredns",
    status: "Silently Dead",
    lastFiring: "6h 14m ago",
    technique: "T1071.004",
  },
  {
    id: "sigma_linux_crontab_b64_python",
    name: "sigma_linux_crontab_b64_python",
    description: "Crontab edit containing base64-encoded python execution",
    logSource: "linux/auditd",
    status: "Healthy",
    lastFiring: "3h ago",
    technique: "T1053.003",
  },
  {
    id: "sigma_macos_sudoers_enum",
    name: "sigma_macos_sudoers_enum",
    description: "Non-root read of /etc/sudoers followed by shadow stat",
    logSource: "macos/esf",
    status: "Healthy",
    lastFiring: "5h ago",
    technique: "T1003.008",
  },
];

export const coverageTrend = {
  current: 94.2,
  sixMonthsAgo: 81.5,
  points: [
    { label: "Jun", value: 81.5 },
    { label: "Jul", value: 83.8 },
    { label: "Aug", value: 85.6 },
    { label: "Sep", value: 88.0 },
    { label: "Oct", value: 90.4 },
    { label: "Nov", value: 92.6 },
    { label: "Dec", value: 94.2 },
  ],
  footnote: "38 / 42 active Sigma rules firing cleanly · 2 drift · 2 dead",
};

export const responseActions: ResponseActionLane = {
  auto: [
    { id: "act_4815", title: "Sinkhole outbound DNS domain", incidentId: "INC-4815", host: "eng-laptop-14", tier: "auto", firedAt: "4m ago", reversible: true, undoNote: "Can be undone: yes — removes sinkhole entry" },
    { id: "act_4821a", title: "Rate-limit SSH source ASN", incidentId: "INC-4821", host: "prod-api-03", tier: "auto", firedAt: "9m ago", reversible: true, undoNote: "Can be undone: yes — expires in 60m" },
    { id: "act_4820a", title: "Snapshot container memory", incidentId: "INC-4820", host: "k8s-node-07", tier: "auto", firedAt: "19m ago", reversible: true, undoNote: "Can be undone: yes — read-only capture" },
  ],
  approval: [
    { id: "act_4821", title: "Quarantine host egress :4444", incidentId: "INC-4821", host: "prod-api-03", tier: "approval", reversible: true, undoNote: "Can be undone: yes — restores security group" },
    { id: "act_4819", title: "Revoke CI IAM access key", incidentId: "INC-4819", host: "aws-prod", tier: "approval", reversible: false, undoNote: "Can be undone: no — key permanently deleted" },
    { id: "act_4820", title: "Kill worker pod & cordon node", incidentId: "INC-4820", host: "k8s-node-07", tier: "approval", reversible: true, undoNote: "Can be undone: yes — pod rescheduled" },
  ],
  human: [
    { id: "act_4818", title: "Rotate production DB credentials", incidentId: "INC-4818", host: "db-rep-02", tier: "human", reversible: false, undoNote: "Can be undone: no — invalidates active app pools" },
    { id: "act_4817", title: "Drop production VPC NAT gateway", incidentId: "INC-4817", host: "bastion-01", tier: "human", reversible: false, undoNote: "Can be undone: no — drops all outbound NAT" },
  ],
};

export interface ResponseActionLane {
  auto: ResponseAction[];
  approval: ResponseAction[];
  human: ResponseAction[];
}

export const auditLog: AuditEntry[] = [
  { time: "00:54:18 UTC", label: "Sinkhole outbound DNS domain (txt.v2-sync-check.xyz)", outcome: "fired" },
  { time: "00:49:02 UTC", label: "Rate-limit SSH source ASN (AS205100)", outcome: "fired" },
  { time: "00:43:11 UTC", label: "Snapshot container memory (k8s-node-07)", outcome: "fired" },
  { time: "00:31:45 UTC", label: "Isolate CI runner (build-mac-02)", outcome: "approved by M. Chen" },
  { time: "00:19:04 UTC", label: "Drop production VPC NAT gateway (bastion-01)", outcome: "blocked" },
];

export const logSources: LogSource[] = [
  { name: "Linux PAM / SSH Auth", detail: "linux/auth.log · 120 hosts · last event 18s ago", status: "Connected" },
  { name: "AWS CloudTrail", detail: "aws/cloudtrail · acme-prod · schema mismatch", status: "Drift Detected" },
  { name: "Edge Firewall & CoreDNS", detail: "dns/coredns · vpc-main · no events for 6h 14m", status: "Silent" },
  { name: "Endpoint eBPF Sensor", detail: "linux/ebpf · 113/120 hosts · last event 4s ago", status: "Connected" },
];

export const closedIncidents: ClosedIncident[] = [
  { date: "2026-12-02", title: "Outbound SOCKS5 proxy spawned by staging build runner", severity: "High", resolution: "Resolved · runner isolated", timeToRespond: "6m" },
  { date: "2026-11-29", title: "IAM policy attached to billing role from new region", severity: "Critical", resolution: "Resolved · policy detached", timeToRespond: "4m" },
  { date: "2026-11-24", title: "Repeated sudoers read on developer macOS workstation", severity: "Low", resolution: "False Positive · brew upgrade", timeToRespond: "14m" },
  { date: "2026-11-18", title: "Unusual S3 bucket ACL change on staging-artifacts", severity: "High", resolution: "Resolved · ACL reverted", timeToRespond: "9m" },
  { date: "2026-11-11", title: "SSH brute force burst against bastion-01", severity: "Medium", resolution: "Resolved · ASN rate-limited", timeToRespond: "11m" },
  { date: "2026-11-03", title: "Unexpected systemd unit created on worker-04", severity: "High", resolution: "Resolved · host quarantined", timeToRespond: "18m" },
  { date: "2026-10-27", title: "Bulk Postgres schema dump from analytics role", severity: "Medium", resolution: "False Positive · scheduled backup", timeToRespond: "22m" },
];

export const weeklyIncidentsSparkline = [18, 12, 20, 8, 14, 16, 10, 15, 11];

export const recommendedTierActions: TierAction[] = [
  { id: "block-ip", title: "Block IP", detail: "Temporary 60m edge firewall block", tier: "auto" },
  { id: "sinkhole-dns", title: "Sinkhole DNS domain", detail: "Drop resolution for flagged domain", tier: "auto" },
  { id: "isolate-host", title: "Isolate host", detail: "Quarantine egress except SSH management", tier: "approval" },
  { id: "disable-acct", title: "Disable account", detail: "Suspend user login and active sessions", tier: "approval" },
  { id: "revoke-iam", title: "Revoke IAM access key", detail: "Deactivate cloud API key outside CI range", tier: "approval" },
  { id: "rotate-db", title: "Rotate DB credentials", detail: "Invalidate production database master secret", tier: "human" },
  { id: "drop-nat", title: "Drop VPC NAT gateway", detail: "Sever all outbound subnet traffic", tier: "human" },
];

export const tierCopy = {
  auto: {
    title: "Auto-Execute",
    description:
      "Low-blast-radius actions that are fast to undo, like temporary IP blocks or DNS sinkholes.",
  },
  approval: {
    title: "Approval Required",
    description:
      "Medium-impact actions that affect active users or services and need one click from an on-call teammate.",
  },
  human: {
    title: "Human-Only",
    description:
      "High-blast-radius or irreversible changes — never triggered automatically, always run by a person.",
  },
};
