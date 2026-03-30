import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Target,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Cloud,
  CheckCircle2,
  Clock,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "@/components/filters/DateRangePicker";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

// --- Mock Data ---
const kpis = {
  totalSpend: 15420,
  prevMonthSpend: 14200,
  forecast: 16800,
  budget: 18000,
  savingsPotential: 1240,
  activeResources: 127,
};

// Sparkline data (7-day)
const sparklines: Record<string, number[]> = {
  totalSpend: [2100, 2250, 1980, 2340, 2180, 2400, 2170],
  forecast: [2300, 2400, 2350, 2500, 2420, 2550, 2480],
  savings: [150, 180, 160, 200, 190, 170, 190],
  resources: [122, 124, 125, 126, 125, 127, 127],
};

const costTrend = [
  { month: "Sep", azure: 5200, aws: 2800, gcp: 1100 },
  { month: "Oct", azure: 5800, aws: 3100, gcp: 1200 },
  { month: "Nov", azure: 5100, aws: 2600, gcp: 1050 },
  { month: "Dec", azure: 5500, aws: 2900, gcp: 1150 },
  { month: "Jan", azure: 6100, aws: 3200, gcp: 1300 },
  { month: "Feb", azure: 5700, aws: 3000, gcp: 1250 },
  { month: "Mar", azure: 6200, aws: 3400, gcp: 1400 },
];

// IaaS / PaaS / SaaS breakdown
const costByServiceModel = [
  { name: "IaaS", value: 8250 },
  { name: "PaaS", value: 4680 },
  { name: "SaaS", value: 2490 },
];

const costByBusinessUnit = [
  { name: "Engineering", cost: 6200, budget: 7000 },
  { name: "Data & Analytics", cost: 3800, budget: 4000 },
  { name: "DevOps / Platform", cost: 2400, budget: 2500 },
  { name: "Marketing", cost: 1620, budget: 2000 },
  { name: "QA / Testing", cost: 900, budget: 1200 },
  { name: "Finance / Admin", cost: 500, budget: 800 },
];

const costByService = [
  { name: "Virtual Machines", cost: 4200, cloud: "Azure", pct: 27.2 },
  { name: "Blob Storage", cost: 2100, cloud: "Azure", pct: 13.6 },
  { name: "EC2 Instances", cost: 1950, cloud: "AWS", pct: 12.6 },
  { name: "Databricks", cost: 1800, cloud: "Azure", pct: 11.7 },
  { name: "S3 Storage", cost: 1200, cloud: "AWS", pct: 7.8 },
  { name: "Kubernetes (AKS)", cost: 1100, cloud: "Azure", pct: 7.1 },
  { name: "BigQuery", cost: 980, cloud: "GCP", pct: 6.4 },
  { name: "SQL Database", cost: 850, cloud: "Azure", pct: 5.5 },
  { name: "Cloud Functions", cost: 640, cloud: "GCP", pct: 4.2 },
  { name: "RDS", cost: 600, cloud: "AWS", pct: 3.9 },
];

const anomalies = [
  {
    service: "EC2 Instances",
    cloud: "AWS",
    spike: "+34%",
    amount: "$620",
    date: "Mar 7",
  },
  {
    service: "Blob Storage",
    cloud: "Azure",
    spike: "+18%",
    amount: "$180",
    date: "Mar 5",
  },
];

const topSavings = [
  {
    recommendation: "Rightsize 4 underutilized VMs",
    savings: "$420/mo",
    cloud: "Azure",
    impact: "High",
  },
  {
    recommendation: "Delete 12 unattached disks",
    savings: "$180/mo",
    cloud: "Azure",
    impact: "Medium",
  },
  {
    recommendation: "Switch 3 EC2 to Reserved",
    savings: "$340/mo",
    cloud: "AWS",
    impact: "High",
  },
  {
    recommendation: "Archive cold S3 objects",
    savings: "$90/mo",
    cloud: "AWS",
    impact: "Low",
  },
  {
    recommendation: "Scale down dev GKE cluster",
    savings: "$210/mo",
    cloud: "GCP",
    impact: "Medium",
  },
];

// Automation status
const automationData = {
  totalRecommendations: 43,
  categories: [
    { name: "Rightsizing", icon: RotateCcw, count: 18, savings: 14200 },
    { name: "Idle Resources", icon: Clock, count: 12, savings: 18400 },
    { name: "Commitment Purchase", icon: Target, count: 8, savings: 22400 },
    { name: "Storage Tier Change", icon: Cloud, count: 5, savings: 8500 },
  ],
  autoApplied: 14,
  pendingReview: 29,
  savingsFromAuto: 8200,
  potentialIfApproved: 22400,
  totalOpportunity: 30600,
};

// Heatmap data (Day × Hour)
const heatmapDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const heatmapHours = ["00", "04", "08", "12", "16", "20"];
const heatmapData = [
  [120, 80, 340, 520, 480, 200],
  [110, 90, 380, 540, 510, 180],
  [130, 85, 360, 560, 520, 210],
  [105, 95, 390, 580, 530, 190],
  [140, 100, 350, 500, 460, 220],
  [60, 40, 120, 180, 140, 80],
  [50, 35, 100, 150, 110, 65],
];

const budgetUtilization = Math.round((kpis.totalSpend / kpis.budget) * 100);
const momChange = (
  ((kpis.totalSpend - kpis.prevMonthSpend) / kpis.prevMonthSpend) *
  100
).toFixed(1);
const momPositive = kpis.totalSpend > kpis.prevMonthSpend;

function formatCurrency(val: number) {
  return `$${val.toLocaleString("en-US", { minimumFractionDigits: 0 })}`;
}

const CLOUD_COLORS: Record<string, string> = {
  Azure: "hsl(var(--chart-1))",
  AWS: "hsl(var(--chart-3))",
  GCP: "hsl(var(--chart-5))",
};

const MODEL_COLORS = [
  "#3B82F6",
  "#93C5FD",
  "#BFDBFE",
];

const cloudChartConfig: ChartConfig = {
  azure: { label: "Azure", color: "hsl(var(--chart-1))" },
  aws: { label: "AWS", color: "hsl(var(--chart-3))" },
  gcp: { label: "GCP", color: "hsl(var(--chart-5))" },
};

const budgetChartConfig: ChartConfig = {
  cost: { label: "Actual", color: "#93C5FD" },
  budget: { label: "Budget", color: "#BFDBFE" },
};

const modelChartConfig: ChartConfig = {
  IaaS: { label: "IaaS", color: "hsl(var(--chart-1))" },
  PaaS: { label: "PaaS", color: "hsl(var(--chart-3))" },
  SaaS: { label: "SaaS", color: "hsl(var(--chart-5))" },
};

const maxServiceCost = Math.max(...costByService.map((s) => s.cost));

// Heatmap color helper
function getHeatColor(val: number): string {
  const max = 580;
  const intensity = Math.min(val / max, 1);
  if (intensity < 0.4) return "#BFDBFE";
  if (intensity < 0.7) return "#93C5FD";
  return "#3B82F6";
}

function getHeatTextColor(val: number): string {
  const max = 580;
  const intensity = Math.min(val / max, 1);
  return intensity >= 0.7
    ? "#ffffff"
    : "hsl(var(--foreground))";
}

export default function Dashboard() {
  const [cloud, setCloud] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date>(new Date(2026, 1, 18));
  const [dateTo, setDateTo] = useState<Date>(new Date(2026, 2, 20));

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-lg font-semibold text-foreground">
          Dashboard Overview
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
        </div>
      </div>

      {/* KPI Cards Row with Sparklines */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard
          icon={<DollarSign className="h-4 w-4" />}
          label="Total Spend"
          value={formatCurrency(kpis.totalSpend)}
          accent="primary"
        />
        <KpiCard
          icon={
            momPositive ? (
              <ArrowUpRight className="h-4 w-4" />
            ) : (
              <ArrowDownRight className="h-4 w-4" />
            )
          }
          label="MoM Change"
          value={`${momPositive ? "+" : ""}${momChange}%`}
          accent={momPositive ? "destructive" : "success"}
        />
        <KpiCard
          icon={<TrendingUp className="h-4 w-4" />}
          label="Forecast"
          value={formatCurrency(kpis.forecast)}
          accent="primary"
        />
        <KpiCard
          icon={<Target className="h-4 w-4" />}
          label="Budget Used"
          value={`${budgetUtilization}%`}
          accent={budgetUtilization > 90 ? "destructive" : "success"}
        />
        <KpiCard
          icon={<Wallet className="h-4 w-4" />}
          label="Savings Potential"
          value={formatCurrency(kpis.savingsPotential)}
          accent="success"
        />
        <KpiCard
          icon={<Cloud className="h-4 w-4" />}
          label="Resources"
          value={kpis.activeResources.toString()}
          accent="primary"
        />
      </div>

      {/* ROW 1: Cost Trend by Cloud + Spend by Service Model (IaaS/PaaS/SaaS) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="border-cloud-border lg:col-span-2">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Cost Trend by Cloud
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <ChartContainer config={cloudChartConfig} className="h-52 w-full">
              <AreaChart data={costTrend}>
                <defs>
                  <linearGradient
                    id="dashAzureGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="0%"
                      stopColor="var(--color-azure)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-azure)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                  <linearGradient id="dashAwsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-aws)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-aws)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                  <linearGradient id="dashGcpGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor="var(--color-gcp)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="100%"
                      stopColor="var(--color-gcp)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border"
                />
                <XAxis
                  dataKey="month"
                  fontSize={11}
                  className="fill-muted-foreground"
                />
                <YAxis
                  fontSize={11}
                  className="fill-muted-foreground"
                  tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatCurrency(value as number)}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="azure"
                  stackId="1"
                  stroke="var(--color-azure)"
                  fill="url(#dashAzureGrad)"
                  strokeWidth={1.5}
                />
                <Area
                  type="monotone"
                  dataKey="aws"
                  stackId="1"
                  stroke="var(--color-aws)"
                  fill="url(#dashAwsGrad)"
                  strokeWidth={1.5}
                />
                <Area
                  type="monotone"
                  dataKey="gcp"
                  stackId="1"
                  stroke="var(--color-gcp)"
                  fill="url(#dashGcpGrad)"
                  strokeWidth={1.5}
                />
              </AreaChart>
            </ChartContainer>
            <div className="flex items-center gap-4 mt-2 justify-center text-[10px] text-muted-foreground">
              {["Azure", "AWS", "GCP"].map((c) => (
                <span key={c} className="flex items-center gap-1">
                  <span
                    className="h-2 w-4 rounded inline-block"
                    style={{ background: CLOUD_COLORS[c] }}
                  />
                  {c}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Spend by Service Model (IaaS / PaaS / SaaS) */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Spend by Service Model
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <ChartContainer config={modelChartConfig} className="h-44 w-full">
              <PieChart>
                <Pie
                  data={costByServiceModel}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="value"
                  paddingAngle={2}
                >
                  {costByServiceModel.map((_, i) => (
                    <Cell key={i} fill={MODEL_COLORS[i]} />
                  ))}
                </Pie>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value) => formatCurrency(value as number)}
                    />
                  }
                />
              </PieChart>
            </ChartContainer>
            <div className="space-y-1.5 mt-1">
              {costByServiceModel.map((c, i) => (
                <div
                  key={c.name}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: MODEL_COLORS[i] }}
                    />
                    <span className="text-muted-foreground">{c.name}</span>
                  </div>
                  <span className="font-medium text-foreground">
                    {formatCurrency(c.value)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROW 2: Top Savings + Automation Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Savings */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Top Savings
              </CardTitle>
              <span className="text-xs font-semibold text-success">
                {formatCurrency(kpis.savingsPotential)}/mo
              </span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-1.5">
              {topSavings.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between py-2 border-b border-cloud-border last:border-0"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: CLOUD_COLORS[s.cloud] }}
                    />
                    <span className="text-xs text-foreground">
                      {s.recommendation}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        s.impact === "High"
                          ? "destructive"
                          : s.impact === "Medium"
                            ? "secondary"
                            : "outline"
                      }
                      className="text-[10px] px-1.5 py-0"
                    >
                      {s.impact}
                    </Badge>
                    <span className="text-xs font-semibold text-success whitespace-nowrap">
                      {s.savings}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Automation Status */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PlayCircle className="h-4 w-4 text-primary" />
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  Automation Status
                </CardTitle>
              </div>
              <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                {automationData.totalRecommendations} total
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="rounded-md p-2.5 bg-success/10 border border-success/20">
                <p className="text-[10px] text-muted-foreground mb-0.5">
                  Auto-applied (test/dev)
                </p>
                <p className="text-lg font-bold text-success">
                  {automationData.autoApplied}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  executed this month
                </p>
              </div>
              <div className="rounded-md p-2.5 bg-warning/10 border border-warning/20">
                <p className="text-[10px] text-muted-foreground mb-0.5">
                  Pending review (prod)
                </p>
                <p className="text-lg font-bold text-warning">
                  {automationData.pendingReview}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  awaiting approval
                </p>
              </div>
            </div>
            <div className="space-y-1.5 border-t border-cloud-border pt-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Savings from automation
                </span>
                <span className="font-semibold text-success">
                  {formatCurrency(automationData.savingsFromAuto)}/mo
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  Potential if prod approved
                </span>
                <span className="font-semibold text-primary">
                  {formatCurrency(automationData.potentialIfApproved)}/mo
                </span>
              </div>
              <div className="flex items-center justify-between text-xs border-t border-cloud-border pt-1.5">
                <span className="text-foreground font-medium">
                  Total opportunity
                </span>
                <span className="font-bold text-foreground">
                  {formatCurrency(automationData.totalOpportunity)}/mo
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROW 3: Cost by Business Unit + Top 10 Services (inline ranked list) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Cost by Business Unit
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-2.5">
              {costByBusinessUnit.map((bu, i) => {
                const pct = Math.round((bu.cost / bu.budget) * 100);
                return (
                  <div key={bu.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-foreground font-medium">
                        {bu.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">
                          {formatCurrency(bu.cost)} /{" "}
                          {formatCurrency(bu.budget)}
                        </span>
                        <Badge
                          variant={
                            pct > 95
                              ? "destructive"
                              : pct > 80
                                ? "secondary"
                                : "outline"
                          }
                          className="text-[10px] px-1.5 py-0"
                        >
                          {pct}%
                        </Badge>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${Math.min(pct, 100)}%`,
                          background: MODEL_COLORS[i % MODEL_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Top 10 Services — Ranked inline bars */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Top 10 Services by Cost
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="space-y-1.5">
              {costByService.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground w-4 text-right shrink-0">
                    {i + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ background: MODEL_COLORS[i % MODEL_COLORS.length] }}
                        />
                        <span className="text-xs text-foreground truncate">
                          {s.name}
                        </span>
                      </div>
                      <span className="text-xs font-medium text-foreground whitespace-nowrap ml-2">
                        {formatCurrency(s.cost)}
                      </span>
                    </div>
                    <div className="h-1 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(s.cost / maxServiceCost) * 100}%`,
                          background: MODEL_COLORS[i % MODEL_COLORS.length],
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROW 4: Cost Anomalies + Spend Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" />
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Cost Anomalies
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            {anomalies.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4 text-center">
                No anomalies detected
              </p>
            ) : (
              <div className="space-y-2">
                {anomalies.map((a, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-md border border-cloud-border bg-muted/30"
                  >
                    <div>
                      <p className="text-xs font-medium text-foreground">
                        {a.service}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {a.cloud} · {a.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-destructive">
                        {a.spike}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {a.amount} over baseline
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Spend Heatmap (Day × Time) */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Spend Heatmap (Day × Time)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-[10px] text-muted-foreground font-normal pb-1 text-left w-8" />
                    {heatmapHours.map((h) => (
                      <th
                        key={h}
                        className="text-[10px] text-muted-foreground font-normal pb-1 text-center px-0.5"
                      >
                        {h}:00
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {heatmapDays.map((day, di) => (
                    <tr key={day}>
                      <td className="text-[10px] text-muted-foreground pr-1.5 py-0.5">
                        {day}
                      </td>
                      {heatmapData[di].map((val, hi) => (
                        <td key={hi} className="p-0.5">
                          <div
                            className="rounded-sm h-6 w-full flex items-center justify-center"
                            style={{ background: getHeatColor(val) }}
                            title={`${day} ${heatmapHours[hi]}:00 — $${val}`}
                          >
                            <span
                              className="text-[9px] font-medium"
                              style={{ color: getHeatTextColor(val) }}
                            >
                              ${val}
                            </span>
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2 mt-2 justify-center">
              <span className="text-[10px] text-muted-foreground">Low</span>
              {[
                "hsl(var(--chart-7))",
                "hsl(var(--chart-6))",
                "hsl(var(--chart-5))",
                "hsl(var(--chart-3))",
                "hsl(var(--chart-1))",
              ].map((c, i) => (
                <div
                  key={i}
                  className="h-2 w-5 rounded-sm"
                  style={{ background: c }}
                />
              ))}
              <span className="text-[10px] text-muted-foreground">High</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ROW 5: Budget vs Actual */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Budget vs Actual by Business Unit
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <ChartContainer config={budgetChartConfig} className="h-48 w-full">
            <BarChart data={costByBusinessUnit} margin={{ bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="name"
                fontSize={10}
                className="fill-muted-foreground"
              />
              <YAxis
                fontSize={10}
                className="fill-muted-foreground"
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    formatter={(value) => formatCurrency(value as number)}
                  />
                }
              />
              <Bar
                dataKey="cost"
                name="Actual"
                fill="var(--color-cost)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="budget"
                name="Budget"
                fill="var(--color-budget)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
          <div className="flex items-center gap-4 mt-2 justify-center">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" /> Actual
            </div>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full bg-muted" /> Budget
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// --- KPI Card with optional sparkline ---
function KpiCard({
  icon,
  label,
  value,
  accent,
  sparkData,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
  sparkData?: number[];
}) {
  const colorMap: Record<string, string> = {
    primary: "text-primary",
    destructive: "text-destructive",
    success: "text-success",
  };

  const sparkPoints = sparkData
    ? sparkData
        .map((v, i) => {
          const min = Math.min(...sparkData);
          const max = Math.max(...sparkData);
          const range = max - min || 1;
          const x = (i / (sparkData.length - 1)) * 44 + 2;
          const y = 18 - ((v - min) / range) * 14;
          return `${x},${y}`;
        })
        .join(" ")
    : "";

  return (
    <Card className="border-cloud-border h-full">
      <CardContent className="p-3 flex flex-col h-full">
        <div className="flex items-center gap-1.5 mb-1">
          <span className={`${colorMap[accent] || "text-primary"} shrink-0`}>
            {icon}
          </span>
          <span className="text-[10px] text-muted-foreground uppercase leading-tight">
            {label}
          </span>
        </div>
        <div className="flex items-end justify-between mt-auto">
          <p
            className={`text-xl font-bold ${colorMap[accent] || "text-foreground"}`}
          >
            {value}
          </p>
          {sparkData && (
            <svg
              width="48"
              height="20"
              viewBox="0 0 48 20"
              className="opacity-50"
            >
              <polyline
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={sparkPoints}
                className={colorMap[accent] || "text-primary"}
              />
            </svg>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
