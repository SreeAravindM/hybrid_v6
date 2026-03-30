import { useState } from "react";
import { cn } from "@/lib/utils";
import { PaginatedTable } from "@/components/tables/PaginatedTable";
import { DateRangePicker } from "@/components/filters/DateRangePicker";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Info, Activity, Users, Layers, AlertTriangle,
  Zap, TrendingUp, Clock, BarChart3, Database, HardDrive,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  BarChart, Bar, PieChart, Pie, Cell,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

/* ══════════════════════════════════════════════════
   MOCK DATA
   ══════════════════════════════════════════════════ */

const capacityInfo = {
  name: "cadifabric",
  sku: "F64",
  totalCU: 64,
  region: "East US",
  usedPct: 72,
  peakPct: 94,
  avgPct: 58,
};

const cuTrendData = [
  { date: "Feb 10", cu: 780, capacity: 1200 }, { date: "Feb 12", cu: 820, capacity: 1200 },
  { date: "Feb 14", cu: 860, capacity: 1200 }, { date: "Feb 16", cu: 910, capacity: 1200 },
  { date: "Feb 18", cu: 880, capacity: 1200 }, { date: "Feb 20", cu: 950, capacity: 1200 },
  { date: "Feb 22", cu: 1020, capacity: 1200 }, { date: "Feb 24", cu: 980, capacity: 1200 },
  { date: "Feb 26", cu: 1100, capacity: 1200 }, { date: "Feb 28", cu: 1180, capacity: 1200 },
  { date: "Mar 2", cu: 1250, capacity: 1200 }, { date: "Mar 4", cu: 1320, capacity: 1200 },
  { date: "Mar 6", cu: 1380, capacity: 1200 }, { date: "Mar 8", cu: 1450, capacity: 1200 },
  { date: "Mar 9", cu: 1520, capacity: 1200 },
];

const pieData = [
  { name: "Notebook", value: 34, cu: 2226.60, cost: 445.32 },
  { name: "Pipeline", value: 27, cu: 1798.30, cost: 359.66 },
  { name: "Dataflow", value: 18, cu: 1836.52, cost: 367.30 },
  { name: "SQL", value: 7, cu: 445.20, cost: 89.04 },
  { name: "Lakehouse", value: 5, cu: 1105.45, cost: 221.09 },
  { name: "Other", value: 9, cu: 1224.10, cost: 244.82 },
];

const topWorkspaces = [
  { name: "Data Engineering Hub", cu: 3210.88, ops: 18, users: 9, pct: 100 },
  { name: "Microsoft Fabric Capacity Metrics", cu: 2304.02, ops: 4, users: 3, pct: 72 },
  { name: "Customer 360", cu: 2100.75, ops: 14, users: 8, pct: 65 },
  { name: "Sales Analytics Workspace", cu: 1856.45, ops: 12, users: 7, pct: 58 },
  { name: "Supply Chain Ops", cu: 1580.22, ops: 10, users: 6, pct: 49 },
  { name: "ML & AI Experiments", cu: 1122.60, ops: 8, users: 5, pct: 35 },
  { name: "Finance Reporting", cu: 945.30, ops: 6, users: 4, pct: 29 },
  { name: "DevOps Monitoring", cu: 890.40, ops: 7, users: 4, pct: 28 },
  { name: "Data Quality Hub", cu: 734.55, ops: 9, users: 5, pct: 23 },
  { name: "Marketing Insights", cu: 678.15, ops: 3, users: 2, pct: 21 },
  { name: "Executive Dashboards", cu: 560.10, ops: 2, users: 3, pct: 17 },
  { name: "HR Analytics", cu: 412.90, ops: 5, users: 3, pct: 13 },
];

const topUsers = [
  { user: "ravi.sharma@amadisglobal.com", cu: 2560.35, ops: 9 },
  { user: "priya.patel@amadisglobal.com", cu: 2340.15, ops: 8 },
  { user: "lisa.wang@amadisglobal.com", cu: 2100.55, ops: 7 },
  { user: "sarah.chen@amadisglobal.com", cu: 1820.45, ops: 5 },
  { user: "anna.mueller@amadisglobal.com", cu: 1678.90, ops: 6 },
  { user: "RajKumark@amadisglobal.com", cu: 1434.10, ops: 1 },
  { user: "david.kim@amadisglobal.com", cu: 1105.80, ops: 4 },
  { user: "mike.johnson@amadisglobal.com", cu: 956.30, ops: 3 },
  { user: "carlos.garcia@amadisglobal.com", cu: 890.40, ops: 3 },
  { user: "0daecceb-6d2f-48ea-a2bc-98f263af7e57", cu: 611.97, ops: 2 },
  { user: "james.wilson@amadisglobal.com", cu: 445.20, ops: 2 },
  { user: "emma.brown@amadisglobal.com", cu: 320.80, ops: 1 },
];

const throttlingData = [
  { fabricName: "cadifabric", workspace: "Microsoft Fabric Capacity Metrics", status: "Failure", userEmail: "0daecceb-6d2f-48ea-a2bc-98f263af7e57", itemName: "Notebook_2", operationName: "Notebook Scheduled Run", operationCount: 1 },
  { fabricName: "cadifabric", workspace: "Sales Analytics Workspace", status: "Throttled", userEmail: "sarah.chen@amadisglobal.com", itemName: "Pipeline_Sales", operationName: "Pipeline Run", operationCount: 3 },
  { fabricName: "cadifabric", workspace: "Data Engineering Hub", status: "Failure", userEmail: "mike.johnson@amadisglobal.com", itemName: "Notebook_ETL", operationName: "Notebook Run", operationCount: 2 },
  { fabricName: "prodfabric", workspace: "Customer 360", status: "Delayed", userEmail: "priya.patel@amadisglobal.com", itemName: "Dataflow_Customer", operationName: "Dataflow Gen2", operationCount: 5 },
  { fabricName: "prodfabric", workspace: "ML & AI Experiments", status: "Failure", userEmail: "david.kim@amadisglobal.com", itemName: "Model_Training", operationName: "Notebook Scheduled Run", operationCount: 1 },
  { fabricName: "cadifabric", workspace: "Supply Chain Ops", status: "Throttled", userEmail: "carlos.garcia@amadisglobal.com", itemName: "Pipeline_Supply", operationName: "Pipeline Run", operationCount: 4 },
  { fabricName: "prodfabric", workspace: "Finance Reporting", status: "Failure", userEmail: "anna.mueller@amadisglobal.com", itemName: "Report_Monthly", operationName: "Report Render", operationCount: 2 },
  { fabricName: "cadifabric", workspace: "DevOps Monitoring", status: "Delayed", userEmail: "james.wilson@amadisglobal.com", itemName: "KQL_Alerts", operationName: "KQL Query", operationCount: 6 },
];

const storageByType = [
  { type: "Lakehouse", storage: 248.5, queries: 1240, cost: 186.40, pct: 38 },
  { type: "Warehouse", storage: 182.3, queries: 3560, cost: 312.80, pct: 28 },
  { type: "KQL Database", storage: 94.7, queries: 890, cost: 72.50, pct: 14 },
  { type: "Eventhouse", storage: 68.2, queries: 420, cost: 54.30, pct: 10 },
  { type: "SQL Database", storage: 42.1, queries: 1120, cost: 98.60, pct: 6 },
  { type: "Mirrored DB", storage: 22.8, queries: 210, cost: 18.40, pct: 4 },
];

const totalStorageGB = storageByType.reduce((s, r) => s + r.storage, 0);
const totalQueries = storageByType.reduce((s, r) => s + r.queries, 0);
const totalStorageCost = storageByType.reduce((s, r) => s + r.cost, 0);

const STORAGE_COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))",
];

const dataSources = ["patneraccont", "amadis-prod", "cadifabric-acct"];

const cuChartConfig: ChartConfig = {
  cu: { label: "CU Used", color: "hsl(var(--chart-2))" },
  capacity: { label: "Capacity", color: "hsl(var(--chart-5))" },
};

const pieChartConfig: ChartConfig = {
  Notebook: { label: "Notebook", color: "hsl(var(--chart-1))" },
  Pipeline: { label: "Pipeline", color: "hsl(var(--chart-2))" },
  Dataflow: { label: "Dataflow", color: "hsl(var(--chart-3))" },
  SQL: { label: "SQL", color: "hsl(var(--chart-4))" },
  Lakehouse: { label: "Lakehouse", color: "hsl(var(--chart-5))" },
  Other: { label: "Other", color: "hsl(var(--chart-6))" },
};

const PIE_COLORS = [
  "hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))",
  "hsl(var(--chart-4))", "hsl(var(--chart-5))", "hsl(var(--chart-6))",
];

/* ══════════════════════════════════════════════════
   COMPONENTS
   ══════════════════════════════════════════════════ */

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Failure: "border-destructive/30 text-destructive bg-destructive/5",
    Throttled: "border-warning/30 text-warning bg-warning/5",
    Delayed: "border-muted-foreground/30 text-muted-foreground bg-muted/40",
  };
  return (
    <Badge variant="outline" className={`text-[10px] font-medium ${map[status] || ""}`}>
      {status}
    </Badge>
  );
}

/* ══════════════════════════════════════════════════
   MAIN
   ══════════════════════════════════════════════════ */

export default function Fabric() {
  const [dataSource, setDataSource] = useState(dataSources[0]);
  const [dateFrom, setDateFrom] = useState<Date>(new Date("2026-02-10"));
  const [dateTo, setDateTo] = useState<Date>(new Date("2026-03-09"));

  const totalCU = topWorkspaces.reduce((s, w) => s + w.cu, 0);
  const totalOps = topWorkspaces.reduce((s, w) => s + w.ops, 0);
  const totalUsers = topWorkspaces.reduce((s, w) => s + w.users, 0);
  const maxUserCU = topUsers[0]?.cu || 1;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-1.5">
          Microsoft Fabric <Info className="h-4 w-4 text-muted-foreground" />
        </h1>
        <div className="flex items-center gap-3 flex-wrap">
          <DateRangePicker dateFrom={dateFrom} dateTo={dateTo} onDateFromChange={setDateFrom} onDateToChange={setDateTo} />
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Data source</span>
            <Select value={dataSource} onValueChange={setDataSource}>
              <SelectTrigger className="h-7 text-xs w-[160px] bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {dataSources.map(ds => <SelectItem key={ds} value={ds} className="text-xs">{ds}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-5 gap-3">
        {[
          { label: "Total CU Consumed", value: totalCU.toLocaleString(undefined, { maximumFractionDigits: 0 }), icon: Zap, sub: "Last 30 days" },
          { label: "Capacity Utilization", value: `${capacityInfo.usedPct}%`, icon: Activity, sub: `Peak: ${capacityInfo.peakPct}%` },
          { label: "Workspaces", value: topWorkspaces.length, icon: Layers, sub: `${totalOps} operations` },
          { label: "Active Users", value: topUsers.length, icon: Users, sub: `${totalUsers} across workspaces` },
          { label: "Throttle Events", value: throttlingData.length, icon: AlertTriangle, sub: `${throttlingData.filter(t => t.status === "Failure").length} failures` },
        ].map(kpi => (
          <Card key={kpi.label} className="border-cloud-border">
            <CardContent className="p-3 flex items-start gap-2.5">
              <div className="h-8 w-8 rounded-md bg-primary/8 flex items-center justify-center shrink-0 mt-0.5">
                <kpi.icon className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-semibold text-foreground leading-tight">{kpi.value}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide leading-tight">{kpi.label}</p>
                <p className="text-[10px] text-muted-foreground/70 mt-0.5">{kpi.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Row 1: CU Trend + Capacity Gauge & Operation Breakdown */}
      <div className="grid grid-cols-3 gap-4">
        {/* CU Trend — spans 2 cols */}
        <Card className="border-cloud-border col-span-2">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-foreground">CU Consumption Trend</CardTitle>
              <div className="flex items-center gap-4 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-2))]" /> CU Used</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[hsl(var(--chart-5))]" /> Capacity Limit</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <ChartContainer config={cuChartConfig} className="h-[180px] w-full">
              <AreaChart data={cuTrendData}>
                <defs>
                  <linearGradient id="cuGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--chart-2))" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="hsl(var(--chart-2))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="date" fontSize={10} className="fill-muted-foreground" tickLine={false} axisLine={false} />
                <YAxis fontSize={10} className="fill-muted-foreground" tickLine={false} axisLine={false} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Area type="monotone" dataKey="capacity" stroke="hsl(var(--chart-5))" strokeWidth={1} strokeDasharray="4 4" fill="none" />
                <Area type="monotone" dataKey="cu" stroke="hsl(var(--chart-2))" strokeWidth={2} fill="url(#cuGrad)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* Operation Mix — donut */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-foreground">CU by Operation Type</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3 flex flex-col items-center">
            <ChartContainer config={pieChartConfig} className="h-[140px] w-full">
              <PieChart>
                <ChartTooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload;
                    return (
                      <div className="rounded-md border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">
                        <p className="font-medium text-foreground">{d.name}</p>
                        <div className="mt-1 space-y-0.5 text-muted-foreground">
                          <p>Share: <span className="text-foreground font-medium">{d.value}%</span></p>
                          <p>CU: <span className="text-foreground font-medium">{d.cu.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span></p>
                          <p>Cost: <span className="text-foreground font-medium">${d.cost.toFixed(2)}</span></p>
                        </div>
                      </div>
                    );
                  }}
                />
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={36} outerRadius={60} strokeWidth={1} stroke="hsl(var(--background))">
                  {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
              </PieChart>
            </ChartContainer>
            <div className="grid grid-cols-3 gap-x-4 gap-y-1 mt-1 w-full">
              {pieData.map((d, i) => (
                <div key={d.name} className="flex items-center gap-1.5 text-[10px]">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: PIE_COLORS[i] }} />
                  <span className="text-muted-foreground truncate">{d.name}</span>
                  <span className="text-foreground font-medium ml-auto">{d.value}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Row 2: Top Workspaces + Top Users (ranked bar lists) */}
      <div className="grid grid-cols-2 gap-4">
        {/* Top Workspaces */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-foreground">Top Workspaces by CU</CardTitle>
              <span className="text-[10px] text-muted-foreground">{topWorkspaces.length} workspaces</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <PaginatedTable
              data={topWorkspaces}
              columns={[
                { key: "name", label: "Workspace", width: "38%" },
                { key: "cu", label: "CU Consumed", align: "right", width: "20%" },
                { key: "bar", label: "Share", width: "22%" },
                { key: "ops", label: "Ops", align: "center", width: "10%" },
                { key: "users", label: "Users", align: "center", width: "10%" },
              ]}
              renderRow={(w, idx) => (
                <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/20">
                  <td className="py-1.5 px-3 text-foreground font-medium truncate">{w.name}</td>
                  <td className="py-1.5 px-3 text-right text-foreground tabular-nums">{w.cu.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="py-1.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary/60" style={{ width: `${w.pct}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-7 text-right">{w.pct}%</span>
                    </div>
                  </td>
                  <td className="py-1.5 px-3 text-center text-muted-foreground">{w.ops}</td>
                  <td className="py-1.5 px-3 text-center text-muted-foreground">{w.users}</td>
                </tr>
              )}
            />
          </CardContent>
        </Card>

        {/* Top Users */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-foreground">Top Users by CU</CardTitle>
              <span className="text-[10px] text-muted-foreground">{topUsers.length} users</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <PaginatedTable
              data={topUsers}
              columns={[
                { key: "user", label: "User", width: "40%" },
                { key: "cu", label: "CU Consumed", align: "right", width: "20%" },
                { key: "bar", label: "Share", width: "25%" },
                { key: "ops", label: "Operations", align: "center", width: "15%" },
              ]}
              renderRow={(u, idx) => (
                <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/20">
                  <td className="py-1.5 px-3 text-foreground truncate">{u.user}</td>
                  <td className="py-1.5 px-3 text-right text-foreground tabular-nums">{u.cu.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="py-1.5 px-3">
                    <div className="flex items-center gap-1.5">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary/50" style={{ width: `${Math.round((u.cu / maxUserCU) * 100)}%` }} />
                      </div>
                      <span className="text-[10px] text-muted-foreground w-7 text-right">{Math.round((u.cu / maxUserCU) * 100)}%</span>
                    </div>
                  </td>
                  <td className="py-1.5 px-3 text-center text-muted-foreground">{u.ops}</td>
                </tr>
              )}
            />
          </CardContent>
        </Card>
      </div>


      {/* Row 4: Storage Analytics */}
      <div className="grid grid-cols-3 gap-4">
        {/* Storage Overview with stacked bar + KPIs */}
        <Card className="border-cloud-border">
          <CardHeader className="pb-1 pt-3 px-4">
            <CardTitle className="text-xs font-medium text-foreground flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-primary" /> Storage Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <div className="grid grid-cols-3 gap-3 mb-3">
              {[
                { label: "Total Storage", value: `${totalStorageGB.toFixed(1)} GB` },
                { label: "Total Queries", value: totalQueries.toLocaleString() },
                { label: "Storage Cost", value: `$${totalStorageCost.toFixed(2)}` },
              ].map(m => (
                <div key={m.label} className="text-center p-2 rounded-md bg-muted/30 border border-border">
                  <p className="text-sm font-semibold text-foreground">{m.value}</p>
                  <p className="text-[9px] text-muted-foreground uppercase tracking-wide mt-0.5">{m.label}</p>
                </div>
              ))}
            </div>
            {/* Storage distribution stacked bar */}
            <div className="h-3 rounded-full overflow-hidden flex">
              {storageByType.map((s, i) => (
                <div
                  key={s.type}
                  className="h-full first:rounded-l-full last:rounded-r-full"
                  style={{ width: `${s.pct}%`, backgroundColor: STORAGE_COLORS[i] }}
                  title={`${s.type}: ${s.pct}%`}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-x-3 gap-y-1 mt-2">
              {storageByType.map((s, i) => (
                <div key={s.type} className="flex items-center gap-1.5 text-[10px]">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: STORAGE_COLORS[i] }} />
                  <span className="text-muted-foreground truncate">{s.type}</span>
                  <span className="text-foreground font-medium ml-auto">{s.pct}%</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Storage detail table — spans 2 cols */}
        <Card className="border-cloud-border col-span-2">
          <CardHeader className="pb-1 pt-3 px-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xs font-medium text-foreground flex items-center gap-1.5">
                <HardDrive className="h-3.5 w-3.5 text-primary" /> Storage by Type
              </CardTitle>
              <span className="text-[10px] text-muted-foreground">{storageByType.length} storage types</span>
            </div>
          </CardHeader>
          <CardContent className="px-4 pb-3">
            <PaginatedTable
              data={storageByType}
              columns={[
                { key: "type", label: "Storage Type", width: "22%" },
                { key: "storage", label: "Size (GB)", align: "right", width: "14%" },
                { key: "bar", label: "Share", width: "24%" },
                { key: "queries", label: "Queries", align: "right", width: "14%" },
                { key: "cost", label: "Cost ($)", align: "right", width: "14%" },
                { key: "costbar", label: "Cost Share", width: "12%" },
              ]}
              renderRow={(s, idx) => {
                const maxCost = Math.max(...storageByType.map(r => r.cost));
                return (
                  <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/20">
                    <td className="py-1.5 px-3 text-foreground font-medium">
                      <div className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: STORAGE_COLORS[idx] }} />
                        {s.type}
                      </div>
                    </td>
                    <td className="py-1.5 px-3 text-right text-foreground tabular-nums">{s.storage.toFixed(1)}</td>
                    <td className="py-1.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                          <div className="h-full rounded-full bg-primary/50" style={{ width: `${s.pct}%` }} />
                        </div>
                        <span className="text-[10px] text-muted-foreground w-7 text-right">{s.pct}%</span>
                      </div>
                    </td>
                    <td className="py-1.5 px-3 text-right text-muted-foreground tabular-nums">{s.queries.toLocaleString()}</td>
                    <td className="py-1.5 px-3 text-right text-foreground tabular-nums">{s.cost.toFixed(2)}</td>
                    <td className="py-1.5 px-3">
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary/40" style={{ width: `${Math.round((s.cost / maxCost) * 100)}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              }}
            />
          </CardContent>
        </Card>
      </div>

      {/* Row 5: Throttling Analysis */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-1 pt-3 px-4">
          <CardTitle className="text-xs font-medium text-foreground flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-warning" /> Throttling & Failure Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <PaginatedTable
            data={throttlingData}
            columns={[
              { key: "fabric", label: "Fabric", width: "10%" },
              { key: "workspace", label: "Workspace", width: "20%" },
              { key: "status", label: "Status", align: "center", width: "9%" },
              { key: "email", label: "User", width: "22%" },
              { key: "item", label: "Item", width: "14%" },
              { key: "op", label: "Operation", width: "17%" },
              { key: "count", label: "Count", align: "center", width: "8%" },
            ]}
            renderRow={(t, idx) => (
              <tr key={idx} className="border-b border-border last:border-0 hover:bg-muted/20">
                <td className="py-1.5 px-3 text-foreground font-medium truncate">{t.fabricName}</td>
                <td className="py-1.5 px-3 text-muted-foreground truncate">{t.workspace}</td>
                <td className="py-1.5 px-3 text-center"><StatusBadge status={t.status} /></td>
                <td className="py-1.5 px-3 text-muted-foreground truncate text-[10px]">{t.userEmail}</td>
                <td className="py-1.5 px-3 text-foreground truncate">{t.itemName}</td>
                <td className="py-1.5 px-3 text-muted-foreground truncate">{t.operationName}</td>
                <td className="py-1.5 px-3 text-center text-foreground">{t.operationCount}</td>
              </tr>
            )}
          />
        </CardContent>
      </Card>
    </div>
  );
}
