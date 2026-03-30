import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StatCard } from "@/components/common/StatCard";
import { CloudBadge } from "@/components/common/CloudBadge";
import {
  Zap, Power, Trash2, ArrowDownToLine, Scale, TrendingDown,
  CalendarClock, ChevronRight, Clock, BarChart3
} from "lucide-react";
import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";

/* ── Action Type Config ── */
const actionTypes: Record<string, { icon: React.ReactNode; label: string; color: string; bg: string }> = {
  rightsize: { icon: <Scale className="h-4 w-4" />, label: "Rightsized", color: "text-primary", bg: "bg-primary/10 border-primary/20" },
  stop:      { icon: <Power className="h-4 w-4" />, label: "Stopped",    color: "text-warning", bg: "bg-warning/10 border-warning/20" },
  delete:    { icon: <Trash2 className="h-4 w-4" />, label: "Deleted",    color: "text-destructive", bg: "bg-destructive/10 border-destructive/20" },
  downgrade: { icon: <ArrowDownToLine className="h-4 w-4" />, label: "Downgraded", color: "text-info", bg: "bg-info/10 border-info/20" },
  schedule:  { icon: <CalendarClock className="h-4 w-4" />, label: "Scheduled",  color: "text-muted-foreground", bg: "bg-muted border-border" },
};

/* ── Mock Data ── */
const automationReports = [
  { id: 1, type: "rightsize", resource: "vm-prod-web-01", resourceType: "Virtual Machine", cloud: "Azure", account: "Prod-Sub-01", region: "East US", from: "Standard_D4s_v3 (4 vCPU, 16 GB)", to: "Standard_D2s_v3 (2 vCPU, 8 GB)", savings: 142, executedAt: "2024-03-08 14:32", duration: "2m 14s", policy: "CPU < 15% for 7d" },
  { id: 2, type: "stop", resource: "vm-dev-api-01", resourceType: "Virtual Machine", cloud: "Azure", account: "Dev-Sub-01", region: "West Europe", from: "Running", to: "Deallocated", savings: 58, executedAt: "2024-03-08 02:00", duration: "45s", policy: "Non-business hours schedule" },
  { id: 3, type: "rightsize", resource: "rds-reporting", resourceType: "RDS Instance", cloud: "AWS", account: "analytics-account", region: "us-east-1", from: "db.r5.xlarge (4 vCPU, 32 GB)", to: "db.r5.large (2 vCPU, 16 GB)", savings: 175, executedAt: "2024-03-06 10:15", duration: "8m 32s", policy: "Memory < 25% for 14d" },
  { id: 4, type: "delete", resource: "ebs-vol-orphan-03", resourceType: "EBS Volume", cloud: "AWS", account: "prod-account", region: "us-west-2", from: "gp3 500GB (Unattached)", to: "Permanently Deleted", savings: 45, executedAt: "2024-03-09 11:20", duration: "12s", policy: "Unattached > 60 days" },
  { id: 5, type: "downgrade", resource: "s3-app-assets", resourceType: "S3 Bucket", cloud: "AWS", account: "prod-account", region: "us-east-1", from: "S3 Standard", to: "Intelligent-Tiering", savings: 156, executedAt: "2024-03-04 09:45", duration: "1m 08s", policy: "Infrequent access pattern" },
  { id: 6, type: "delete", resource: "lb-unused-dev", resourceType: "Load Balancer", cloud: "Azure", account: "Dev-Sub-01", region: "East US", from: "Active (0 backends)", to: "Permanently Deleted", savings: 18, executedAt: "2024-03-05 16:40", duration: "8s", policy: "No backend targets > 30d" },
  { id: 7, type: "downgrade", resource: "sa-prod-logs", resourceType: "Storage Account", cloud: "Azure", account: "Prod-Sub-01", region: "West Europe", from: "Hot Tier", to: "Cool Tier", savings: 38, executedAt: "2024-03-07 12:10", duration: "3m 22s", policy: "Last access > 45d" },
  { id: 8, type: "stop", resource: "i-staging-01", resourceType: "EC2 Instance", cloud: "AWS", account: "staging-account", region: "us-east-1", from: "Running (m5.large)", to: "Stopped", savings: 22, executedAt: "2024-03-10 18:00", duration: "38s", policy: "Weekend shutdown" },
  { id: 9, type: "downgrade", resource: "gcs-ml-datasets", resourceType: "Cloud Storage", cloud: "GCP", account: "proj-ml", region: "us-central1", from: "Standard", to: "Nearline", savings: 62, executedAt: "2024-03-03 07:55", duration: "2m 45s", policy: "Access < 1x/month" },
  { id: 10, type: "rightsize", resource: "gce-prod-node-1", resourceType: "Compute Engine", cloud: "GCP", account: "proj-analytics", region: "europe-west1", from: "n2-standard-8 (8 vCPU, 32 GB)", to: "n2-standard-4 (4 vCPU, 16 GB)", savings: 186, executedAt: "2024-03-11 09:00", duration: "4m 10s", policy: "CPU < 20% for 10d" },
  { id: 11, type: "stop", resource: "vm-qa-batch", resourceType: "Virtual Machine", cloud: "Azure", account: "Dev-Sub-01", region: "North Europe", from: "Running (D4s_v3)", to: "Deallocated", savings: 96, executedAt: "2024-03-12 20:00", duration: "52s", policy: "Non-business hours schedule" },
  { id: 12, type: "schedule", resource: "cloudsql-analytics", resourceType: "Cloud SQL", cloud: "GCP", account: "proj-analytics", region: "us-central1", from: "Always On", to: "Auto-scale Schedule", savings: 78, executedAt: "2024-03-13 08:30", duration: "1m 20s", policy: "Over-provisioned 65%" },
];

const automationTrend = [
  { month: "Oct", savings: 320, actions: 8 },
  { month: "Nov", savings: 480, actions: 12 },
  { month: "Dec", savings: 610, actions: 15 },
  { month: "Jan", savings: 780, actions: 19 },
  { month: "Feb", savings: 950, actions: 22 },
  { month: "Mar", savings: 1076, actions: 26 },
];


/* ── Report Table Component ── */
function ReportTable({ data }: { data: typeof automationReports }) {
  if (data.length === 0) {
    return (
      <div className="py-16 text-center text-muted-foreground text-sm">
        No completed actions match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs">
        <thead>
          <tr className="border-b border-cloud-border text-muted-foreground bg-muted/30">
            <th className="text-left py-2.5 px-4 font-medium w-24">Action</th>
            <th className="text-left py-2.5 px-4 font-medium w-16">Cloud</th>
            <th className="text-left py-2.5 px-4 font-medium">Resource</th>
            <th className="text-left py-2.5 px-4 font-medium">What Changed</th>
            <th className="text-left py-2.5 px-4 font-medium">Automation Rule</th>
            <th className="text-right py-2.5 px-4 font-medium w-24">Savings</th>
            <th className="text-right py-2.5 px-4 font-medium w-32">Executed</th>
          </tr>
        </thead>
        <tbody>
          {data.map((e, idx) => {
            const tCfg = actionTypes[e.type];
            return (
              <tr key={e.id} className={`border-b border-cloud-border/50 hover:bg-muted/30 transition-colors ${idx % 2 === 0 ? "" : "bg-muted/10"}`}>
                <td className="py-3 px-4">
                  <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium border ${tCfg.bg} ${tCfg.color}`}>
                    {tCfg.icon}
                    {tCfg.label}
                  </div>
                </td>
                <td className="py-3 px-4"><CloudBadge cloud={e.cloud} /></td>
                <td className="py-3 px-4">
                  <div className="font-medium text-foreground">{e.resource}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{e.resourceType} · {e.account} · {e.region}</div>
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{e.from}</span>
                    <ChevronRight className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                    <span className="text-[10px] font-medium bg-[hsl(var(--success)/0.1)] text-[hsl(var(--success))] px-1.5 py-0.5 rounded">{e.to}</span>
                  </div>
                </td>
                <td className="py-3 px-4">
                  <span className="text-[10px] text-muted-foreground">{e.policy}</span>
                </td>
                <td className="py-3 px-4 text-right">
                  <span className="text-sm font-bold text-[hsl(var(--success))]">${e.savings}</span>
                  <span className="text-[10px] text-muted-foreground">/mo</span>
                </td>
                <td className="py-3 px-4 text-right">
                  <div className="text-[10px] text-foreground">{e.executedAt}</div>
                  <div className="text-[10px] text-muted-foreground flex items-center justify-end gap-1 mt-0.5">
                    <Clock className="h-2.5 w-2.5" /> {e.duration}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function Automation() {
  const [activeTab, setActiveTab] = useState("rightsize");
  const [cloudFilter, setCloudFilter] = useState("all");
  const [timeRange, setTimeRange] = useState("30d");

  const cloudFiltered = useMemo(() =>
    automationReports.filter(e => cloudFilter === "all" || e.cloud.toLowerCase() === cloudFilter),
    [cloudFilter]
  );

  const tabData = useMemo(() =>
    cloudFiltered.filter(e => e.type === activeTab),
    [activeTab, cloudFiltered]
  );

  const totalSavings = cloudFiltered.reduce((s, e) => s + e.savings, 0);
  const totalActions = cloudFiltered.length;

  // Build tab summaries
  const typeSummaries = useMemo(() =>
    Object.entries(actionTypes).map(([key, cfg]) => {
      const items = cloudFiltered.filter(e => e.type === key);
      return { key, ...cfg, count: items.length, savings: items.reduce((s, e) => s + e.savings, 0) };
    }).filter(t => t.count > 0),
    [cloudFiltered]
  );

  return (
    <div className="space-y-5">
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Automation Reports</h1>
            <p className="text-xs text-muted-foreground">Completed optimization actions across your cloud environment</p>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-36 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="all">All time</SelectItem>
            </SelectContent>
          </Select>
          <Select value={cloudFilter} onValueChange={setCloudFilter}>
            <SelectTrigger className="w-32 h-8 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clouds</SelectItem>
              <SelectItem value="azure">Azure</SelectItem>
              <SelectItem value="aws">AWS</SelectItem>
              <SelectItem value="gcp">GCP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── KPI Cards Grid (like AdminDashboard) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          icon={<BarChart3 className="h-5 w-5" />}
          label="Total Actions"
          value={totalActions}
          subtext={`$${totalSavings}/mo saved`}
        />
        <StatCard
          icon={<TrendingDown className="h-5 w-5" />}
          label="Annual Projection"
          value={`$${(totalSavings * 12).toLocaleString()}`}
          subtext="projected yearly"
          iconClassName="text-[hsl(var(--success))]"
          iconBgClassName="bg-[hsl(var(--success)/0.1)]"
        />
        <StatCard
          icon={<Scale className="h-5 w-5" />}
          label="Avg Savings/Action"
          value={`$${totalActions > 0 ? Math.round(totalSavings / totalActions) : 0}`}
          subtext="per resource/mo"
        />
        <StatCard
          icon={<Zap className="h-5 w-5" />}
          label="Action Types"
          value={typeSummaries.length}
          subtext="active categories"
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {/* Monthly Savings Trend */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <TrendingDown className="h-3.5 w-3.5 text-[hsl(var(--success))]" />
                Monthly Savings Trend
              </CardTitle>
              <span className="text-base font-bold text-[hsl(var(--success))]">${automationTrend[automationTrend.length - 1].savings}/mo</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={automationTrend} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={v => `$${v}`} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                    formatter={(v: number, name: string) => [name === "savings" ? `$${v}/mo` : `${v} actions`, name === "savings" ? "Savings" : "Actions"]}
                  />
                  <Area type="monotone" dataKey="savings" stroke="hsl(var(--primary))" fill="url(#savingsGrad)" strokeWidth={2} dot={{ r: 3, fill: "hsl(var(--primary))" }} />
                  <Area type="monotone" dataKey="actions" stroke="hsl(var(--chart-3, var(--primary)))" fill="none" strokeWidth={1.5} strokeDasharray="4 4" dot={{ r: 2, fill: "hsl(var(--chart-3, var(--primary)))" }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Automation Comparison by Action Type */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <BarChart3 className="h-3.5 w-3.5 text-primary" />
                Savings by Action Type
              </CardTitle>
              <span className="text-base font-bold text-foreground">{typeSummaries.length} types</span>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeSummaries.map(t => ({ name: t.label, savings: t.savings, count: t.count }))} margin={{ left: 0, right: 10, top: 10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                  <YAxis tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickFormatter={v => `$${v}`} />
                  <Tooltip
                    contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 11 }}
                    formatter={(v: number, name: string) => [name === "savings" ? `$${v}/mo` : `${v} resources`, name === "savings" ? "Savings" : "Resources"]}
                  />
                  <Bar dataKey="savings" radius={[4, 4, 0, 0]} maxBarSize={40}>
                    {typeSummaries.map((_, i) => (
                      <Cell key={i} fill={`color-mix(in srgb, #3B82F6 ${Math.round((1 - i * 0.15) * 100)}%, transparent)`} />
                    ))}
                  </Bar>
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={24} fill="#3B82F620" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ── Tabs by Action Type (matching AdminDashboard style) ── */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          {typeSummaries.map(t => (
            <TabsTrigger key={t.key} value={t.key} className="gap-1.5">
              <span className={t.color}>{t.icon}</span>
              {t.label}
              <Badge variant="secondary" className="text-[10px] ml-0.5 px-1.5 py-0 h-4">{t.count}</Badge>
            </TabsTrigger>
          ))}
        </TabsList>

        {typeSummaries.map(t => (
          <TabsContent key={t.key} value={t.key} className="space-y-4 mt-3">
            {/* Type header */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className={`h-8 w-8 rounded-lg flex items-center justify-center border ${t.bg}`}>
                  <span className={t.color}>{t.icon}</span>
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-foreground">{t.label} Resources</h2>
                  <p className="text-[10px] text-muted-foreground">{t.count} resources optimized via automation policies</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-bold text-[hsl(var(--success))]">${t.savings}/mo</p>
                <p className="text-[10px] text-muted-foreground">${(t.savings * 12).toLocaleString()}/yr projected</p>
              </div>
            </div>

            {/* Table */}
            <Card className="border-cloud-border">
              <CardContent className="px-0 pb-0 pt-0">
                <ReportTable data={tabData} />
                <div className="px-4 py-3 border-t border-cloud-border bg-muted/20 flex items-center justify-end gap-2">
                  <span className="text-xs text-muted-foreground">Total:</span>
                  <span className="text-base font-bold text-[hsl(var(--success))]">${t.savings}/mo</span>
                  <span className="text-[10px] text-muted-foreground">(${(t.savings * 12).toLocaleString()}/yr)</span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
