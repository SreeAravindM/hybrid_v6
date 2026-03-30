import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Server, Box, Cpu, HardDrive, DollarSign, Activity, AlertTriangle, CheckCircle2, Clock, Layers } from "lucide-react";
import { useState } from "react";
import { DateRangePicker } from "@/components/filters/DateRangePicker";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area, PieChart, Pie, Cell,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

/* ── Mock Data ── */
const clusters = [
  {
    name: "prod-aks-cluster", provider: "Azure", region: "East US", status: "Healthy",
    nodes: 5, pods: { running: 42, pending: 2, failed: 1 },
    cpu: { requested: 62, limit: 80, actual: 48 },
    memory: { requested: 55, limit: 75, actual: 41 },
    cost: 842, costTrend: -3.2,
    namespaces: 6, deployments: 12, services: 18,
  },
  {
    name: "dev-eks-cluster", provider: "AWS", region: "us-east-1", status: "Healthy",
    nodes: 3, pods: { running: 18, pending: 0, failed: 0 },
    cpu: { requested: 35, limit: 60, actual: 22 },
    memory: { requested: 42, limit: 65, actual: 28 },
    cost: 386, costTrend: 5.1,
    namespaces: 4, deployments: 6, services: 8,
  },
  {
    name: "staging-gke-cluster", provider: "GCP", region: "us-central1", status: "Warning",
    nodes: 2, pods: { running: 14, pending: 3, failed: 2 },
    cpu: { requested: 78, limit: 90, actual: 71 },
    memory: { requested: 68, limit: 85, actual: 62 },
    cost: 265, costTrend: 12.4,
    namespaces: 3, deployments: 5, services: 7,
  },
];

const totalNodes = clusters.reduce((s, c) => s + c.nodes, 0);
const totalPods = clusters.reduce((s, c) => s + c.pods.running + c.pods.pending + c.pods.failed, 0);
const totalRunning = clusters.reduce((s, c) => s + c.pods.running, 0);
const totalPending = clusters.reduce((s, c) => s + c.pods.pending, 0);
const totalFailed = clusters.reduce((s, c) => s + c.pods.failed, 0);
const totalCost = clusters.reduce((s, c) => s + c.cost, 0);
const totalNamespaces = clusters.reduce((s, c) => s + c.namespaces, 0);
// Potential savings: clusters running actual CPU < 50% of limit have right-sizing headroom
const potentialSavings = Math.round(
  clusters.reduce((s, c) => {
    const efficiency = c.cpu.actual / c.cpu.limit;
    if (efficiency < 0.5) return s + c.cost * 0.28;
    if (efficiency < 0.7) return s + c.cost * 0.12;
    return s + c.cost * 0.04;
  }, 0)
);

const costTrend = [
  { date: "Feb 18", cost: 38 }, { date: "Feb 20", cost: 42 }, { date: "Feb 22", cost: 55 },
  { date: "Feb 24", cost: 48 }, { date: "Feb 26", cost: 35 }, { date: "Feb 28", cost: 40 },
  { date: "Mar 02", cost: 32 }, { date: "Mar 04", cost: 28 }, { date: "Mar 06", cost: 45 },
  { date: "Mar 08", cost: 52 }, { date: "Mar 10", cost: 48 }, { date: "Mar 12", cost: 44 },
  { date: "Mar 14", cost: 50 }, { date: "Mar 16", cost: 42 }, { date: "Mar 18", cost: 46 },
];

const costByCluster = [
  { name: "prod-aks", cost: 842 },
  { name: "dev-eks", cost: 386 },
  { name: "staging-gke", cost: 265 },
];

const workloadBreakdown = [
  { type: "Deployments", count: 23 },
  { type: "StatefulSets", count: 5 },
  { type: "DaemonSets", count: 8 },
  { type: "Jobs", count: 12 },
  { type: "CronJobs", count: 6 },
];

const namespaceData = [
  { name: "app-prod", cluster: "prod-aks-cluster", pods: 18, cpu: 32, memory: 28, cost: "$310", status: "Healthy" },
  { name: "kube-system", cluster: "prod-aks-cluster", pods: 12, cpu: 18, memory: 15, cost: "$180", status: "Healthy" },
  { name: "monitoring", cluster: "prod-aks-cluster", pods: 6, cpu: 8, memory: 10, cost: "$95", status: "Healthy" },
  { name: "app-dev", cluster: "dev-eks-cluster", pods: 8, cpu: 15, memory: 18, cost: "$120", status: "Healthy" },
  { name: "data-pipeline", cluster: "dev-eks-cluster", pods: 5, cpu: 12, memory: 14, cost: "$88", status: "Healthy" },
  { name: "staging-app", cluster: "staging-gke-cluster", pods: 10, cpu: 42, memory: 35, cost: "$145", status: "Warning" },
  { name: "kube-system", cluster: "staging-gke-cluster", pods: 7, cpu: 22, memory: 18, cost: "$72", status: "Healthy" },
];

const nodeData = [
  { name: "node-01", cluster: "prod-aks-cluster", type: "Standard_D4s_v3", cpu: 52, memory: 48, pods: 12, cost: "$168" },
  { name: "node-02", cluster: "prod-aks-cluster", type: "Standard_D4s_v3", cpu: 68, memory: 55, pods: 15, cost: "$168" },
  { name: "node-03", cluster: "prod-aks-cluster", type: "Standard_D8s_v3", cpu: 45, memory: 38, pods: 18, cost: "$336" },
  { name: "node-01", cluster: "dev-eks-cluster", type: "m5.xlarge", cpu: 28, memory: 35, pods: 10, cost: "$140" },
  { name: "node-02", cluster: "dev-eks-cluster", type: "m5.xlarge", cpu: 42, memory: 48, pods: 8, cost: "$140" },
  { name: "node-01", cluster: "staging-gke-cluster", type: "e2-standard-4", cpu: 75, memory: 62, pods: 11, cost: "$132" },
  { name: "node-02", cluster: "staging-gke-cluster", type: "e2-standard-4", cpu: 68, memory: 58, pods: 8, cost: "$132" },
];

const podStatusPie = [
  { name: "Running", value: totalRunning },
  { name: "Pending", value: totalPending },
  { name: "Failed", value: totalFailed },
];

const costChartConfig: ChartConfig = {
  cost: { label: "Daily Cost", color: "hsl(var(--chart-2))" },
};

const clusterCostConfig: ChartConfig = {
  cost: { label: "Cost/Mo", color: "#3B82F6" },
};

const workloadConfig: ChartConfig = {
  count: { label: "Count", color: "hsl(var(--chart-3))" },
};

const PIE_COLORS = [
  "#3B82F6",
  "hsl(var(--chart-5))",
  "hsl(var(--destructive))",
];

/* ── Helpers ── */
function UtilBar({ value, label }: { value: number; label: string }) {
  const color = value > 70 ? "bg-warning" : value > 50 ? "bg-primary" : "bg-success";
  return (
    <div className="flex items-center gap-2 text-[11px]">
      <span className="w-14 text-muted-foreground shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="w-8 text-right font-medium text-foreground">{value}%</span>
    </div>
  );
}

function StatusDot({ status }: { status: string }) {
  if (status === "Healthy") return <span className="inline-block w-1.5 h-1.5 rounded-full bg-success" />;
  if (status === "Warning") return <span className="inline-block w-1.5 h-1.5 rounded-full bg-warning" />;
  return <span className="inline-block w-1.5 h-1.5 rounded-full bg-destructive" />;
}

export default function Kubernetes() {
  const [cloud, setCloud] = useState("all");
  const [cluster, setCluster] = useState("all");
  const [dateFrom, setDateFrom] = useState<Date>(new Date(2026, 1, 18));
  const [dateTo, setDateTo] = useState<Date>(new Date(2026, 2, 20));

  return (
    <div className="space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-lg font-semibold text-foreground">Kubernetes</h1>
        <div className="flex items-center gap-2 flex-wrap">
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
          <Select value={cluster} onValueChange={setCluster}>
            <SelectTrigger className="w-36 h-7 text-xs border-cloud-border"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clusters</SelectItem>
              {clusters.map(c => <SelectItem key={c.name} value={c.name}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
        {[
          { icon: DollarSign, label: "TOTAL COST/MO",    value: `$${totalCost.toLocaleString()}`,         sub: "combined cluster spend",                                            subColor: "text-muted-foreground", valColor: "text-foreground" },
          { icon: Activity,   label: "POTENTIAL SAVINGS", value: `$${potentialSavings.toLocaleString()}`, sub: "via right-sizing",                                                  subColor: "text-success",         valColor: "text-success" },
          { icon: Layers,     label: "CLUSTERS",          value: clusters.length.toString(),              sub: `${clusters.filter(c => c.status === "Healthy").length} healthy`,   subColor: "text-success",         valColor: "text-foreground" },
          { icon: Server,     label: "NODES",             value: totalNodes.toString(),                   sub: "across all clusters",                                               subColor: "text-muted-foreground", valColor: "text-foreground" },
          { icon: Box,        label: "PODS",              value: `${totalRunning}/${totalPods}`,          sub: `${totalFailed} failed · ${totalPending} pending`,                   subColor: totalFailed > 0 ? "text-destructive" : "text-muted-foreground", valColor: "text-foreground" },
          { icon: HardDrive,  label: "NAMESPACES",        value: totalNamespaces.toString(),              sub: `avg ${Math.round(totalNamespaces / clusters.length)} per cluster`,  subColor: "text-muted-foreground", valColor: "text-foreground" },
        ].map((kpi) => (
          <Card key={kpi.label} className="border-cloud-border">
            <CardContent className="p-3 flex items-start gap-2">
              <kpi.icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-tight">{kpi.label}</p>
                <p className={`text-base font-bold leading-tight mt-0.5 ${kpi.valColor}`}>{kpi.value}</p>
                {kpi.sub && <p className={`text-[10px] ${kpi.subColor}`}>{kpi.sub}</p>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Row 1: Cost Trend + Cost by Cluster ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="border-cloud-border lg:col-span-2">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Daily Cost Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <ChartContainer config={costChartConfig} className="h-36 w-full">
              <AreaChart data={costTrend}>
                <defs>
                  <linearGradient id="costGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" fontSize={9} className="fill-muted-foreground" tickLine={false} axisLine={false} />
                <YAxis fontSize={9} className="fill-muted-foreground" tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="cost" stroke="hsl(var(--chart-2))" fill="url(#costGrad)" strokeWidth={1.5} />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Cost by Cluster</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <ChartContainer config={clusterCostConfig} className="h-36 w-full">
              <BarChart data={costByCluster} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" horizontal={false} />
                <XAxis type="number" fontSize={9} className="fill-muted-foreground" tickLine={false} axisLine={false} tickFormatter={v => `$${v}`} />
                <YAxis type="category" dataKey="name" fontSize={9} className="fill-muted-foreground" tickLine={false} axisLine={false} width={70} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="cost" fill="#3B82F6" radius={[0, 3, 3, 0]} barSize={14} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* ── Row 2: Cluster Overview + Pod Status ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <Card className="border-cloud-border lg:col-span-2">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Top 3 Cluster Overview</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <div className="space-y-3">
              {clusters.map(c => (
                <div key={c.name} className="rounded-md border border-cloud-border p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <StatusDot status={c.status} />
                      <span className="text-xs font-medium text-foreground">{c.name}</span>
                      <Badge variant="outline" className="text-[10px] h-4 px-1.5">{c.provider}</Badge>
                      <span className="text-[10px] text-muted-foreground">{c.region}</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                      <span>{c.nodes} nodes</span>
                      <span>{c.pods.running + c.pods.pending + c.pods.failed} pods</span>
                      <span>{c.namespaces} ns</span>
                      <span className="font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">${c.cost}/mo</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                    <UtilBar value={c.cpu.actual} label="CPU" />
                    <UtilBar value={c.memory.actual} label="Memory" />
                    <UtilBar value={c.cpu.requested} label="CPU Req" />
                    <UtilBar value={c.memory.requested} label="Mem Req" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-3">
          <Card className="border-cloud-border flex-1">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Pod Status</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3 flex items-center justify-center">
              <ChartContainer config={{ running: { label: "Running", color: "#3B82F6" }, pending: { label: "Pending", color: "hsl(var(--chart-5))" }, failed: { label: "Failed", color: "hsl(var(--destructive))" } }} className="h-[120px] w-[120px]">
                <PieChart>
                  <Pie data={podStatusPie} cx="50%" cy="50%" innerRadius={30} outerRadius={50} dataKey="value" stroke="none">
                    {podStatusPie.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ChartContainer>
              <div className="ml-4 space-y-1.5 text-[11px]">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3 w-3 text-primary" />
                  <span className="text-muted-foreground">Running</span>
                  <span className="font-bold text-foreground ml-auto">{totalRunning}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">Pending</span>
                  <span className="font-bold text-foreground ml-auto">{totalPending}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <AlertTriangle className="h-3 w-3 text-destructive" />
                  <span className="text-muted-foreground">Failed</span>
                  <span className="font-bold text-foreground ml-auto">{totalFailed}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-cloud-border flex-1">
            <CardHeader className="pb-1 pt-3 px-4">
              <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Workloads</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-3">
              <div className="space-y-1.5">
                {workloadBreakdown.map(w => (
                  <div key={w.type} className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">{w.type}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${(w.count / 23) * 100}%` }} />
                      </div>
                      <span className="font-medium text-foreground w-5 text-right">{w.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Row 3: Tabs — Namespaces / Nodes ── */}
      <Card className="border-cloud-border">
        <CardContent className="p-4">
          <Tabs defaultValue="namespaces">
            <TabsList>
              <TabsTrigger value="namespaces">Namespaces</TabsTrigger>
              <TabsTrigger value="nodes">Nodes</TabsTrigger>
            </TabsList>

            <TabsContent value="namespaces">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50">
                      {["Namespace", "Cluster", "Pods", "CPU %", "Memory %", "Cost/Mo", "Status"].map(h => (
                        <th key={h} className="py-2 px-3 text-[10px] uppercase tracking-wide font-medium text-muted-foreground text-left first:rounded-tl last:rounded-tr">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {namespaceData.map((ns, i) => (
                      <tr key={i} className="border-b border-cloud-border last:border-0">
                        <td className="py-2 px-3 font-medium text-foreground">{ns.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{ns.cluster}</td>
                        <td className="py-2 px-3">{ns.pods}</td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${ns.cpu > 40 ? "bg-warning" : "bg-primary"}`} style={{ width: `${ns.cpu}%` }} />
                            </div>
                            <span>{ns.cpu}%</span>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${ns.memory > 30 ? "bg-warning" : "bg-primary"}`} style={{ width: `${ns.memory}%` }} />
                            </div>
                            <span>{ns.memory}%</span>
                          </div>
                        </td>
                        <td className="py-2 px-3">{ns.cost}</td>
                        <td className="py-2 px-3"><span className="flex items-center gap-1"><StatusDot status={ns.status} />{ns.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            <TabsContent value="nodes">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-muted/50">
                      {["Node", "Cluster", "Instance Type", "CPU %", "Memory %", "Pods", "Cost/Mo"].map(h => (
                        <th key={h} className="py-2 px-3 text-[10px] uppercase tracking-wide font-medium text-muted-foreground text-left first:rounded-tl last:rounded-tr">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {nodeData.map((n, i) => (
                      <tr key={i} className="border-b border-cloud-border last:border-0">
                        <td className="py-2 px-3 font-medium text-foreground">{n.name}</td>
                        <td className="py-2 px-3 text-muted-foreground">{n.cluster}</td>
                        <td className="py-2 px-3"><Badge variant="outline" className="text-[10px] h-4 px-1.5 font-mono">{n.type}</Badge></td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${n.cpu > 60 ? "bg-warning" : "bg-primary"}`} style={{ width: `${n.cpu}%` }} />
                            </div>
                            <span>{n.cpu}%</span>
                          </div>
                        </td>
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-1.5">
                            <div className="w-12 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${n.memory > 50 ? "bg-warning" : "bg-primary"}`} style={{ width: `${n.memory}%` }} />
                            </div>
                            <span>{n.memory}%</span>
                          </div>
                        </td>
                        <td className="py-2 px-3">{n.pods}</td>
                        <td className="py-2 px-3">{n.cost}</td>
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
