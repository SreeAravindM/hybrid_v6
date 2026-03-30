import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Info, Download, TrendingDown, TrendingUp, DollarSign, Layers, AlertTriangle, ChevronRight, Cloud } from "lucide-react";
import { CloudBadge } from "@/components/common/CloudBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { DateRangePicker } from "@/components/filters/DateRangePicker";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Progress } from "@/components/ui/progress";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

/* ── chart configs ── */
const cloudChartConfig: ChartConfig = {
  azure: { label: "Azure", color: "hsl(var(--chart-1))" },
  aws: { label: "AWS", color: "hsl(var(--chart-3))" },
  gcp: { label: "GCP", color: "hsl(var(--chart-5))" },
};

const cloudSplitConfig: ChartConfig = {
  Azure: { label: "Azure", color: "#3B82F6" },
  AWS: { label: "AWS", color: "#93C5FD" },
  GCP: { label: "GCP", color: "#BFDBFE" },
};

const serviceConfig: ChartConfig = {
  Compute: { label: "Compute", color: "hsl(var(--chart-1))" },
  Storage: { label: "Storage", color: "hsl(var(--chart-2))" },
  Databases: { label: "Databases", color: "hsl(var(--chart-3))" },
  Networking: { label: "Networking", color: "hsl(var(--chart-4))" },
  "Containers / K8s": { label: "Containers", color: "hsl(var(--chart-5))" },
  "AI / ML": { label: "AI / ML", color: "hsl(var(--chart-6))" },
  Other: { label: "Other", color: "hsl(var(--chart-7))" },
};

const envBarConfig: ChartConfig = {
  azure: { label: "Azure", color: "hsl(var(--chart-1))" },
  aws: { label: "AWS", color: "hsl(var(--chart-3))" },
  gcp: { label: "GCP", color: "hsl(var(--chart-5))" },
};

const serviceBarConfig: ChartConfig = {
  cost: { label: "Cost", color: "hsl(var(--chart-2))" },
};

const tagBarConfig: ChartConfig = {
  size: { label: "Cost", color: "hsl(var(--chart-2))" },
};

const serviceCategoryDonutConfig: ChartConfig = {
  cost: { label: "Cost", color: "hsl(var(--chart-2))" },
};

/* ── color constants ── */
const CLOUD_COLORS: Record<string, string> = {
  Azure: "hsl(var(--chart-1))",
  AWS: "hsl(var(--chart-3))",
  GCP: "hsl(var(--chart-5))",
};

const DONUT_COLORS = ["#3B82F6", "#93C5FD", "#BFDBFE"];

const SERVICE_COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))", "hsl(var(--chart-7))",
];

/* ── mock data ── */
const kpis = [
  { label: "Total Spend (MTD)", value: "$284,580", change: "+6.4%", up: true, icon: DollarSign, accent: "primary" },
  { label: "Last Month", value: "$267,200", change: "", up: false, icon: DollarSign, accent: "primary" },
  { label: "Forecast (EOM)", value: "$312,400", change: "+9.8%", up: true, icon: TrendingUp, accent: "primary" },
  { label: "Savings Identified", value: "$42,320", change: "", up: false, icon: TrendingDown, accent: "success" },
  { label: "Budget Remaining", value: "$87,420", change: "77% used", up: false, icon: Layers, accent: "primary" },
  { label: "Cost Anomalies", value: "5", change: "This week", up: true, icon: AlertTriangle, accent: "destructive" },
];

const dailySpend = Array.from({ length: 28 }, (_, i) => ({
  day: `${i + 1}`,
  azure: Math.round(1800 + Math.random() * 1400),
  aws: Math.round(1400 + Math.random() * 1200),
  gcp: Math.round(600 + Math.random() * 800),
  budget: 6000,
}));

const cloudSplit = [
  { name: "Azure", cost: 124580, pct: 44 },
  { name: "AWS", cost: 98400, pct: 35 },
  { name: "GCP", cost: 61600, pct: 21 },
];

const serviceBreakdown = [
  { name: "Compute", cost: 96200, pct: 34 },
  { name: "Storage", cost: 54100, pct: 19 },
  { name: "Databases", cost: 42600, pct: 15 },
  { name: "Networking", cost: 31200, pct: 11 },
  { name: "Containers / K8s", cost: 25400, pct: 9 },
  { name: "AI / ML", cost: 19800, pct: 7 },
  { name: "Other", cost: 15280, pct: 5 },
];

const accountBudgets = [
  { name: "Azure – Production", cloud: "Azure", cost: 68400, budget: 80000 },
  { name: "AWS – Production", cloud: "AWS", cost: 52800, budget: 60000 },
  { name: "Azure – Dev/Test", cloud: "Azure", cost: 28200, budget: 35000 },
  { name: "GCP – Analytics", cloud: "GCP", cost: 34600, budget: 40000 },
  { name: "AWS – Staging", cloud: "AWS", cost: 22100, budget: 30000 },
  { name: "GCP – ML Platform", cloud: "GCP", cost: 27000, budget: 30000 },
  { name: "Azure – Shared Infra", cloud: "Azure", cost: 18600, budget: 25000 },
  { name: "AWS – Data Lake", cloud: "AWS", cost: 23500, budget: 28000 },
];

const envCosts = [
  { name: "Production", cost: 156200, pct: 55, azure: 72400, aws: 52800, gcp: 31000 },
  { name: "Staging", cost: 48300, pct: 17, azure: 18200, aws: 22100, gcp: 8000 },
  { name: "Development", cost: 45600, pct: 16, azure: 16800, aws: 12500, gcp: 16300 },
  { name: "Shared / Infra", cost: 34480, pct: 12, azure: 17180, aws: 11000, gcp: 6300 },
];

const tagBreakdown = [
  { name: "team:platform", size: 68200, lastMonth: 62100, resources: 142 },
  { name: "team:data", size: 52400, lastMonth: 48900, resources: 98 },
  { name: "team:frontend", size: 38900, lastMonth: 41200, resources: 76 },
  { name: "team:ml", size: 34200, lastMonth: 28400, resources: 54 },
  { name: "team:devops", size: 28600, lastMonth: 27100, resources: 88 },
  { name: "team:security", size: 18400, lastMonth: 19200, resources: 45 },
  { name: "untagged", size: 22800, lastMonth: 26400, resources: 63 },
];

const envTrends = [
  { env: "Production", current: 156200, previous: 148600, trend: "up" },
  { env: "Staging", current: 48300, previous: 52100, trend: "down" },
  { env: "Development", current: 45600, previous: 42800, trend: "up" },
  { env: "Shared / Infra", current: 34480, previous: 33900, trend: "up" },
];

const optimizations = [
  { title: "Right-size 12 underutilized VMs", savings: 4200, cloud: "Azure", impact: "high" },
  { title: "Delete 8 unattached disks", savings: 1800, cloud: "Azure", impact: "medium" },
  { title: "Convert 3 RDS instances to Reserved", savings: 6400, cloud: "AWS", impact: "high" },
  { title: "Migrate S3 Infrequent Access", savings: 2100, cloud: "AWS", impact: "medium" },
  { title: "Scale down idle GKE node pools", savings: 3600, cloud: "GCP", impact: "high" },
];

const tagPolicies = [
  { rule: "All resources must have 'team' tag", compliance: 91, status: "warning" },
  { rule: "All resources must have 'env' tag", compliance: 96, status: "good" },
  { rule: "All resources must have 'cost-center' tag", compliance: 72, status: "critical" },
  { rule: "All resources must have 'owner' tag", compliance: 84, status: "warning" },
];

const topServicesByCloud = [
  { service: "EC2 Instances", cloud: "AWS", cost: 32400 },
  { service: "Azure VMs", cloud: "Azure", cost: 28600 },
  { service: "BigQuery", cloud: "GCP", cost: 18200 },
  { service: "S3 Storage", cloud: "AWS", cost: 16800 },
  { service: "Azure SQL", cloud: "Azure", cost: 15400 },
  { service: "GKE Clusters", cloud: "GCP", cost: 14200 },
  { service: "RDS Databases", cloud: "AWS", cost: 13600 },
  { service: "Azure AKS", cloud: "Azure", cost: 12800 },
  { service: "CloudRun", cloud: "GCP", cost: 11400 },
  { service: "Lambda", cloud: "AWS", cost: 9800 },
];

const anomalies = [
  { resource: "ec2-ml-gpu-cluster", cloud: "AWS", spike: "$4,200 → $14,800", date: "Mar 7", severity: "high" },
  { resource: "azure-storage-logs", cloud: "Azure", spike: "$380 → $2,420", date: "Mar 5", severity: "medium" },
  { resource: "gke-prod-cluster", cloud: "GCP", spike: "$2,100 → $5,600", date: "Mar 8", severity: "medium" },
  { resource: "rds-analytics-db", cloud: "AWS", spike: "$1,800 → $4,200", date: "Mar 6", severity: "high" },
  { resource: "azure-aks-prod", cloud: "Azure", spike: "$3,100 → $5,100", date: "Mar 9", severity: "low" },
];

const TAG_COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))", "hsl(var(--chart-7))"
];


export default function CostSummary() {
  const [cloud, setCloud] = useState("all");
  const [showAllTags, setShowAllTags] = useState(false);
  const [dateFrom, setDateFrom] = useState<Date>(new Date(2026, 1, 18));
  const [dateTo, setDateTo] = useState<Date>(new Date(2026, 2, 20));

  return (
    <div className="space-y-5">
      {/* Header */}
      <PageHeader
        title="Cost Summary"
        subtitle="Multi-cloud cost intelligence — Azure · AWS · GCP"
        actions={
          <>
            <DateRangePicker dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={setDateFrom} onDateToChange={setDateTo} />
            <Select value={cloud} onValueChange={setCloud}>
              <SelectTrigger className="w-28 h-7 text-xs border-cloud-border"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clouds</SelectItem>
                <SelectItem value="azure">Azure</SelectItem>
                <SelectItem value="aws">AWS</SelectItem>
                <SelectItem value="gcp">GCP</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" className="h-7 text-xs">
              <Download className="h-3 w-3 mr-1" /> Export
            </Button>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {kpis.map((k) => {
          const colorMap: Record<string, string> = {
            primary: "text-primary",
            destructive: "text-destructive",
            success: "text-success",
          };
          const accentClass = colorMap[k.accent] || "text-primary";
          return (
            <Card key={k.label} className="border-cloud-border h-full">
              <CardContent className="p-3 flex flex-col h-full">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`${accentClass} shrink-0`}><k.icon className="h-4 w-4" /></span>
                  <span className="text-[10px] text-muted-foreground uppercase leading-tight">{k.label}</span>
                </div>
                <div className="mt-auto">
                  <p className={`text-xl font-bold ${accentClass}`}>{k.value}</p>
                  <p className={`text-[10px] font-medium ${k.change ? (k.up ? "text-destructive" : "text-success") : "text-transparent"}`}>
                    {k.change || "\u00A0"}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Daily Spend stacked by cloud provider */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Daily Spend by Cloud Provider</CardTitle>
        </CardHeader>
        <CardContent>
          <ChartContainer config={cloudChartConfig} className="h-56 w-full">
            <AreaChart data={dailySpend}>
              <defs>
                <linearGradient id="azureGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-azure)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--color-azure)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="awsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-aws)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--color-aws)" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="gcpGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-gcp)" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="var(--color-gcp)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="day" fontSize={10} className="fill-muted-foreground" />
              <YAxis fontSize={10} className="fill-muted-foreground" tickFormatter={(v) => `$${v / 1000}k`} />
              <ChartTooltip content={<ChartTooltipContent formatter={(v) => `$${(v as number).toLocaleString()}`} />} />
              <Area type="monotone" dataKey="azure" stackId="1" stroke="var(--color-azure)" fill="url(#azureGrad)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="aws" stackId="1" stroke="var(--color-aws)" fill="url(#awsGrad)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="gcp" stackId="1" stroke="var(--color-gcp)" fill="url(#gcpGrad)" strokeWidth={1.5} />
            </AreaChart>
          </ChartContainer>
          <div className="flex items-center gap-4 mt-2 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1"><span className="h-2 w-4 rounded inline-block" style={{ background: "hsl(var(--chart-1))" }} /> Azure</span>
            <span className="flex items-center gap-1"><span className="h-2 w-4 rounded inline-block" style={{ background: "hsl(var(--chart-3))" }} /> AWS</span>
            <span className="flex items-center gap-1"><span className="h-2 w-4 rounded inline-block" style={{ background: "hsl(var(--chart-5))" }} /> GCP</span>
          </div>
        </CardContent>
      </Card>

      {/* Cloud split donut + Service category donut */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Cloud Provider Split */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              <Cloud className="h-3.5 w-3.5 text-muted-foreground" /> Spend by Cloud Provider
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <ChartContainer config={cloudSplitConfig} className="h-40 w-40 flex-shrink-0">
                <PieChart>
                  <Pie data={cloudSplit} dataKey="cost" nameKey="name" cx="50%" cy="50%"
                    innerRadius={38} outerRadius={65} paddingAngle={3}>
                    {cloudSplit.map((_, i) => <Cell key={i} fill={DONUT_COLORS[i]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent formatter={(v) => `$${(v as number).toLocaleString()}`} />} />
                </PieChart>
              </ChartContainer>
              <div className="flex-1 space-y-3">
                {cloudSplit.map((s, i) => (
                  <div key={s.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm" style={{ background: DONUT_COLORS[i] }} />
                        <span className="text-foreground font-medium">{s.name}</span>
                      </div>
                      <span className="font-semibold text-foreground">${(s.cost / 1000).toFixed(1)}k</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full transition-all" style={{ width: `${s.pct}%`, background: DONUT_COLORS[i] }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-8">{s.pct}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service Category Donut */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              Cost by Service Category <Info className="h-3 w-3 text-muted-foreground" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <ChartContainer config={serviceCategoryDonutConfig} className="h-40 w-40 flex-shrink-0">
                <PieChart>
                  <Pie data={serviceBreakdown} dataKey="cost" nameKey="name" cx="50%" cy="50%"
                    innerRadius={38} outerRadius={65} paddingAngle={2}>
                    {serviceBreakdown.map((_, i) => <Cell key={i} fill={SERVICE_COLORS[i]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent formatter={(v) => `$${(v as number).toLocaleString()}`} />} />
                </PieChart>
              </ChartContainer>
              <div className="flex-1 space-y-1.5">
                {serviceBreakdown.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: SERVICE_COLORS[i] }} />
                      <span className="text-foreground">{s.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground">{s.pct}%</span>
                      <span className="font-medium text-foreground w-16 text-right">${(s.cost / 1000).toFixed(1)}k</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 3: Cloud Account Budget Utilization + Month-over-Month Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Cloud Account Budget Utilization</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {accountBudgets.map((a) => {
              const pct = Math.round((a.cost / a.budget) * 100);
              return (
                <div key={a.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <div className="flex items-center gap-2">
                      <CloudBadge cloud={a.cloud} />
                      <span className="text-foreground font-medium">{a.name}</span>
                    </div>
                    <span className="text-muted-foreground">
                      ${(a.cost / 1000).toFixed(1)}k / ${(a.budget / 1000).toFixed(0)}k
                      <span className={`ml-2 font-semibold ${pct > 85 ? "text-destructive" : pct > 70 ? "text-warning" : "text-success"}`}>
                        {pct}%
                      </span>
                    </span>
                  </div>
                  <Progress value={pct} className="h-1.5 [&>div]:bg-[#93C5FD]" />
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Month-over-Month Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {envTrends.map((t) => {
                const changePct = (((t.current - t.previous) / t.previous) * 100).toFixed(1);
                const isUp = t.current > t.previous;
                return (
                  <div key={t.env} className="flex items-center justify-between py-2 px-3 rounded-lg bg-muted/30 border border-cloud-border">
                    <span className="text-xs font-medium text-foreground">{t.env}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-muted-foreground">${(t.previous / 1000).toFixed(1)}k → ${(t.current / 1000).toFixed(1)}k</span>
                      <span className={`text-xs font-semibold flex items-center gap-0.5 ${isUp ? "text-destructive" : "text-success"}`}>
                        {isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {isUp ? "+" : ""}{changePct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 4: Fastest Growing Services + Untagged Resources by Cloud */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 text-warning" /> Fastest Growing Services
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {[
                { service: "BigQuery", cloud: "GCP", growth: "+34%", cost: 18200 },
                { service: "Lambda", cloud: "AWS", growth: "+28%", cost: 9800 },
                { service: "Azure AKS", cloud: "Azure", growth: "+22%", cost: 12800 },
                { service: "GKE Clusters", cloud: "GCP", growth: "+19%", cost: 14200 },
                { service: "RDS Databases", cloud: "AWS", growth: "+15%", cost: 13600 },
              ].map((s) => (
                <div key={s.service} className="flex items-center justify-between py-2 px-3 rounded-lg border border-cloud-border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-foreground">{s.service}</span>
                    <CloudBadge cloud={s.cloud} />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground">${(s.cost / 1000).toFixed(1)}k</span>
                    <span className="text-xs font-bold text-destructive">{s.growth}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-1">
              <AlertTriangle className="h-3.5 w-3.5 text-destructive" /> Untagged Resources by Cloud
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { cloud: "Azure", count: 28, cost: 9800 },
                { cloud: "AWS", count: 22, cost: 8200 },
                { cloud: "GCP", count: 13, cost: 4800 },
              ].map((u) => (
                <div key={u.cloud} className="flex items-center justify-between py-2.5 px-3 rounded-lg border border-cloud-border hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-2">
                    <CloudBadge cloud={u.cloud} />
                    <span className="text-xs text-foreground">{u.count} resources</span>
                  </div>
                  <span className="text-xs font-bold text-destructive">${(u.cost / 1000).toFixed(1)}k/mo</span>
                </div>
              ))}
              <div className="pt-2 border-t border-cloud-border">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Total untagged</span>
                  <span className="font-bold text-destructive">63 resources · $22.8k/mo</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
