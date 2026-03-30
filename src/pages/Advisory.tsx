import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Info, CheckCircle, Clock, AlertTriangle, Play, RotateCcw, TrendingDown, Eye } from "lucide-react";
import { useState } from "react";
import { PieChart, Pie, ResponsiveContainer, Tooltip } from "recharts";
import { CloudBadge } from "@/components/common/CloudBadge";

/* ── Execution status config ── */
const statusConfig: Record<string, { icon: React.ReactNode; color: string; bg: string }> = {
  Executed:  { icon: <CheckCircle className="h-3 w-3" />, color: "text-success", bg: "bg-success/10 border-success/30" },
  Scheduled: { icon: <Clock className="h-3 w-3" />, color: "text-info", bg: "bg-info/10 border-info/30" },
  Pending:   { icon: <Play className="h-3 w-3" />, color: "text-warning", bg: "bg-warning/10 border-warning/30" },
  Failed:    { icon: <AlertTriangle className="h-3 w-3" />, color: "text-destructive", bg: "bg-destructive/10 border-destructive/30" },
  Rollback:  { icon: <RotateCcw className="h-3 w-3" />, color: "text-muted-foreground", bg: "bg-muted border-border" },
};

const impactColor: Record<string, string> = {
  High: "bg-destructive/15 text-destructive border-destructive/30",
  Medium: "bg-warning/15 text-warning border-warning/30",
  Low: "bg-success/15 text-success border-success/30",
};

/* ── Mock data: all resources flat, grouped by service category ── */
const allResources = [
  // Compute
  { id: 1,  category: "Compute",   resource: "vm-prod-web-01",      cloud: "Azure", account: "Prod-Sub-01",       type: "Standard_D4s_v3",   serviceType: "Virtual Machine", env: "Production", businessUnit: "Web Platform",  impact: "High",   recommendation: "Rightsize to D2s_v3 — avg CPU 8%, mem 12%",                    savingsMo: 142.00, status: "Executed",  executedAt: "2024-03-08", action: "Downsized VM" },
  { id: 2,  category: "Compute",   resource: "vm-prod-web-02",      cloud: "Azure", account: "Prod-Sub-01",       type: "Standard_D4s_v3",   serviceType: "Virtual Machine", env: "Production", businessUnit: "Web Platform",  impact: "High",   recommendation: "Rightsize to D2s_v3 — avg CPU 11%, mem 15%",                   savingsMo: 142.00, status: "Scheduled", executedAt: "2024-03-12", action: "Downsize pending" },
  { id: 3,  category: "Compute",   resource: "vm-dev-api-01",       cloud: "Azure", account: "Dev-Sub-01",        type: "Standard_B4ms",     serviceType: "Virtual Machine", env: "Dev",        businessUnit: "API Services",  impact: "Medium", recommendation: "Deallocate during non-business hours (idle 14hrs/day)",         savingsMo: 58.00,  status: "Executed",  executedAt: "2024-03-06", action: "Auto-shutdown configured" },
  { id: 4,  category: "Compute",   resource: "i-0a3b7c9d2e",        cloud: "AWS",   account: "prod-account",      type: "m5.2xlarge",        serviceType: "EC2 Instance",    env: "Production", businessUnit: "Core Backend",  impact: "High",   recommendation: "Switch to Graviton m6g.xlarge — compatible workload",          savingsMo: 210.00, status: "Pending",   executedAt: null,          action: null },
  { id: 5,  category: "Compute",   resource: "i-0f8e6d4c2b",        cloud: "AWS",   account: "prod-account",      type: "c5.xlarge",         serviceType: "EC2 Instance",    env: "Production", businessUnit: "Core Backend",  impact: "Medium", recommendation: "Purchase Savings Plan (1yr) — steady-state usage",             savingsMo: 95.00,  status: "Executed",  executedAt: "2024-03-05", action: "Savings Plan applied" },
  { id: 6,  category: "Compute",   resource: "i-staging-01",        cloud: "AWS",   account: "staging-account",   type: "t3.large",          serviceType: "EC2 Instance",    env: "Staging",    businessUnit: "QA & Testing",  impact: "Low",    recommendation: "Stop instance weekends (dev/test only)",                       savingsMo: 22.00,  status: "Pending",   executedAt: null,          action: null },
  { id: 7,  category: "Compute",   resource: "gce-prod-node-1",     cloud: "GCP",   account: "proj-analytics",    type: "n2-standard-8",     serviceType: "Compute Engine",  env: "Production", businessUnit: "Data & Analytics", impact: "High", recommendation: "Apply committed use discount (1yr) — 57% CUD savings",         savingsMo: 186.00, status: "Scheduled", executedAt: "2024-03-15", action: "CUD purchase queued" },
  { id: 8,  category: "Compute",   resource: "gce-batch-worker",    cloud: "GCP",   account: "proj-analytics",    type: "e2-standard-4",     serviceType: "Compute Engine",  env: "Production", businessUnit: "Data & Analytics", impact: "Low",  recommendation: "Use preemptible VMs for batch jobs",                           savingsMo: 34.00,  status: "Executed",  executedAt: "2024-03-02", action: "Switched to preemptible" },

  // Storage
  { id: 9,  category: "Storage",   resource: "sa-prod-logs",        cloud: "Azure", account: "Prod-Sub-01",       type: "StorageV2 (Hot)",   serviceType: "Storage Account", env: "Production", businessUnit: "Observability", impact: "Medium", recommendation: "Move to Cool tier — last access 45+ days ago",                 savingsMo: 38.00,  status: "Executed",  executedAt: "2024-03-07", action: "Tier changed to Cool" },
  { id: 10, category: "Storage",   resource: "sa-backup-vault",     cloud: "Azure", account: "Prod-Sub-01",       type: "Blob Archive",      serviceType: "Blob Storage",    env: "Production", businessUnit: "Infra & Ops",   impact: "Low",    recommendation: "Enable lifecycle policy — auto-delete after 365d",             savingsMo: 12.00,  status: "Pending",   executedAt: null,          action: null },
  { id: 11, category: "Storage",   resource: "s3-app-assets",       cloud: "AWS",   account: "prod-account",      type: "S3 Standard",       serviceType: "S3 Bucket",       env: "Production", businessUnit: "Web Platform",  impact: "High",   recommendation: "Migrate to S3 Intelligent-Tiering — 2TB infrequent data",     savingsMo: 156.00, status: "Executed",  executedAt: "2024-03-04", action: "Intelligent-Tiering enabled" },
  { id: 12, category: "Storage",   resource: "s3-data-lake",        cloud: "AWS",   account: "analytics-account", type: "S3 Standard",       serviceType: "S3 Bucket",       env: "Production", businessUnit: "Data & Analytics", impact: "Medium", recommendation: "Move cold partitions to Glacier Instant Retrieval",         savingsMo: 89.00,  status: "Scheduled", executedAt: "2024-03-14", action: "Migration queued" },
  { id: 13, category: "Storage",   resource: "ebs-vol-orphan-03",   cloud: "AWS",   account: "prod-account",      type: "gp3 (unattached)",  serviceType: "EBS Volume",      env: "Production", businessUnit: "Core Backend",  impact: "Medium", recommendation: "Delete orphaned EBS volume — unattached 60+ days",             savingsMo: 45.00,  status: "Failed",    executedAt: "2024-03-09", action: "Snapshot dependency found" },
  { id: 14, category: "Storage",   resource: "gcs-ml-datasets",     cloud: "GCP",   account: "proj-ml",           type: "Standard",          serviceType: "Cloud Storage",   env: "Production", businessUnit: "ML / AI",       impact: "Medium", recommendation: "Apply Nearline class — access < 1x/month",                     savingsMo: 62.00,  status: "Executed",  executedAt: "2024-03-03", action: "Moved to Nearline" },

  // Database
  { id: 15, category: "Database",  resource: "sql-prod-main",       cloud: "Azure", account: "Prod-Sub-01",       type: "SQL DB S3",         serviceType: "Azure SQL DB",    env: "Production", businessUnit: "Core Backend",  impact: "High",   recommendation: "Downgrade to S2 — DTU usage avg 18%",                          savingsMo: 120.00, status: "Pending",   executedAt: null,          action: null },
  { id: 16, category: "Database",  resource: "rds-reporting",       cloud: "AWS",   account: "analytics-account", type: "db.r5.xlarge",      serviceType: "RDS",             env: "Production", businessUnit: "Data & Analytics", impact: "High", recommendation: "Rightsize to db.r5.large — memory util 22%",                  savingsMo: 175.00, status: "Executed",  executedAt: "2024-03-06", action: "Instance resized" },
  { id: 17, category: "Database",  resource: "rds-dev-postgres",    cloud: "AWS",   account: "dev-account",       type: "db.t3.medium",      serviceType: "RDS",             env: "Dev",        businessUnit: "API Services",  impact: "Low",    recommendation: "Apply Reserved Instance (1yr)",                                savingsMo: 28.00,  status: "Executed",  executedAt: "2024-03-01", action: "RI applied" },
  { id: 18, category: "Database",  resource: "cloudsql-analytics",  cloud: "GCP",   account: "proj-analytics",    type: "db-n1-standard-4",  serviceType: "Cloud SQL",       env: "Production", businessUnit: "Data & Analytics", impact: "Medium", recommendation: "Enable auto-scaling — over-provisioned 65% of time",        savingsMo: 78.00,  status: "Scheduled", executedAt: "2024-03-13", action: "Auto-scale config queued" },

  // Network
  { id: 19, category: "Network",   resource: "nat-gw-prod",         cloud: "AWS",   account: "prod-account",      type: "NAT Gateway",       serviceType: "NAT Gateway",     env: "Production", businessUnit: "Infra & Ops",   impact: "Medium", recommendation: "Consolidate 3 NAT GWs to 1 — same AZ traffic",                savingsMo: 97.00,  status: "Pending",   executedAt: null,          action: null },
  { id: 20, category: "Network",   resource: "lb-unused-dev",       cloud: "Azure", account: "Dev-Sub-01",        type: "Load Balancer",     serviceType: "Load Balancer",   env: "Dev",        businessUnit: "Web Platform",  impact: "Low",    recommendation: "Delete unused load balancer — no backend targets",             savingsMo: 18.00,  status: "Executed",  executedAt: "2024-03-05", action: "Resource deleted" },
  { id: 21, category: "Network",   resource: "cloud-vpn-tunnel-2",  cloud: "GCP",   account: "proj-infra",        type: "VPN Tunnel",        serviceType: "Cloud VPN",       env: "Production", businessUnit: "Infra & Ops",   impact: "Low",    recommendation: "Remove redundant VPN tunnel — duplicate route",                savingsMo: 24.00,  status: "Rollback",  executedAt: "2024-03-07", action: "Rolled back — connectivity issue" },

  // Analytics
  { id: 22, category: "Analytics", resource: "log-analytics-ws",    cloud: "Azure", account: "Prod-Sub-01",       type: "Log Analytics",     serviceType: "Log Analytics",   env: "Production", businessUnit: "Observability", impact: "Low",    recommendation: "Reduce retention 90d → 30d",                                   savingsMo: 7.30,   status: "Pending",   executedAt: null,          action: null },
  { id: 23, category: "Analytics", resource: "bq-dataset-events",   cloud: "GCP",   account: "proj-analytics",    type: "BigQuery",          serviceType: "BigQuery",        env: "Production", businessUnit: "Data & Analytics", impact: "Medium", recommendation: "Set table expiration on staging tables — 30d",             savingsMo: 42.00,  status: "Executed",  executedAt: "2024-03-04", action: "Expiration policy set" },
];

const categories = ["Compute", "Storage", "Database", "Network", "Analytics"];
const clouds = ["Azure", "AWS", "GCP"];

const savingsPie = [
  { name: "Savings", value: 1.39, color: "hsl(var(--success))" },
  { name: "Remaining", value: 98.61, color: "hsl(var(--cloud-light))" },
];

/* ── Per-resource simulation data ── */
const resourceDetails: Record<number, {
  currentConfig: { label: string; value: string }[];
  recommendedConfig: { label: string; value: string }[];
  steps: string[];
  risk: { level: string; notes: string };
  roiMonths: number;
  annualSaving: number;
}> = {
  1:  { currentConfig: [{ label: "SKU", value: "Standard_D4s_v3" }, { label: "vCPUs", value: "4" }, { label: "RAM", value: "16 GB" }, { label: "Avg CPU", value: "8%" }, { label: "Avg Mem", value: "12%" }], recommendedConfig: [{ label: "SKU", value: "Standard_D2s_v3" }, { label: "vCPUs", value: "2" }, { label: "RAM", value: "8 GB" }, { label: "Est CPU", value: "16%" }, { label: "Est Mem", value: "24%" }], steps: ["Create snapshot of vm-prod-web-01", "Deploy D2s_v3 in same availability zone", "Migrate workload with 0-downtime blue/green swap", "Monitor for 48 h, then decommission old VM"], risk: { level: "Low", notes: "CPU headroom remains >50% post-resize. No memory-bound workloads detected." }, roiMonths: 1, annualSaving: 1704 },
  2:  { currentConfig: [{ label: "SKU", value: "Standard_D4s_v3" }, { label: "vCPUs", value: "4" }, { label: "RAM", value: "16 GB" }], recommendedConfig: [{ label: "SKU", value: "Standard_D2s_v3" }, { label: "vCPUs", value: "2" }, { label: "RAM", value: "8 GB" }], steps: ["Schedule maintenance window", "Resize via Azure portal or CLI", "Validate connectivity post-resize"], risk: { level: "Low", notes: "Web tier is stateless — resize is safe during low-traffic window." }, roiMonths: 1, annualSaving: 1704 },
  4:  { currentConfig: [{ label: "Instance", value: "m5.2xlarge" }, { label: "vCPUs", value: "8" }, { label: "RAM", value: "32 GB" }, { label: "Arch", value: "x86_64" }], recommendedConfig: [{ label: "Instance", value: "m6g.xlarge" }, { label: "vCPUs", value: "4" }, { label: "RAM", value: "16 GB" }, { label: "Arch", value: "ARM64 (Graviton)" }], steps: ["Verify workload is ARM-compatible (no native x86 deps)", "Launch m6g.xlarge in same VPC/AZ", "Run load tests at 80% capacity", "Swap Elastic IP, drain m5, terminate"], risk: { level: "Medium", notes: "Graviton migration requires ARM binary compatibility check. Java/Python workloads typically safe." }, roiMonths: 2, annualSaving: 2520 },
  11: { currentConfig: [{ label: "Storage class", value: "S3 Standard" }, { label: "Size", value: "2 TB" }, { label: "Access freq", value: "< 1x/month" }], recommendedConfig: [{ label: "Storage class", value: "S3 Intelligent-Tiering" }, { label: "Size", value: "2 TB" }, { label: "Monitoring", value: "Enabled ($0.0025/1k obj)" }], steps: ["Enable S3 Intelligent-Tiering on bucket", "Set lifecycle rule for objects >30 days old", "Validate object retrieval latency in lower tiers"], risk: { level: "Low", notes: "Intelligent-Tiering is transparent — no retrieval penalty for frequent-access tier." }, roiMonths: 1, annualSaving: 1872 },
  15: { currentConfig: [{ label: "Tier", value: "S3 (100 DTU)" }, { label: "DTU usage", value: "avg 18%" }, { label: "Storage", value: "50 GB" }], recommendedConfig: [{ label: "Tier", value: "S2 (50 DTU)" }, { label: "DTU est.", value: "avg 36%" }, { label: "Storage", value: "50 GB" }], steps: ["Take database backup", "Scale down via Azure portal during low-traffic period", "Monitor DTU utilization for 7 days", "Alert threshold: downgrade back if DTU > 80%"], risk: { level: "Medium", notes: "DTU spike risk during batch jobs — configure auto-scale fallback." }, roiMonths: 2, annualSaving: 1440 },
  16: { currentConfig: [{ label: "Instance", value: "db.r5.xlarge" }, { label: "vCPUs", value: "4" }, { label: "RAM", value: "32 GB" }, { label: "Mem util", value: "22%" }], recommendedConfig: [{ label: "Instance", value: "db.r5.large" }, { label: "vCPUs", value: "2" }, { label: "RAM", value: "16 GB" }, { label: "Est util", value: "44%" }], steps: ["Create RDS snapshot", "Modify instance class during maintenance window", "Test query performance with top 20 queries", "Monitor CloudWatch metrics 48 h"], risk: { level: "Low", notes: "Reporting DB — no transactional SLA. Downgrade is reversible in <10 min." }, roiMonths: 1, annualSaving: 2100 },
};

function getResourceDetails(id: number) {
  return resourceDetails[id] ?? {
    currentConfig: [{ label: "Type", value: "See recommendation" }],
    recommendedConfig: [{ label: "Action", value: "Apply recommendation" }],
    steps: ["Review recommendation details", "Plan implementation during maintenance window", "Apply change", "Monitor post-change metrics"],
    risk: { level: "Low", notes: "Standard change — no expected service impact." },
    roiMonths: 2,
    annualSaving: 0,
  };
}

const riskColors: Record<string, string> = {
  Low: "text-success bg-success/10 border-success/30",
  Medium: "text-warning bg-warning/10 border-warning/30",
  High: "text-destructive bg-destructive/10 border-destructive/30",
};

export default function Advisory() {
  const [cloud, setCloud] = useState("all");
  const [activeCategory, setActiveCategory] = useState("Compute");
  const [selectedResource, setSelectedResource] = useState<typeof allResources[0] | null>(null);
  const [detailView, setDetailView] = useState<"config" | "steps" | "risk">("config");

  const filtered = allResources.filter(r => {
    if (cloud !== "all" && r.cloud.toLowerCase() !== cloud) return false;
    if (activeCategory !== "all" && r.category !== activeCategory) return false;
    return true;
  });

  const totalSavingsMo = allResources.reduce((s, r) => s + r.savingsMo, 0);
  const pendingSavings = allResources.filter(r => r.status !== "Executed").reduce((s, r) => s + r.savingsMo, 0);
  const highImpactCount = allResources.filter(r => r.impact === "High").length;
  const avgSavingPerResource = allResources.length > 0 ? totalSavingsMo / allResources.length : 0;

  const statusCounts = {
    Executed: allResources.filter(r => r.status === "Executed").length,
    Scheduled: allResources.filter(r => r.status === "Scheduled").length,
    Pending: allResources.filter(r => r.status === "Pending").length,
    Failed: allResources.filter(r => r.status === "Failed").length,
    Rollback: allResources.filter(r => r.status === "Rollback").length,
  };

  // Group filtered resources by category for the table
  const groupedFiltered: Record<string, typeof allResources> = {};
  filtered.forEach(r => {
    if (!groupedFiltered[r.category]) groupedFiltered[r.category] = [];
    groupedFiltered[r.category].push(r);
  });

  return (
    <div className="space-y-5">
      {/* Header with filters */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-1">
          Advisor Recommendations <Info className="h-4 w-4 text-muted-foreground" />
        </h1>
        <div className="flex gap-2 items-center">
          <Select value={cloud} onValueChange={setCloud}>
            <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clouds</SelectItem>
              <SelectItem value="azure">Azure</SelectItem>
              <SelectItem value="aws">AWS</SelectItem>
              <SelectItem value="gcp">GCP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card className="border-cloud-border">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Total Recommendations</p>
            <p className="text-2xl font-bold text-foreground">{allResources.length}</p>
            <div className="flex gap-2 mt-1 text-[10px] text-muted-foreground">
              {clouds.map(c => (
                <span key={c}>{c}: {allResources.filter(r => r.cloud === c).length}</span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Potential Savings</p>
            <p className="text-2xl font-bold text-success">${totalSavingsMo.toFixed(0)}<span className="text-sm font-normal">/mo</span></p>
            <p className="text-xs text-muted-foreground">${(totalSavingsMo * 12).toFixed(0)}/yr</p>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">High Impact</p>
            <p className="text-2xl font-bold text-destructive">{highImpactCount}<span className="text-sm font-normal text-muted-foreground"> actions</span></p>
            <p className="text-xs text-muted-foreground">Avg ${avgSavingPerResource.toFixed(0)}/resource</p>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Pending Savings</p>
            <p className="text-2xl font-bold text-warning">${pendingSavings.toFixed(0)}<span className="text-sm font-normal">/mo</span></p>
            <p className="text-xs text-muted-foreground">{statusCounts.Pending + statusCounts.Scheduled} actions remaining</p>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardContent className="p-3">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Impact</p>
            <div className="flex items-end gap-3 mt-1.5">
              <div>
                <p className="text-xl font-bold text-destructive leading-none">{allResources.filter(r => r.impact === "High").length}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">High</p>
              </div>
              <div>
                <p className="text-xl font-bold text-warning leading-none">{allResources.filter(r => r.impact === "Medium").length}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">Medium</p>
              </div>
              <div>
                <p className="text-xl font-bold text-success leading-none">{allResources.filter(r => r.impact === "Low").length}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">Low</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Actions + Impact Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="border-cloud-border lg:col-span-2">
          <CardHeader className="pb-2 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-semibold text-foreground flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-destructive animate-pulse" />
                Top Actions
              </CardTitle>
              <span className="text-[10px] text-muted-foreground">sorted by savings impact</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {[...allResources]
              .filter(r => r.status !== "Executed" && r.status !== "Rollback")
              .sort((a, b) => b.savingsMo - a.savingsMo)
              .slice(0, 3)
              .map((r, i) => (
                <div key={r.id} className="flex items-start gap-3 p-3 rounded-lg border border-cloud-border bg-muted/20 hover:bg-muted/40 transition-colors">
                  <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center border border-primary/20">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                      <span className="text-xs font-semibold text-foreground truncate">{r.resource}</span>
                      <Badge variant="outline" className={`text-[8px] px-1 py-0 h-4 leading-none ${impactColor[r.impact]}`}>{r.impact}</Badge>
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-snug">{r.recommendation}</p>
                    <span className="text-[10px] text-muted-foreground">{r.cloud} · {r.category}</span>
                  </div>
                  <div className="flex-shrink-0 text-right flex flex-col items-end gap-1.5">
                    <p className="text-sm font-bold text-success">${r.savingsMo.toFixed(0)}<span className="text-[9px] font-normal text-muted-foreground">/mo</span></p>
                    <Button variant="outline" size="sm" className="h-6 px-2.5 text-[10px] gap-1 border-cloud-border text-muted-foreground hover:text-primary hover:border-primary/40" onClick={() => { setSelectedResource(r); setDetailView("config"); }}>
                      <Play className="h-2.5 w-2.5" /> Apply
                    </Button>
                  </div>
                </div>
              ))}
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-semibold text-foreground">Savings by Cloud</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-1 space-y-3">
            {[
              { cloud: "Azure", color: "bg-primary", textColor: "text-primary" },
              { cloud: "AWS",   color: "bg-warning",  textColor: "text-warning" },
              { cloud: "GCP",   color: "bg-destructive", textColor: "text-destructive" },
            ].map(({ cloud, color, textColor }) => {
              const savings = allResources.filter(r => r.cloud === cloud).reduce((s, r) => s + r.savingsMo, 0);
              const pct = Math.round((savings / totalSavingsMo) * 100);
              return (
                <div key={cloud}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-foreground">{cloud}</span>
                    <span className={`text-xs font-semibold ${textColor}`}>${savings.toFixed(0)}<span className="text-[9px] font-normal text-muted-foreground">/mo</span></span>
                  </div>
                  <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <p className="text-[9px] text-muted-foreground mt-0.5">{pct}% of total · {allResources.filter(r => r.cloud === cloud).length} resources</p>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* ── Consolidated Recommendation List ── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2 pt-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              Recommendation List <Info className="h-3 w-3 text-muted-foreground" />
              <span className="ml-2 text-xs font-normal text-muted-foreground">{filtered.length} items</span>
            </CardTitle>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          {/* Category tabs */}
          <Tabs value={activeCategory} onValueChange={setActiveCategory} className="w-full">
            <TabsList className="mb-3">
              {categories.map(cat => {
                const count = allResources.filter(r => r.category === cat).length;
                return <TabsTrigger key={cat} value={cat}>{cat} ({count})</TabsTrigger>;
              })}
            </TabsList>
          </Tabs>

          {/* Flat consolidated table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-cloud-border text-muted-foreground bg-muted/30">
                  <th className="text-left py-2 px-2.5 font-medium w-16">Cloud</th>
                  <th className="text-left py-2 px-2.5 font-medium">Resource</th>
                  <th className="text-left py-2 px-2.5 font-medium w-24">Account</th>
                  <th className="text-left py-2 px-2.5 font-medium">Recommendation</th>
                  <th className="text-center py-2 px-2.5 font-medium w-16">Impact</th>
                  <th className="text-right py-2 px-2.5 font-medium w-20">Savings</th>
                  <th className="text-center py-2 px-2.5 font-medium w-28">Actions</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(groupedFiltered).map(([, resources]) => (
                  resources.map((r, idx) => (
                    <tr key={r.id} className={`border-b border-cloud-border/50 hover:bg-muted/20 transition-colors ${idx === 0 ? "border-t-2 border-t-cloud-border" : ""}`}>
                      <td className="py-2 px-2.5">
                        <CloudBadge cloud={r.cloud} />
                      </td>
                      <td className="py-2 px-2.5">
                        <div className="font-medium text-foreground">{r.resource}</div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="bg-primary/5 text-primary border border-primary/20 px-1.5 py-0 rounded text-[9px] font-medium">{r.serviceType}</span>
                          <span className="text-muted-foreground text-[9px]">{r.type}</span>
                        </div>
                      </td>
                      <td className="py-2 px-2.5">
                        <div className="text-[10px] font-medium text-foreground">{r.account}</div>
                        <div className="mt-0.5">
                          <span className={`px-1.5 py-0 rounded text-[9px] font-semibold border ${
                            r.env === "Production" ? "bg-destructive/10 text-destructive border-destructive/20" :
                            r.env === "Staging"    ? "bg-warning/10 text-warning border-warning/20" :
                                                     "bg-primary/10 text-primary border-primary/20"
                          }`}>{r.env}</span>
                        </div>
                      </td>
                      <td className="py-2 px-2.5 text-foreground max-w-[240px]">{r.recommendation}</td>
                      <td className="py-2 px-2.5 text-center">
                        <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${impactColor[r.impact]}`}>{r.impact}</span>
                      </td>
                      <td className="py-2 px-2.5 text-right font-semibold text-success">${r.savingsMo.toFixed(0)}<span className="text-muted-foreground font-normal">/mo</span></td>
                      <td className="py-2 px-2.5">
                        <div className="flex items-center gap-1.5 justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md transition-all"
                            title="View details"
                            onClick={() => { setSelectedResource(r); setDetailView("config"); }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-[10px] font-medium text-muted-foreground hover:text-foreground border-cloud-border hover:border-primary/40 rounded-md transition-all"
                            title="Create ticket"
                          >
                            Create Ticket
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={8} className="py-8 text-center text-muted-foreground">No recommendations match the current filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Category summary footer */}
          <div className="mt-3 pt-3 border-t border-cloud-border flex flex-wrap gap-4 text-[10px]">
            {Object.entries(groupedFiltered).map(([cat, items]) => (
              <div key={cat} className="flex items-center gap-2 bg-muted/30 rounded px-2 py-1">
                <span className="font-semibold text-foreground">{cat}</span>
                <span className="text-muted-foreground">{items.length} resources</span>
                <span className="text-success font-medium">${items.reduce((s, r) => s + r.savingsMo, 0).toFixed(0)}/mo</span>
                <span className="text-muted-foreground">
                  ({items.filter(r => r.status === "Executed").length} done, {items.filter(r => r.status === "Pending").length} pending)
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
      {/* ── Resource Detail Sheet ── */}
      <Sheet open={!!selectedResource} onOpenChange={open => { if (!open) setSelectedResource(null); }}>
        <SheetContent side="right" className="w-[50vw] max-w-none p-0 flex flex-col" aria-describedby={undefined}>
          {selectedResource && (() => {
            const d = getResourceDetails(selectedResource.id);
            const sCfg = statusConfig[selectedResource.status];
            const annualSaving = d.annualSaving || selectedResource.savingsMo * 12;
            const configRows = d.currentConfig.map((c, i) => ({
              metric: c.label,
              current: c.value,
              recommended: d.recommendedConfig[i]?.value ?? "—",
              changed: d.recommendedConfig[i]?.value !== c.value,
            }));

            return (
              <div className="flex flex-col h-full overflow-hidden">

                {/* Header */}
                <div className="px-6 pt-5 pb-4 border-b border-cloud-border shrink-0">
                  <SheetHeader className="space-y-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap mb-1">
                          <CloudBadge cloud={selectedResource.cloud} />
                          <span className="text-[10px] text-muted-foreground">{selectedResource.category}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] border ${impactColor[selectedResource.impact]}`}>{selectedResource.impact}</span>
                        </div>
                        <SheetTitle className="text-sm font-semibold text-foreground">{selectedResource.resource}</SheetTitle>
                        <p className="text-[11px] text-muted-foreground mt-0.5">{selectedResource.type} · {selectedResource.account}</p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="text-base font-bold text-success">${selectedResource.savingsMo.toFixed(0)}<span className="text-[10px] font-normal text-muted-foreground">/mo</span></p>
                        <p className="text-[10px] text-muted-foreground">${annualSaving.toFixed(0)}/yr · ROI {d.roiMonths}m</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground border-l-2 border-primary/40 pl-2 leading-snug">{selectedResource.recommendation}</p>
                  </SheetHeader>
                </div>

                {/* Config table */}
                <div className="flex-1 overflow-y-auto px-6 py-4">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-cloud-border text-muted-foreground">
                        <th className="text-left py-2 pr-4 font-medium w-[25%]">Metric</th>
                        <th className="text-left py-2 pr-4 font-medium w-[30%]">Current</th>
                        <th className="text-left py-2 pr-4 font-medium w-[30%] text-success">Recommended</th>
                        <th className="text-right py-2 font-medium w-[15%]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {configRows.map(row => (
                        <tr key={row.metric} className="border-b border-cloud-border/30 hover:bg-muted/20">
                          <td className="py-2.5 pr-4 text-muted-foreground">{row.metric}</td>
                          <td className="py-2.5 pr-4 text-foreground">{row.current}</td>
                          <td className={`py-2.5 pr-4 ${row.changed ? "text-success font-medium" : "text-muted-foreground"}`}>{row.recommended}</td>
                          <td className="py-2.5 text-right text-[10px]">
                            {row.changed
                              ? <span className="text-success">↓ Changed</span>
                              : <span className="text-muted-foreground/40">—</span>}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-success/5 border-b border-cloud-border/30">
                        <td className="py-2.5 pr-4 font-medium text-foreground">Estimated Saving</td>
                        <td className="py-2.5 pr-4 text-muted-foreground">—</td>
                        <td className="py-2.5 pr-4 font-semibold text-success">−${selectedResource.savingsMo.toFixed(0)}/mo &nbsp;·&nbsp; −${annualSaving.toFixed(0)}/yr</td>
                        <td className="py-2.5 text-right text-[10px] text-success">↓ Save</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Footer */}
                <div className="border-t border-cloud-border px-6 py-3 flex gap-2 shrink-0">
                  <Button className="flex-1 h-8 text-xs gap-1.5"><Play className="h-3 w-3" /> Apply Recommendation</Button>
                  <Button variant="outline" className="h-8 px-4 text-xs" onClick={() => setSelectedResource(null)}>Close</Button>
                </div>
              </div>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}
