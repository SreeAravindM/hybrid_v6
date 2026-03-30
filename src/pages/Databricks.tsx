import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PaginatedTable } from "@/components/tables/PaginatedTable";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Database,
  Server,
  Cpu,
  BarChart3,
  Layers,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Tag,
  Activity,
  Zap,
} from "lucide-react";
import { DateRangePicker } from "@/components/filters/DateRangePicker";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

/* ══════════════════════════════════════════════════
   MOCK DATA
   ══════════════════════════════════════════════════ */

const providerDailyData = [
  { date: "Feb 1", dbu: 480, cloud: 200 },
  { date: "Feb 2", dbu: 320, cloud: 100 },
  { date: "Feb 3", dbu: 290, cloud: 100 },
  { date: "Feb 4", dbu: 210, cloud: 100 },
  { date: "Feb 5", dbu: 690, cloud: 200 },
  { date: "Feb 6", dbu: 1520, cloud: 400 },
  { date: "Feb 7", dbu: 1310, cloud: 400 },
  { date: "Feb 8", dbu: 650, cloud: 300 },
  { date: "Feb 9", dbu: 380, cloud: 100 },
  { date: "Feb 10", dbu: 1080, cloud: 300 },
  { date: "Feb 11", dbu: 570, cloud: 300 },
  { date: "Feb 12", dbu: 360, cloud: 200 },
  { date: "Feb 13", dbu: 440, cloud: 200 },
  { date: "Feb 14", dbu: 900, cloud: 300 },
  { date: "Feb 15", dbu: 800, cloud: 300 },
  { date: "Feb 16", dbu: 750, cloud: 300 },
  { date: "Feb 17", dbu: 320, cloud: 100 },
  { date: "Feb 18", dbu: 1000, cloud: 300 },
  { date: "Feb 19", dbu: 1020, cloud: 300 },
  { date: "Feb 20", dbu: 980, cloud: 300 },
  { date: "Feb 21", dbu: 1050, cloud: 300 },
  { date: "Feb 22", dbu: 1000, cloud: 300 },
  { date: "Feb 23", dbu: 800, cloud: 300 },
  { date: "Feb 24", dbu: 1150, cloud: 300 },
  { date: "Feb 25", dbu: 1080, cloud: 300 },
  { date: "Feb 26", dbu: 990, cloud: 300 },
  { date: "Feb 27", dbu: 1020, cloud: 300 },
  { date: "Feb 28", dbu: 1050, cloud: 300 },
];

const accountData = [
  {
    id: "9f4e9d87-bab6-4518-b071-d541ddfb1be1",
    name: "databricks-prod",
    databricksCost: 12840,
    cloudCost: 4260,
    totalCost: 17100,
    trend: 5.2,
    workspaces: [
      {
        name: "analytics-prod",
        databricksCost: 5420,
        cloudCost: 1840,
        skuBreakdown: [
          { category: "PREMIUM ALL PURPOSE COMPUTE", cost: 2180 },
          { category: "PREMIUM SERVERLESS SQL", cost: 1890 },
          { category: "JOBS COMPUTE", cost: 1020 },
          { category: "INTERACTIVE DATA ENGINEERING LIGHT", cost: 330 },
        ],
        cloudBreakdown: [
          { category: "Compute (VMs)", cost: 1120 },
          { category: "Storage", cost: 480 },
          { category: "Networking", cost: 160 },
          { category: "Managed Disks", cost: 80 },
        ],
      },
      {
        name: "ml-prod",
        databricksCost: 4120,
        cloudCost: 1420,
        skuBreakdown: [
          { category: "PREMIUM ALL PURPOSE COMPUTE", cost: 1850 },
          { category: "JOBS COMPUTE", cost: 1640 },
          { category: "PREMIUM SERVERLESS SQL", cost: 630 },
        ],
        cloudBreakdown: [
          { category: "Compute (VMs)", cost: 920 },
          { category: "Storage", cost: 340 },
          { category: "Networking", cost: 110 },
          { category: "Managed Disks", cost: 50 },
        ],
      },
      {
        name: "etl-prod",
        databricksCost: 3300,
        cloudCost: 1000,
        skuBreakdown: [
          { category: "JOBS COMPUTE", cost: 2400 },
          { category: "INTERACTIVE DATA ENGINEERING LIGHT", cost: 560 },
          { category: "PREMIUM ALL PURPOSE COMPUTE", cost: 340 },
        ],
        cloudBreakdown: [
          { category: "Compute (VMs)", cost: 680 },
          { category: "Storage", cost: 220 },
          { category: "Networking", cost: 70 },
          { category: "Managed Disks", cost: 30 },
        ],
      },
    ],
  },
  {
    id: "a2c8f143-7e92-4a01-9d56-2bef39e817c4",
    name: "databricks-dev",
    databricksCost: 3210,
    cloudCost: 980,
    totalCost: 4190,
    trend: -3.8,
    workspaces: [
      {
        name: "analytics-dev",
        databricksCost: 1890,
        cloudCost: 580,
        skuBreakdown: [
          { category: "PREMIUM ALL PURPOSE COMPUTE", cost: 1120 },
          { category: "PREMIUM SERVERLESS SQL", cost: 520 },
          { category: "INTERACTIVE DATA ENGINEERING LIGHT", cost: 250 },
        ],
        cloudBreakdown: [
          { category: "Compute (VMs)", cost: 380 },
          { category: "Storage", cost: 140 },
          { category: "Networking", cost: 40 },
          { category: "Managed Disks", cost: 20 },
        ],
      },
      {
        name: "sandbox",
        databricksCost: 1320,
        cloudCost: 400,
        skuBreakdown: [
          { category: "PREMIUM ALL PURPOSE COMPUTE", cost: 920 },
          { category: "INTERACTIVE DATA ENGINEERING LIGHT", cost: 400 },
        ],
        cloudBreakdown: [
          { category: "Compute (VMs)", cost: 280 },
          { category: "Storage", cost: 80 },
          { category: "Networking", cost: 30 },
          { category: "Managed Disks", cost: 10 },
        ],
      },
    ],
  },
];

/* Jobs data */
const jobRuns = [
  {
    name: "etl-daily-pipeline",
    workspace: "analytics-prod",
    runs: 120,
    success: 112,
    failed: 5,
    pending: 3,
    avgDuration: "12m 34s",
    totalCost: 2840,
    status: "Running",
  },
  {
    name: "ml-training-nightly",
    workspace: "ml-prod",
    runs: 42,
    success: 38,
    failed: 4,
    pending: 0,
    avgDuration: "45m 12s",
    totalCost: 1920,
    status: "Completed",
  },
  {
    name: "bronze-ingestion",
    workspace: "etl-prod",
    runs: 280,
    success: 275,
    failed: 3,
    pending: 2,
    avgDuration: "8m 45s",
    totalCost: 1680,
    status: "Running",
  },
  {
    name: "feature-store-refresh",
    workspace: "ml-prod",
    runs: 84,
    success: 80,
    failed: 2,
    pending: 2,
    avgDuration: "22m 18s",
    totalCost: 1540,
    status: "Completed",
  },
  {
    name: "silver-transform",
    workspace: "etl-prod",
    runs: 180,
    success: 172,
    failed: 6,
    pending: 2,
    avgDuration: "15m 40s",
    totalCost: 1320,
    status: "Running",
  },
  {
    name: "data-quality-checks",
    workspace: "analytics-prod",
    runs: 360,
    success: 348,
    failed: 8,
    pending: 4,
    avgDuration: "4m 22s",
    totalCost: 980,
    status: "Completed",
  },
  {
    name: "gold-aggregation",
    workspace: "etl-prod",
    runs: 90,
    success: 86,
    failed: 3,
    pending: 1,
    avgDuration: "18m 55s",
    totalCost: 860,
    status: "Completed",
  },
  {
    name: "model-retraining",
    workspace: "ml-prod",
    runs: 21,
    success: 18,
    failed: 3,
    pending: 0,
    avgDuration: "1h 12m",
    totalCost: 780,
    status: "Failed",
  },
  {
    name: "batch-inference",
    workspace: "ml-prod",
    runs: 56,
    success: 52,
    failed: 2,
    pending: 2,
    avgDuration: "32m 10s",
    totalCost: 640,
    status: "Completed",
  },
  {
    name: "delta-optimize",
    workspace: "etl-prod",
    runs: 42,
    success: 41,
    failed: 1,
    pending: 0,
    avgDuration: "25m 08s",
    totalCost: 520,
    status: "Completed",
  },
  {
    name: "test-pipeline",
    workspace: "analytics-dev",
    runs: 135,
    success: 128,
    failed: 5,
    pending: 2,
    avgDuration: "6m 15s",
    totalCost: 380,
    status: "Running",
  },
  {
    name: "sandbox-notebook-job",
    workspace: "sandbox",
    runs: 28,
    success: 25,
    failed: 2,
    pending: 1,
    avgDuration: "9m 40s",
    totalCost: 210,
    status: "Completed",
  },
];

const totalJobRuns = jobRuns.reduce((s, j) => s + j.runs, 0);
const totalSuccess = jobRuns.reduce((s, j) => s + j.success, 0);
const totalFailed = jobRuns.reduce((s, j) => s + j.failed, 0);
const totalPending = jobRuns.reduce((s, j) => s + j.pending, 0);
const jobSuccessRate = ((totalSuccess / totalJobRuns) * 100).toFixed(1);

/* Tag-based DBU cost */
const tagBasedCost = [
  {
    tag: "Application",
    values: [
      { value: "Data Platform", dbu: 4820, cost: 6240 },
      { value: "ML Pipeline", dbu: 3180, cost: 4120 },
      { value: "Analytics", dbu: 2540, cost: 3290 },
      { value: "ETL", dbu: 1960, cost: 2540 },
    ],
  },
  {
    tag: "Environment",
    values: [
      { value: "Production", dbu: 9840, cost: 12750 },
      { value: "Development", dbu: 2480, cost: 3210 },
      { value: "Staging", dbu: 780, cost: 1010 },
    ],
  },
  {
    tag: "Team",
    values: [
      { value: "Data Engineering", dbu: 5620, cost: 7280 },
      { value: "Data Science", dbu: 3940, cost: 5110 },
      { value: "Analytics", dbu: 2180, cost: 2830 },
      { value: "DevOps", dbu: 760, cost: 990 },
    ],
  },
  {
    tag: "Cost Center",
    values: [
      { value: "CC-1001 (Engineering)", dbu: 6340, cost: 8220 },
      { value: "CC-1002 (Research)", dbu: 3820, cost: 4950 },
      { value: "CC-1003 (Operations)", dbu: 2340, cost: 3030 },
    ],
  },
];

/* All-Purpose Compute clusters */
const computeClusters = [
  { name: "analytics-cluster-01", workspace: "analytics-prod", vmType: "Standard_DS4_v2", nodes: "4-16", dbu: 1820, cost: 2360, hours: "186h", status: "Running" },
  { name: "ml-training-gpu",       workspace: "ml-prod",        vmType: "Standard_NC6s_v3", nodes: "2-8",  dbu: 1540, cost: 1990, hours: "142h", status: "Running" },
  { name: "data-exploration",      workspace: "analytics-prod", vmType: "Standard_DS3_v2", nodes: "2-4",  dbu: 980,  cost: 1270, hours: "210h", status: "Running" },
  { name: "feature-eng-cluster",   workspace: "ml-prod",        vmType: "Standard_E8s_v3", nodes: "4-12", dbu: 860,  cost: 1120, hours: "98h",  status: "Terminated" },
  { name: "dev-sandbox-cluster",   workspace: "sandbox",        vmType: "Standard_DS3_v2", nodes: "1-2",  dbu: 640,  cost: 830,  hours: "320h", status: "Running" },
  { name: "notebook-interactive",  workspace: "analytics-dev",  vmType: "Standard_DS4_v2", nodes: "2-4",  dbu: 520,  cost: 670,  hours: "175h", status: "Terminated" },
  { name: "ad-hoc-analysis",       workspace: "analytics-prod", vmType: "Standard_E4s_v3", nodes: "2-8",  dbu: 440,  cost: 570,  hours: "62h",  status: "Running" },
  { name: "dev-test-cluster",      workspace: "analytics-dev",  vmType: "Standard_DS3_v2", nodes: "1-2",  dbu: 310,  cost: 400,  hours: "88h",  status: "Terminated" },
];

/* SQL Warehouses */
const sqlWarehouses = [
  { name: "analytics-warehouse", workspace: "analytics-prod", size: "Medium",  type: "Serverless", queries: 12840, dbu: 2240, cost: 2900, hours: "672h", status: "Running" },
  { name: "bi-reporting-wh",     workspace: "analytics-prod", size: "Small",   type: "Serverless", queries: 8920,  dbu: 1680, cost: 2180, hours: "540h", status: "Running" },
  { name: "etl-sql-endpoint",    workspace: "etl-prod",       size: "Large",   type: "Pro",        queries: 4560,  dbu: 1120, cost: 1450, hours: "380h", status: "Running" },
  { name: "ml-feature-queries",  workspace: "ml-prod",        size: "Small",   type: "Serverless", queries: 3210,  dbu: 780,  cost: 1010, hours: "210h", status: "Stopped" },
  { name: "dev-warehouse",       workspace: "analytics-dev",  size: "X-Small", type: "Serverless", queries: 1840,  dbu: 420,  cost: 540,  hours: "290h", status: "Running" },
  { name: "sandbox-sql",         workspace: "sandbox",        size: "X-Small", type: "Pro",        queries: 620,   dbu: 180,  cost: 230,  hours: "120h", status: "Stopped" },
];

/* Job status pie */
const jobStatusPie = [
  { name: "Success", value: totalSuccess },
  { name: "Failed", value: totalFailed },
  { name: "Pending", value: totalPending },
];

const totalCost = accountData.reduce((s, a) => s + a.totalCost, 0);
const totalDbx = accountData.reduce((s, a) => s + a.databricksCost, 0);
const totalCloud = accountData.reduce((s, a) => s + a.cloudCost, 0);
const totalWorkspaces = accountData.reduce(
  (s, a) => s + a.workspaces.length,
  0,
);

/* ══════════════════════════════════════════════════
   CHART CONFIGS
   ══════════════════════════════════════════════════ */

const trendConfig: ChartConfig = {
  dbu: { label: "DBU Cost", color: "hsl(var(--chart-1))" },
  cloud: { label: "Cloud Cost", color: "hsl(var(--chart-2))" },
};

const jobPieConfig: ChartConfig = {
  Success: { label: "Success", color: "#3B82F6" },
  Failed: { label: "Failed", color: "hsl(var(--destructive))" },
  Pending: { label: "Pending", color: "hsl(var(--chart-5))" },
};

const JOB_PIE_COLORS = [
  "#3B82F6",
  "hsl(var(--destructive))",
  "hsl(var(--chart-5))",
];

const TAG_BAR_COLORS = [
  "#3B82F6",
  "#93C5FD",
  "#BFDBFE",
  "#3B82F6",
  "#93C5FD",
];

/* ══════════════════════════════════════════════════
   HELPERS
   ══════════════════════════════════════════════════ */

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Running:    "border-primary/30 text-primary bg-primary/5",
    Completed:  "border-success/30 text-success bg-success/5",
    Failed:     "border-destructive/30 text-destructive bg-destructive/5",
    Pending:    "border-muted-foreground/30 text-muted-foreground bg-muted/40",
    Terminated: "border-muted-foreground/20 text-muted-foreground bg-muted/30",
    Stopped:    "border-muted-foreground/20 text-muted-foreground bg-muted/30",
  };
  return (
    <Badge
      variant="outline"
      className={`text-[10px] font-medium ${map[status] || ""}`}
    >
      {status}
    </Badge>
  );
}

/* ══════════════════════════════════════════════════
   COMPONENT
   ══════════════════════════════════════════════════ */

export default function Databricks() {
  const [account, setAccount] = useState("all");
  const [cloud, setCloud] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date>(new Date(2026, 1, 1));
  const [dateTo, setDateTo] = useState<Date>(new Date(2026, 1, 28));
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<Set<string>>(
    new Set(),
  );
  const [selectedTagGroup, setSelectedTagGroup] = useState(tagBasedCost[0].tag);

  const toggleWorkspace = (name: string) => {
    setExpandedWorkspaces((prev) => {
      const next = new Set(prev);
      next.has(name) ? next.delete(name) : next.add(name);
      return next;
    });
  };

  const selectedTag = tagBasedCost.find((t) => t.tag === selectedTagGroup)!;
  const maxTagCost = Math.max(...selectedTag.values.map((v) => v.cost));

  return (
    <div className="space-y-4">
      {/* ─── Header + Filters ─── */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-1.5">
          <Database className="h-4.5 w-4.5 text-primary" /> Databricks Overview
        </h1>
        <div className="flex items-center gap-2 flex-wrap">
          <DateRangePicker
            dateFrom={dateFrom}
            dateTo={dateTo}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
          />
          <Select value={cloud} onValueChange={setCloud}>
            <SelectTrigger className="w-28 h-7 text-xs border-cloud-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clouds</SelectItem>
              <SelectItem value="azure">Azure</SelectItem>
              <SelectItem value="aws">AWS</SelectItem>
              <SelectItem value="gcp">GCP</SelectItem>
            </SelectContent>
          </Select>
          <Select value={account} onValueChange={setAccount}>
            <SelectTrigger className="w-40 h-7 text-xs border-cloud-border">
              <SelectValue placeholder="All Accounts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Accounts</SelectItem>
              {accountData.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ─── KPI Strip ─── */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          {
            icon: BarChart3,
            label: "TOTAL COST",
            value: `$${totalCost.toLocaleString()}`,
            sub: "+2.4% vs prior",
          },
          {
            icon: Cpu,
            label: "DBU COST",
            value: `$${totalDbx.toLocaleString()}`,
            sub: `${((totalDbx / totalCost) * 100).toFixed(0)}% of total`,
          },
          {
            icon: Server,
            label: "CLOUD COST",
            value: `$${totalCloud.toLocaleString()}`,
            sub: `${((totalCloud / totalCost) * 100).toFixed(0)}% of total`,
          },
          {
            icon: Play,
            label: "TOTAL JOB RUNS",
            value: totalJobRuns.toLocaleString(),
            sub: `${jobSuccessRate}% success rate`,
          },
          {
            icon: XCircle,
            label: "FAILED RUNS",
            value: totalFailed.toString(),
            sub: `${((totalFailed / totalJobRuns) * 100).toFixed(1)}% failure rate`,
          },
          {
            icon: Layers,
            label: "WORKSPACES",
            value: totalWorkspaces.toString(),
            sub: `${accountData.length} accounts`,
          },
        ].map((kpi) => (
          <Card key={kpi.label} className="border-cloud-border">
            <CardContent className="p-3 flex items-start gap-2">
              <kpi.icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-tight">
                  {kpi.label}
                </p>
                <p className="text-base font-bold text-foreground leading-tight mt-0.5">
                  {kpi.value}
                </p>
                <p className="text-[10px] text-muted-foreground/70">
                  {kpi.sub}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ─── Row 1: Cost Trend + Job Status Donut ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="border-cloud-border lg:col-span-2">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-foreground">
                Cost Trend (DBU vs Cloud)
              </CardTitle>
              <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-1))]" />{" "}
                  DBU
                </span>
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-2))]" />{" "}
                  Cloud
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <ChartContainer config={trendConfig} className="h-[180px] w-full">
              <AreaChart data={providerDailyData}>
                <defs>
                  <linearGradient id="dbuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="hsl(var(--chart-1))"
                      stopOpacity={0.25}
                    />
                    <stop
                      offset="100%"
                      stopColor="hsl(var(--chart-1))"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                  <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="hsl(var(--chart-2))"
                      stopOpacity={0.2}
                    />
                    <stop
                      offset="100%"
                      stopColor="hsl(var(--chart-2))"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  fontSize={9}
                  className="fill-muted-foreground"
                  interval={3}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  fontSize={9}
                  className="fill-muted-foreground"
                  tickFormatter={(v) => `$${v}`}
                  tickLine={false}
                  axisLine={false}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area
                  type="monotone"
                  dataKey="dbu"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#dbuGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="cloud"
                  stroke="hsl(var(--chart-2))"
                  strokeWidth={1.5}
                  fill="url(#cloudGrad)"
                />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          {/* Job Status Pie */}
          <Card className="border-cloud-border flex-1">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Job Run Status
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 flex items-center justify-center">
              <ChartContainer
                config={jobPieConfig}
                className="h-[110px] w-[110px]"
              >
                <PieChart>
                  <Pie
                    data={jobStatusPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={28}
                    outerRadius={48}
                    dataKey="value"
                    stroke="none"
                  >
                    {jobStatusPie.map((_, i) => (
                      <Cell key={i} fill={JOB_PIE_COLORS[i]} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="ml-4 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-success" />
                  <span className="text-muted-foreground">Success</span>
                  <span className="font-bold text-foreground ml-auto">
                    {totalSuccess}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <XCircle className="h-3 w-3 text-destructive" />
                  <span className="text-muted-foreground">Failed</span>
                  <span className="font-bold text-foreground ml-auto">
                    {totalFailed}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Pending</span>
                  <span className="font-bold text-foreground ml-auto">
                    {totalPending}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Costly Jobs mini */}
          <Card className="border-cloud-border flex-1">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Top Jobs by Cost
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="space-y-1.5">
                {jobRuns.slice(0, 5).map((j) => (
                  <div
                    key={j.name}
                    className="flex items-center justify-between text-[11px]"
                  >
                    <span className="text-muted-foreground truncate max-w-[55%]">
                      {j.name}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${(j.totalCost / jobRuns[0].totalCost) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="font-medium text-foreground w-12 text-right">
                        ${j.totalCost.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ─── Row 2: Account & Workspace Cost Breakdown ─── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Cost Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <div className="rounded-md border border-cloud-border overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/50 border-b border-cloud-border">
                  <th className="text-left py-2 px-3 w-6"></th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                    Account / Workspace
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                    DBU
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                    Cloud
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                    Total
                  </th>
                  <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                    Trend
                  </th>
                </tr>
              </thead>
              <tbody>
                {accountData.map((acct) => {
                  const isAcctExpanded = expandedWorkspaces.has(acct.id);
                  return (
                    <>
                      <tr
                        key={acct.id}
                        className="border-b border-cloud-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                        onClick={() => toggleWorkspace(acct.id)}
                      >
                        <td className="py-2 px-3">
                          {isAcctExpanded ? (
                            <ChevronDown className="h-3 w-3 text-muted-foreground" />
                          ) : (
                            <ChevronRight className="h-3 w-3 text-muted-foreground" />
                          )}
                        </td>
                        <td className="py-2 px-3">
                          <div className="text-[11px] font-semibold text-foreground">
                            {acct.name}
                          </div>
                          <div className="text-[9px] text-muted-foreground font-mono truncate">
                            {acct.id}
                          </div>
                        </td>
                        <td className="py-2 px-3 text-right font-semibold">
                          ${acct.databricksCost.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold">
                          ${acct.cloudCost.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-bold">
                          ${acct.totalCost.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right">
                          <span
                            className={`inline-flex items-center gap-0.5 text-[10px] font-medium ${acct.trend > 0 ? "text-destructive" : "text-success"}`}
                          >
                            {acct.trend > 0 ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <TrendingDown className="h-3 w-3" />
                            )}
                            {Math.abs(acct.trend)}%
                          </span>
                        </td>
                      </tr>
                      {isAcctExpanded &&
                        acct.workspaces.map((ws) => {
                          const wsTotal = ws.databricksCost + ws.cloudCost;
                          const isWsExpanded = expandedWorkspaces.has(ws.name);
                          return (
                            <>
                              <tr
                                key={ws.name}
                                className="border-b border-cloud-border/30 hover:bg-muted/20 transition-colors cursor-pointer bg-muted/10"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleWorkspace(ws.name);
                                }}
                              >
                                <td className="py-1.5 px-3 pl-8">
                                  {isWsExpanded ? (
                                    <ChevronDown className="h-2.5 w-2.5 text-muted-foreground" />
                                  ) : (
                                    <ChevronRight className="h-2.5 w-2.5 text-muted-foreground" />
                                  )}
                                </td>
                                <td className="py-1.5 px-3 text-[11px] text-foreground">
                                  {ws.name}
                                </td>
                                <td className="py-1.5 px-3 text-right font-medium">
                                  ${ws.databricksCost.toLocaleString()}
                                </td>
                                <td className="py-1.5 px-3 text-right font-medium">
                                  ${ws.cloudCost.toLocaleString()}
                                </td>
                                <td className="py-1.5 px-3 text-right font-semibold">
                                  ${wsTotal.toLocaleString()}
                                </td>
                                <td className="py-1.5 px-3"></td>
                              </tr>
                              {isWsExpanded && (
                                <tr
                                  key={`${ws.name}-detail`}
                                  className="bg-muted/20"
                                >
                                  <td colSpan={6} className="px-6 py-2">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-1">
                                          DBU Breakdown (SKU)
                                        </p>
                                        <div className="space-y-1">
                                          {ws.skuBreakdown.map((s) => (
                                            <div
                                              key={s.category}
                                              className="flex items-center justify-between text-[10px]"
                                            >
                                              <span className="text-muted-foreground truncate max-w-[65%]">
                                                {s.category}
                                              </span>
                                              <span className="font-medium text-foreground">
                                                ${s.cost.toLocaleString()}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <div>
                                        <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-1">
                                          Cloud Breakdown
                                        </p>
                                        <div className="space-y-1">
                                          {ws.cloudBreakdown.map((c) => (
                                            <div
                                              key={c.category}
                                              className="flex items-center justify-between text-[10px]"
                                            >
                                              <span className="text-muted-foreground truncate max-w-[65%]">
                                                {c.category}
                                              </span>
                                              <span className="font-medium text-foreground">
                                                ${c.cost.toLocaleString()}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </td>
                                </tr>
                              )}
                            </>
                          );
                        })}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* ─── Row 3: Job Runs Table ─── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Job Runs Overview
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <PaginatedTable
            data={jobRuns}
            columns={[
              { key: "name", label: "Job Name", width: "22%" },
              { key: "workspace", label: "Workspace", width: "13%" },
              { key: "runs", label: "Runs", align: "right", width: "8%" },
              { key: "success", label: "Success", align: "right", width: "8%" },
              { key: "failed", label: "Failed", align: "right", width: "8%" },
              {
                key: "avgDuration",
                label: "Avg Duration",
                align: "right",
                width: "12%",
              },
              { key: "totalCost", label: "Cost", align: "right", width: "10%" },
              { key: "status", label: "Status", align: "center", width: "10%" },
            ]}
            renderRow={(item, idx) => (
              <tr
                key={idx}
                className="border-b border-cloud-border/50 hover:bg-muted/30 transition-colors"
              >
                <td className="py-2 px-3 text-foreground font-medium">
                  {item.name}
                </td>
                <td className="py-2 px-3 text-muted-foreground">
                  {item.workspace}
                </td>
                <td className="py-2 px-3 text-right font-semibold text-foreground">
                  {item.runs}
                </td>
                <td className="py-2 px-3 text-right text-success font-medium">
                  {item.success}
                </td>
                <td className="py-2 px-3 text-right text-destructive font-medium">
                  {item.failed > 0 ? item.failed : "—"}
                </td>
                <td className="py-2 px-3 text-right text-muted-foreground">
                  {item.avgDuration}
                </td>
                <td className="py-2 px-3 text-right font-semibold text-foreground">
                  ${item.totalCost.toLocaleString()}
                </td>
                <td className="py-2 px-3 text-center">
                  <StatusBadge status={item.status} />
                </td>
              </tr>
            )}
          />
        </CardContent>
      </Card>

      {/* ─── Row 4: Tag-Based DBU Cost ─── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-1 pt-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" /> Tag-Based DBU Cost
            </CardTitle>
            <Select
              value={selectedTagGroup}
              onValueChange={setSelectedTagGroup}
            >
              <SelectTrigger className="w-36 h-7 text-xs border-cloud-border">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tagBasedCost.map((t) => (
                  <SelectItem key={t.tag} value={t.tag}>
                    {t.tag}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Tag cost bars */}
            <div className="space-y-3">
              {selectedTag.values.map((v, i) => (
                <div key={v.value} className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-foreground font-medium">
                      {v.value}
                    </span>
                    <span className="text-muted-foreground">
                      {v.dbu.toLocaleString()} DBU ·{" "}
                      <span className="text-foreground font-semibold">
                        ${v.cost.toLocaleString()}
                      </span>
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${(v.cost / maxTagCost) * 100}%`,
                        backgroundColor:
                          TAG_BAR_COLORS[i % TAG_BAR_COLORS.length],
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Tag cost table */}
            <div className="rounded-md border border-cloud-border overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-muted/50 border-b border-cloud-border">
                    <th className="text-left py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                      {selectedTagGroup}
                    </th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                      DBU
                    </th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                      Cost
                    </th>
                    <th className="text-right py-2 px-3 font-medium text-muted-foreground text-[10px] uppercase tracking-wide">
                      % Share
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {selectedTag.values.map((v) => {
                    const totalTagCost = selectedTag.values.reduce(
                      (s, val) => s + val.cost,
                      0,
                    );
                    return (
                      <tr
                        key={v.value}
                        className="border-b border-cloud-border/50 hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-2 px-3 text-foreground font-medium text-[11px]">
                          {v.value}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          {v.dbu.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right font-semibold text-foreground">
                          ${v.cost.toLocaleString()}
                        </td>
                        <td className="py-2 px-3 text-right text-muted-foreground">
                          {((v.cost / totalTagCost) * 100).toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ─── Row 5: Workload Details Tabs ─── */}
      <Card className="border-cloud-border">
        <CardContent className="p-0">
          <Tabs defaultValue="all-purpose">
            <div className="px-4 pt-3 pb-3">
              <TabsList>
                <TabsTrigger value="all-purpose">All-Purpose Compute</TabsTrigger>
                <TabsTrigger value="sql">SQL Warehouses</TabsTrigger>
              </TabsList>
            </div>

            {/* All-Purpose Compute */}
            <TabsContent value="all-purpose" className="mt-0">
              <div className="overflow-auto px-4 pb-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-cloud-border">
                      {["Cluster Name","Workspace","VM Type","Nodes","DBU","Cost","Hours","Status"].map(h => (
                        <th key={h} className={`py-2 px-3 text-[10px] uppercase tracking-wide font-medium text-muted-foreground bg-muted/30 ${["DBU","Cost","Hours"].includes(h) ? "text-right" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {computeClusters.map((c, i) => (
                      <tr key={i} className="border-b border-cloud-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-3 text-foreground font-medium">{c.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{c.workspace}</td>
                        <td className="py-2 px-3 text-muted-foreground">{c.vmType}</td>
                        <td className="py-2 px-3 text-foreground">{c.nodes}</td>
                        <td className="py-2 px-3 text-right text-foreground">{c.dbu.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right font-semibold text-foreground">${c.cost.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right text-muted-foreground">{c.hours}</td>
                        <td className="py-2 px-3"><StatusBadge status={c.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* SQL Warehouses */}
            <TabsContent value="sql" className="mt-0">
              <div className="overflow-auto px-4 pb-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-cloud-border">
                      {["Warehouse Name","Workspace","Size","Type","Queries","DBU","Cost","Hours","Status"].map(h => (
                        <th key={h} className={`py-2 px-3 text-[10px] uppercase tracking-wide font-medium text-muted-foreground bg-muted/30 ${["Queries","DBU","Cost","Hours"].includes(h) ? "text-right" : "text-left"}`}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlWarehouses.map((w, i) => (
                      <tr key={i} className="border-b border-cloud-border/50 hover:bg-muted/30 transition-colors">
                        <td className="py-2 px-3 text-foreground font-medium">{w.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{w.workspace}</td>
                        <td className="py-2 px-3 text-muted-foreground">{w.size}</td>
                        <td className="py-2 px-3">
                          <Badge variant="outline" className={`text-[10px] font-medium ${w.type === "Serverless" ? "border-primary/30 text-primary bg-primary/5" : "border-muted-foreground/30 text-muted-foreground"}`}>{w.type}</Badge>
                        </td>
                        <td className="py-2 px-3 text-right text-foreground">{w.queries.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right text-foreground">{w.dbu.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right font-semibold text-foreground">${w.cost.toLocaleString()}</td>
                        <td className="py-2 px-3 text-right text-muted-foreground">{w.hours}</td>
                        <td className="py-2 px-3"><StatusBadge status={w.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

    </div>
  );
}

/* ══════════════════════════════════════════════════
   SUB-COMPONENTS
   ══════════════════════════════════════════════════ */

interface WorkspaceData {
  name: string;
  databricksCost: number;
  cloudCost: number;
  skuBreakdown: { category: string; cost: number }[];
  cloudBreakdown: { category: string; cost: number }[];
}

function WorkspaceRow({
  ws,
  wsTotal,
  isExpanded,
  onToggle,
}: {
  ws: WorkspaceData;
  wsTotal: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <tr
        className="border-b border-cloud-border hover:bg-muted/50 cursor-pointer transition-colors"
        onClick={onToggle}
      >
        <td className="py-2 px-3">
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-primary" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </td>
        <td className="py-2 px-3 text-foreground font-medium">{ws.name}</td>
        <td className="py-2 px-3 text-right font-semibold">
          ${ws.databricksCost.toLocaleString()}
        </td>
        <td className="py-2 px-3 text-right font-semibold">
          ${ws.cloudCost.toLocaleString()}
        </td>
        <td className="py-2 px-3 text-right font-bold">
          ${wsTotal.toLocaleString()}
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={5} className="p-0">
            <div className="grid grid-cols-2 gap-0 border-b border-cloud-border">
              <div className="border-r border-cloud-border">
                <div className="bg-muted/50 py-1.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Databricks — Product Category
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-secondary/50">
                      <th className="text-left py-1.5 px-3 font-medium text-muted-foreground text-[10px]">
                        Product Category
                      </th>
                      <th className="text-right py-1.5 px-3 font-medium text-muted-foreground text-[10px]">
                        Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ws.skuBreakdown.map((sku) => (
                      <tr
                        key={sku.category}
                        className="border-t border-cloud-border/50"
                      >
                        <td className="py-1.5 px-3 text-[10px] text-foreground">
                          {sku.category}
                        </td>
                        <td className="py-1.5 px-3 text-right text-[10px] font-semibold">
                          ${sku.cost.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div>
                <div className="bg-muted/50 py-1.5 px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Cloud — Service Category
                </div>
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-secondary/50">
                      <th className="text-left py-1.5 px-3 font-medium text-muted-foreground text-[10px]">
                        Service Category
                      </th>
                      <th className="text-right py-1.5 px-3 font-medium text-muted-foreground text-[10px]">
                        Cost
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {ws.cloudBreakdown.length > 0 ? (
                      ws.cloudBreakdown.map((cat) => (
                        <tr
                          key={cat.category}
                          className="border-t border-cloud-border/50"
                        >
                          <td className="py-1.5 px-3 text-[10px] text-foreground">
                            {cat.category}
                          </td>
                          <td className="py-1.5 px-3 text-right text-[10px] font-semibold">
                            ${cat.cost.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan={2}
                          className="py-4 text-center text-[10px] text-muted-foreground"
                        >
                          No data
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
