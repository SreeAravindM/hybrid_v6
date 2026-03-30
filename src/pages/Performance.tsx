import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CloudBadge } from "@/components/common/CloudBadge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Activity, Server, HardDrive, Database, Network, AlertTriangle } from "lucide-react";
import { useState, useMemo } from "react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, CartesianGrid,
  LineChart, Line,
} from "recharts";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

/* ─────────────────────── Time-series data generators (mock) ─────────────────────── */
const generateTimeSeries = (base: number, variance: number, points: number) =>
  Array.from({ length: points }, (_, i) => ({
    t: i,
    v: Math.max(0, Math.min(100, base + (Math.random() - 0.5) * variance * 2 + Math.sin(i / 4) * variance * 0.3)),
  }));

const spark = (base: number, variance: number) => generateTimeSeries(base, variance, 24);

/* ─────────────────────── Design tokens ─────────────────────── */

const categoryIcons: Record<string, React.ReactNode> = {
  Compute: <Server className="h-3.5 w-3.5" />,
  Storage: <HardDrive className="h-3.5 w-3.5" />,
  Database: <Database className="h-3.5 w-3.5" />,
  Network: <Network className="h-3.5 w-3.5" />,
};

/* ─────────────────────── Health scoring ─────────────────────── */
const HEALTH_PRIORITY: Record<string, number> = {
  Critical: 0,
  Warning: 1,
  Underutilized: 2,
  Idle: 2,
  Healthy: 3,
};

function getEnvironment(resource: string, account: string): { label: string; className: string } {
  const r = resource.toLowerCase();
  const a = account.toLowerCase();
  if (r.includes("prod") || a.includes("prod")) return { label: "Production", className: "bg-destructive/10 text-destructive border-destructive/30" };
  if (r.includes("dev") || a.includes("dev")) return { label: "Dev", className: "bg-info/10 text-info border-info/30" };
  if (r.includes("staging") || a.includes("staging")) return { label: "Staging", className: "bg-warning/10 text-warning border-warning/30" };
  if (a.includes("analytics") || r.includes("analytics")) return { label: "Analytics", className: "bg-success/10 text-success border-success/30" };
  if (a.includes("ml") || r.includes("ml")) return { label: "ML / AI", className: "bg-primary/10 text-primary border-primary/30" };
  if (a.includes("batch") || r.includes("batch")) return { label: "Batch", className: "bg-warning/10 text-warning border-warning/30" };
  return { label: account, className: "bg-muted text-muted-foreground border-muted" };
}

const computeHealthScore = (metrics: MetricSet): { score: number; label: string; color: string; bg: string } => {
  const values = Object.values(metrics).map(m => m.avg);
  const maxAvg = Math.max(...values);
  const minAvg = Math.min(...values);

  if (maxAvg > 90) return { score: maxAvg, label: "Critical", color: "text-destructive", bg: "bg-destructive" };
  if (maxAvg > 75) return { score: maxAvg, label: "Warning", color: "text-warning", bg: "bg-warning" };
  if (minAvg < 10 && maxAvg < 25) return { score: minAvg, label: "Idle", color: "text-info", bg: "bg-info" };
  if (maxAvg < 30) return { score: maxAvg, label: "Underutilized", color: "text-info", bg: "bg-info" };
  return { score: maxAvg, label: "Healthy", color: "text-success", bg: "bg-success" };
};

const timeRanges = ["1h", "6h", "24h", "7d", "30d"];

/* ─────────────────────── Data types ─────────────────────── */
interface MetricData {
  avg: number;
  peak: number;
  p95: number;
  min: number;
  trend: { t: number; v: number }[];
  unit: string;
}

type MetricSet = Record<string, MetricData>;

interface Resource {
  id: number;
  category: string;
  resource: string;
  cloud: string;
  account: string;
  type: string;
  region: string;
  metrics: MetricSet;
  thresholdViolations: number;
}

/* ─────────────────────── Mock resource data ─────────────────────── */
const allResources: Resource[] = [
  // ── Compute ──
  {
    id: 1, category: "Compute", resource: "vm-prod-web-01", cloud: "Azure", account: "Prod-Sub-01",
    type: "Standard_D4s_v3", region: "East US", thresholdViolations: 0,
    metrics: {
      CPU: { avg: 8, peak: 32, p95: 28, min: 2, trend: spark(8, 12), unit: "%" },
      Memory: { avg: 12, peak: 38, p95: 34, min: 5, trend: spark(12, 10), unit: "%" },
      "Net In": { avg: 15, peak: 45, p95: 40, min: 3, trend: spark(15, 15), unit: "Mbps" },
      "Net Out": { avg: 8, peak: 22, p95: 18, min: 1, trend: spark(8, 8), unit: "Mbps" },
    },
  },
  {
    id: 2, category: "Compute", resource: "vm-prod-web-02", cloud: "Azure", account: "Prod-Sub-01",
    type: "Standard_D4s_v3", region: "East US", thresholdViolations: 0,
    metrics: {
      CPU: { avg: 11, peak: 40, p95: 35, min: 3, trend: spark(11, 14), unit: "%" },
      Memory: { avg: 15, peak: 42, p95: 38, min: 6, trend: spark(15, 12), unit: "%" },
      "Net In": { avg: 20, peak: 55, p95: 48, min: 5, trend: spark(20, 18), unit: "Mbps" },
      "Net Out": { avg: 12, peak: 30, p95: 25, min: 3, trend: spark(12, 10), unit: "Mbps" },
    },
  },
  {
    id: 3, category: "Compute", resource: "vm-dev-api-01", cloud: "Azure", account: "Dev-Sub-01",
    type: "Standard_B4ms", region: "West US", thresholdViolations: 0,
    metrics: {
      CPU: { avg: 3, peak: 18, p95: 14, min: 0, trend: spark(3, 8), unit: "%" },
      Memory: { avg: 10, peak: 25, p95: 20, min: 4, trend: spark(10, 8), unit: "%" },
      "Net In": { avg: 2, peak: 12, p95: 8, min: 0, trend: spark(2, 5), unit: "Mbps" },
      "Net Out": { avg: 1, peak: 5, p95: 3, min: 0, trend: spark(1, 3), unit: "Mbps" },
    },
  },
  {
    id: 4, category: "Compute", resource: "i-0a3b7c9d2e", cloud: "AWS", account: "prod-account",
    type: "m5.2xlarge", region: "us-east-1", thresholdViolations: 2,
    metrics: {
      CPU: { avg: 45, peak: 78, p95: 72, min: 18, trend: spark(45, 20), unit: "%" },
      Memory: { avg: 52, peak: 82, p95: 76, min: 30, trend: spark(52, 15), unit: "%" },
      "Net In": { avg: 30, peak: 60, p95: 52, min: 10, trend: spark(30, 20), unit: "Mbps" },
      "Net Out": { avg: 22, peak: 45, p95: 38, min: 8, trend: spark(22, 15), unit: "Mbps" },
    },
  },
  {
    id: 5, category: "Compute", resource: "i-0f8e6d4c2b", cloud: "AWS", account: "prod-account",
    type: "c5.xlarge", region: "us-east-1", thresholdViolations: 5,
    metrics: {
      CPU: { avg: 68, peak: 92, p95: 88, min: 40, trend: spark(68, 15), unit: "%" },
      Memory: { avg: 55, peak: 75, p95: 70, min: 35, trend: spark(55, 12), unit: "%" },
      "Net In": { avg: 40, peak: 70, p95: 62, min: 15, trend: spark(40, 20), unit: "Mbps" },
      "Net Out": { avg: 28, peak: 50, p95: 42, min: 10, trend: spark(28, 15), unit: "Mbps" },
    },
  },
  {
    id: 6, category: "Compute", resource: "gce-prod-node-1", cloud: "GCP", account: "proj-analytics",
    type: "n2-standard-8", region: "us-central1", thresholdViolations: 8,
    metrics: {
      CPU: { avg: 72, peak: 95, p95: 91, min: 45, trend: spark(72, 12), unit: "%" },
      Memory: { avg: 60, peak: 85, p95: 80, min: 40, trend: spark(60, 14), unit: "%" },
      "Net In": { avg: 35, peak: 58, p95: 50, min: 15, trend: spark(35, 15), unit: "Mbps" },
      "Net Out": { avg: 20, peak: 40, p95: 35, min: 8, trend: spark(20, 12), unit: "Mbps" },
    },
  },
  {
    id: 7, category: "Compute", resource: "gce-batch-worker", cloud: "GCP", account: "proj-analytics",
    type: "e2-standard-4", region: "us-central1", thresholdViolations: 12,
    metrics: {
      CPU: { avg: 85, peak: 99, p95: 97, min: 60, trend: spark(85, 10), unit: "%" },
      Memory: { avg: 70, peak: 90, p95: 86, min: 50, trend: spark(70, 12), unit: "%" },
      "Net In": { avg: 10, peak: 25, p95: 20, min: 2, trend: spark(10, 8), unit: "Mbps" },
      "Net Out": { avg: 5, peak: 15, p95: 12, min: 1, trend: spark(5, 5), unit: "Mbps" },
    },
  },
  {
    id: 8, category: "Compute", resource: "ecs-frontend-svc", cloud: "AWS", account: "prod-account",
    type: "Fargate 2vCPU/4GB", region: "us-east-1", thresholdViolations: 1,
    metrics: {
      CPU: { avg: 38, peak: 65, p95: 58, min: 12, trend: spark(38, 18), unit: "%" },
      Memory: { avg: 45, peak: 72, p95: 65, min: 20, trend: spark(45, 16), unit: "%" },
      "Net In": { avg: 25, peak: 48, p95: 42, min: 8, trend: spark(25, 15), unit: "Mbps" },
      "Net Out": { avg: 18, peak: 35, p95: 30, min: 5, trend: spark(18, 12), unit: "Mbps" },
    },
  },

  // ── Storage ──
  {
    id: 20, category: "Storage", resource: "sa-prod-logs", cloud: "Azure", account: "Prod-Sub-01",
    type: "StorageV2 (Hot)", region: "East US", thresholdViolations: 0,
    metrics: {
      "Read Ops": { avg: 120, peak: 450, p95: 380, min: 20, trend: spark(25, 15), unit: "/sec" },
      "Write Ops": { avg: 80, peak: 300, p95: 250, min: 10, trend: spark(18, 12), unit: "/sec" },
      Capacity: { avg: 78, peak: 82, p95: 81, min: 74, trend: spark(78, 3), unit: "%" },
      Latency: { avg: 12, peak: 45, p95: 38, min: 3, trend: spark(12, 10), unit: "ms" },
    },
  },
  {
    id: 21, category: "Storage", resource: "s3-app-assets", cloud: "AWS", account: "prod-account",
    type: "S3 Standard", region: "us-east-1", thresholdViolations: 0,
    metrics: {
      "Read Ops": { avg: 50, peak: 200, p95: 170, min: 5, trend: spark(12, 10), unit: "/sec" },
      "Write Ops": { avg: 20, peak: 80, p95: 65, min: 2, trend: spark(5, 5), unit: "/sec" },
      Capacity: { avg: 85, peak: 90, p95: 89, min: 80, trend: spark(85, 4), unit: "%" },
      Latency: { avg: 8, peak: 30, p95: 25, min: 2, trend: spark(8, 8), unit: "ms" },
    },
  },
  {
    id: 22, category: "Storage", resource: "s3-data-lake", cloud: "AWS", account: "analytics-account",
    type: "S3 Standard", region: "us-east-1", thresholdViolations: 0,
    metrics: {
      "Read Ops": { avg: 3, peak: 15, p95: 12, min: 0, trend: spark(3, 6), unit: "/sec" },
      "Write Ops": { avg: 1, peak: 8, p95: 5, min: 0, trend: spark(1, 3), unit: "/sec" },
      Capacity: { avg: 92, peak: 95, p95: 94, min: 88, trend: spark(92, 3), unit: "%" },
      Latency: { avg: 15, peak: 50, p95: 42, min: 5, trend: spark(15, 12), unit: "ms" },
    },
  },
  {
    id: 23, category: "Storage", resource: "ebs-vol-prod-01", cloud: "AWS", account: "prod-account",
    type: "gp3 500GB", region: "us-east-1", thresholdViolations: 3,
    metrics: {
      IOPS: { avg: 1200, peak: 3000, p95: 2800, min: 200, trend: spark(40, 20), unit: "" },
      Throughput: { avg: 125, peak: 250, p95: 230, min: 30, trend: spark(50, 18), unit: "MB/s" },
      Capacity: { avg: 65, peak: 68, p95: 67, min: 60, trend: spark(65, 3), unit: "%" },
      Latency: { avg: 2, peak: 8, p95: 6, min: 1, trend: spark(2, 3), unit: "ms" },
    },
  },
  {
    id: 24, category: "Storage", resource: "gcs-ml-datasets", cloud: "GCP", account: "proj-ml",
    type: "Standard", region: "us-central1", thresholdViolations: 0,
    metrics: {
      "Read Ops": { avg: 5, peak: 20, p95: 16, min: 0, trend: spark(5, 8), unit: "/sec" },
      "Write Ops": { avg: 2, peak: 10, p95: 8, min: 0, trend: spark(2, 4), unit: "/sec" },
      Capacity: { avg: 70, peak: 75, p95: 74, min: 65, trend: spark(70, 4), unit: "%" },
      Latency: { avg: 20, peak: 60, p95: 50, min: 5, trend: spark(20, 15), unit: "ms" },
    },
  },

  // ── Database ──
  {
    id: 30, category: "Database", resource: "sql-prod-main", cloud: "Azure", account: "Prod-Sub-01",
    type: "SQL DB S3", region: "East US", thresholdViolations: 0,
    metrics: {
      CPU: { avg: 18, peak: 45, p95: 40, min: 5, trend: spark(18, 15), unit: "%" },
      Memory: { avg: 30, peak: 55, p95: 48, min: 15, trend: spark(30, 12), unit: "%" },
      Connections: { avg: 25, peak: 80, p95: 70, min: 5, trend: spark(25, 20), unit: "" },
      "Query Latency": { avg: 12, peak: 45, p95: 38, min: 3, trend: spark(12, 12), unit: "ms" },
    },
  },
  {
    id: 31, category: "Database", resource: "rds-reporting", cloud: "AWS", account: "analytics-account",
    type: "db.r5.xlarge", region: "us-east-1", thresholdViolations: 0,
    metrics: {
      CPU: { avg: 22, peak: 50, p95: 45, min: 8, trend: spark(22, 18), unit: "%" },
      Memory: { avg: 35, peak: 60, p95: 54, min: 18, trend: spark(35, 15), unit: "%" },
      Connections: { avg: 15, peak: 45, p95: 38, min: 3, trend: spark(15, 12), unit: "" },
      "Query Latency": { avg: 8, peak: 35, p95: 28, min: 2, trend: spark(8, 10), unit: "ms" },
    },
  },
  {
    id: 32, category: "Database", resource: "cloudsql-analytics", cloud: "GCP", account: "proj-analytics",
    type: "db-n1-standard-4", region: "us-central1", thresholdViolations: 4,
    metrics: {
      CPU: { avg: 35, peak: 70, p95: 65, min: 12, trend: spark(35, 20), unit: "%" },
      Memory: { avg: 40, peak: 65, p95: 58, min: 20, trend: spark(40, 15), unit: "%" },
      Connections: { avg: 30, peak: 90, p95: 82, min: 8, trend: spark(30, 25), unit: "" },
      "Query Latency": { avg: 18, peak: 60, p95: 50, min: 5, trend: spark(18, 15), unit: "ms" },
    },
  },
  {
    id: 33, category: "Database", resource: "rds-prod-primary", cloud: "AWS", account: "prod-account",
    type: "db.r6g.2xlarge", region: "us-east-1", thresholdViolations: 6,
    metrics: {
      CPU: { avg: 58, peak: 88, p95: 82, min: 25, trend: spark(58, 18), unit: "%" },
      Memory: { avg: 72, peak: 90, p95: 86, min: 50, trend: spark(72, 10), unit: "%" },
      Connections: { avg: 120, peak: 280, p95: 250, min: 40, trend: spark(55, 22), unit: "" },
      "Query Latency": { avg: 25, peak: 80, p95: 65, min: 8, trend: spark(25, 18), unit: "ms" },
    },
  },

  // ── Network ──
  {
    id: 40, category: "Network", resource: "nat-gw-prod", cloud: "AWS", account: "prod-account",
    type: "NAT Gateway", region: "us-east-1", thresholdViolations: 0,
    metrics: {
      "Bytes In": { avg: 20, peak: 55, p95: 48, min: 5, trend: spark(20, 18), unit: "GB/hr" },
      "Bytes Out": { avg: 15, peak: 30, p95: 25, min: 3, trend: spark(15, 10), unit: "GB/hr" },
      "Active Connections": { avg: 1200, peak: 3500, p95: 3000, min: 200, trend: spark(35, 20), unit: "" },
      "Error Rate": { avg: 0.2, peak: 1.5, p95: 1.2, min: 0, trend: spark(0.5, 0.5), unit: "%" },
    },
  },
  {
    id: 41, category: "Network", resource: "alb-prod-main", cloud: "AWS", account: "prod-account",
    type: "ALB", region: "us-east-1", thresholdViolations: 1,
    metrics: {
      "Requests": { avg: 5000, peak: 12000, p95: 10000, min: 800, trend: spark(45, 20), unit: "/sec" },
      "Latency": { avg: 35, peak: 120, p95: 95, min: 10, trend: spark(35, 25), unit: "ms" },
      "Active Connections": { avg: 2500, peak: 6000, p95: 5200, min: 500, trend: spark(42, 18), unit: "" },
      "Error Rate": { avg: 0.8, peak: 3.5, p95: 2.8, min: 0, trend: spark(1, 1.2), unit: "%" },
    },
  },
  {
    id: 42, category: "Network", resource: "lb-frontend", cloud: "Azure", account: "Prod-Sub-01",
    type: "App Gateway v2", region: "East US", thresholdViolations: 0,
    metrics: {
      "Requests": { avg: 3200, peak: 8000, p95: 7000, min: 500, trend: spark(40, 18), unit: "/sec" },
      "Latency": { avg: 28, peak: 90, p95: 75, min: 8, trend: spark(28, 20), unit: "ms" },
      "Active Connections": { avg: 1800, peak: 4500, p95: 3800, min: 300, trend: spark(38, 15), unit: "" },
      "Error Rate": { avg: 0.3, peak: 2.0, p95: 1.5, min: 0, trend: spark(0.5, 0.8), unit: "%" },
    },
  },
];

const categories = ["Compute", "Storage", "Database", "Network"];

/* ─────────────────────── Utilization heatmap cell ─────────────────────── */
const HeatCell = ({ value, unit }: { value: number; unit: string }) => {
  const isPercent = unit === "%";
  let bg = "bg-muted";
  if (isPercent) {
    if (value > 90) bg = "bg-destructive/80";
    else if (value > 75) bg = "bg-warning/70";
    else if (value > 50) bg = "bg-success/50";
    else if (value > 25) bg = "bg-success/25";
    else if (value > 10) bg = "bg-primary/15";
    else bg = "bg-info/20";
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className={`w-full h-6 rounded-sm ${bg} flex items-center justify-center`}>
          <span className="text-[10px] font-medium text-foreground tabular-nums">
            {value}{unit === "%" ? "%" : ""}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p>Avg: {value}{unit}</p>
      </TooltipContent>
    </Tooltip>
  );
};

/* ─────────────────────── Mini sparkline ─────────────────────── */
const Sparkline = ({ data, color, height = 28 }: { data: { t: number; v: number }[]; color: string; height?: number }) => (
  <div style={{ width: 72, height }}>
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <Area type="monotone" dataKey="v" stroke={color} fill={color} fillOpacity={0.12} strokeWidth={1.5} dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  </div>
);

/* ─────────────────────── Stat pill for metrics ─────────────────────── */
const StatPill = ({ label, value, color }: { label: string; value: string; color?: string }) => (
  <div className="flex items-center gap-1 text-[9px]">
    <span className="text-muted-foreground">{label}</span>
    <span className={`font-medium tabular-nums ${color || "text-foreground"}`}>{value}</span>
  </div>
);

/* ─────────────────────── Main Performance Component ─────────────────────── */
export default function Performance() {
  const [cloud, setCloud] = useState("all");
  const [activeCategory, setActiveCategory] = useState("Compute");
  const [timeRange, setTimeRange] = useState("24h");
  const filtered = useMemo(() => {
    const items = allResources
      .filter(r => {
        if (cloud !== "all" && r.cloud.toLowerCase() !== cloud) return false;
        if (r.category !== activeCategory) return false;
        return true;
      })
      .sort((a, b) => {
        const ha = computeHealthScore(a.metrics);
        const hb = computeHealthScore(b.metrics);
        const pa = HEALTH_PRIORITY[ha.label] ?? 4;
        const pb = HEALTH_PRIORITY[hb.label] ?? 4;
        if (pa !== pb) return pa - pb;
        return hb.score - ha.score;
      });
    return items;
  }, [cloud, activeCategory]);

  const totalResources = allResources.length;
  const criticalCount = allResources.filter(r => computeHealthScore(r.metrics).label === "Critical").length;
  const warningCount = allResources.filter(r => computeHealthScore(r.metrics).label === "Warning").length;
  const underutilCount = allResources.filter(r => ["Underutilized", "Idle"].includes(computeHealthScore(r.metrics).label)).length;
  const healthyCount = allResources.filter(r => computeHealthScore(r.metrics).label === "Healthy").length;

  const categorySummary = categories.map(cat => {
    const items = allResources.filter(r => r.category === cat);
    const metricKeys = items.length > 0 ? Object.keys(items[0].metrics).slice(0, 2) : [];
    const avgValues = metricKeys.map(k => ({
      key: k,
      avg: Math.round(items.reduce((s, r) => s + (r.metrics[k]?.avg || 0), 0) / (items.length || 1)),
    }));
    return {
      category: cat,
      total: items.length,
      critical: items.filter(r => computeHealthScore(r.metrics).label === "Critical").length,
      warning: items.filter(r => computeHealthScore(r.metrics).label === "Warning").length,
      underutil: items.filter(r => ["Underutilized", "Idle"].includes(computeHealthScore(r.metrics).label)).length,
      healthy: items.filter(r => computeHealthScore(r.metrics).label === "Healthy").length,
      avgValues,
      violations: items.reduce((s, r) => s + r.thresholdViolations, 0),
    };
  });

  const aggregateTrend = useMemo(() => {
    const catResources = allResources.filter(r => r.category === activeCategory);
    const metricKeys = catResources.length > 0 ? Object.keys(catResources[0].metrics).slice(0, 3) : [];
    return Array.from({ length: 24 }, (_, i) => {
      const point: Record<string, number | string> = { time: `${i}:00` };
      metricKeys.forEach(k => {
        point[k] = Math.round(
          catResources.reduce((s, r) => s + (r.metrics[k]?.trend[i]?.v || 0), 0) / (catResources.length || 1)
        );
      });
      return point;
    });
  }, [activeCategory]);

  const trendMetricKeys = useMemo(() => {
    const catResources = allResources.filter(r => r.category === activeCategory);
    return catResources.length > 0 ? Object.keys(catResources[0].metrics).slice(0, 3) : [];
  }, [activeCategory]);

  const trendColors = ["hsl(var(--chart-1))", "hsl(var(--chart-3))", "hsl(var(--chart-5))"];

  const trendChartConfig: ChartConfig = useMemo(() => {
    const config: ChartConfig = {};
    trendMetricKeys.forEach((k, i) => {
      config[k] = { label: k, color: trendColors[i] };
    });
    return config;
  }, [trendMetricKeys]);

  return (
    <div className="space-y-4">
      {/* ── Header with filters ── */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Resource Performance
        </h1>
        <div className="flex gap-2 items-center">
          <div className="flex bg-muted rounded-md p-0.5">
            {timeRanges.map(t => (
              <button
                key={t}
                onClick={() => setTimeRange(t)}
                className={`px-2 py-1 rounded text-[10px] font-medium transition-all ${
                  timeRange === t
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <Select value={cloud} onValueChange={setCloud}>
            <SelectTrigger className="w-28 h-7 text-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clouds</SelectItem>
              <SelectItem value="azure">Azure</SelectItem>
              <SelectItem value="aws">AWS</SelectItem>
              <SelectItem value="gcp">GCP</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* ── Fleet Health KPIs ── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: "Total Resources", value: totalResources, sub: `across ${new Set(allResources.map(r => r.cloud)).size} clouds`, color: "text-foreground" },
          { label: "Critical", value: criticalCount, sub: "utilization > 90%", color: "text-destructive" },
          { label: "Warning", value: warningCount, sub: "utilization 75-90%", color: "text-warning" },
          { label: "Underutilized", value: underutilCount, sub: "utilization < 20%", color: "text-info" },
          { label: "Healthy", value: healthyCount, sub: "operating normally", color: "text-success" },
        ].map(kpi => (
          <Card key={kpi.label} className="border-cloud-border">
            <CardContent className="p-3">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{kpi.label}</p>
              <p className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</p>
              <p className="text-[10px] text-muted-foreground">{kpi.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Category Health Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {categorySummary.map(cat => (
          <button
            key={cat.category}
            onClick={() => setActiveCategory(cat.category)}
            className={`text-left p-3 rounded-lg border transition-all ${
              activeCategory === cat.category
                ? "border-primary bg-primary/5 shadow-sm"
                : "border-cloud-border hover:border-primary/40"
            }`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-primary">{categoryIcons[cat.category]}</span>
              <span className="text-xs font-semibold text-foreground">{cat.category}</span>
              <Badge variant="outline" className="text-[9px] px-1.5 ml-auto">{cat.total}</Badge>
            </div>
            <div className="flex h-1.5 rounded-full overflow-hidden bg-muted mb-2">
              {cat.critical > 0 && <div className="bg-destructive" style={{ width: `${(cat.critical / cat.total) * 100}%` }} />}
              {cat.warning > 0 && <div className="bg-warning" style={{ width: `${(cat.warning / cat.total) * 100}%` }} />}
              {cat.healthy > 0 && <div className="bg-success" style={{ width: `${(cat.healthy / cat.total) * 100}%` }} />}
              {cat.underutil > 0 && <div className="bg-info" style={{ width: `${(cat.underutil / cat.total) * 100}%` }} />}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
              {cat.avgValues.map(m => (
                <div key={m.key} className="flex justify-between text-[10px]">
                  <span className="text-muted-foreground truncate">{m.key}</span>
                  <span className="text-foreground font-medium tabular-nums">{m.avg}</span>
                </div>
              ))}
            </div>
            {cat.violations > 0 && (
              <div className="flex items-center gap-1 mt-1.5 text-[9px] text-warning font-medium">
                <AlertTriangle className="h-2.5 w-2.5" /> {cat.violations} violations
              </div>
            )}
          </button>
        ))}
      </div>

      {/* ── Aggregate Metric Trends ── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-1 pt-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-medium text-muted-foreground">
              {activeCategory} — Aggregate Utilization Trend ({timeRange})
            </CardTitle>
            <div className="flex gap-3">
              {trendMetricKeys.map((k, i) => (
                <div key={k} className="flex items-center gap-1 text-[10px]">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: trendColors[i] }} />
                  <span className="text-muted-foreground">{k}</span>
                </div>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <ChartContainer config={trendChartConfig} className="h-40 w-full">
            <LineChart data={aggregateTrend} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="time" fontSize={9} className="fill-muted-foreground" interval={3} />
              <YAxis fontSize={9} className="fill-muted-foreground" />
              <ChartTooltip content={<ChartTooltipContent />} />
              {trendMetricKeys.map((k, i) => (
                <Line key={k} type="monotone" dataKey={k} stroke={trendColors[i]} strokeWidth={1.5} dot={false} />
              ))}
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* ── Resource Utilization Heatmap Table ── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2 pt-3 px-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">
              {activeCategory} Resources — Metric Heatmap
            </CardTitle>
            <span className="text-xs text-muted-foreground">{filtered.length} resources · sorted by health</span>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-3 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-cloud-border text-muted-foreground">
                <th className="text-left py-2 font-medium w-40">Resource</th>
                <th className="text-left py-2 font-medium w-16">Cloud</th>
                <th className="text-center py-2 font-medium w-16">Health</th>
                {filtered.length > 0 && Object.keys(filtered[0].metrics).map(k => (
                  <th key={k} className="text-center py-2 font-medium min-w-[110px]">
                    <span>{k}</span>
                    <span className="block text-[8px] font-normal text-muted-foreground">avg · p95 · peak · 24h</span>
                  </th>
                ))}
                <th className="text-center py-2 font-medium w-16">
                  <Tooltip>
                    <TooltipTrigger><AlertTriangle className="h-3 w-3 mx-auto" /></TooltipTrigger>
                    <TooltipContent>Threshold violations in {timeRange}</TooltipContent>
                  </Tooltip>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => {
                const health = computeHealthScore(r.metrics);
                const metricKeys = Object.keys(r.metrics);

                const env = getEnvironment(r.resource, r.account);
                return (
                  <tr key={r.id} className="border-b border-cloud-border last:border-0 hover:bg-muted/30 group">
                    <td className="py-2 pr-2">
                      <p className="font-medium text-foreground truncate">{r.resource}</p>
                      <div className="flex items-center gap-1 mt-0.5 flex-wrap">
                        <Badge variant="outline" className={`text-[8px] px-1 py-0 h-4 leading-none ${env.className}`}>{env.label}</Badge>
                        <span className="text-[10px] text-muted-foreground truncate">{r.account}</span>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{r.type} · {r.region}</p>
                    </td>
                    <td className="py-2">
                      <CloudBadge cloud={r.cloud} />
                    </td>
                    <td className="py-2 text-center">
                      <span className={`inline-flex items-center gap-1 text-[9px] font-semibold ${health.color}`}>
                        <span className={`h-2 w-2 rounded-full ${health.bg}`} />
                        {health.label}
                      </span>
                    </td>
                    {metricKeys.map(k => {
                      const m = r.metrics[k];
                      const sparkColor = m.unit === "%"
                        ? (m.avg > 90 ? "hsl(var(--chart-1))" : m.avg > 75 ? "hsl(var(--chart-2))" : m.avg < 20 ? "hsl(var(--chart-5))" : "hsl(var(--chart-3))")
                        : "hsl(var(--chart-2))";

                      return (
                        <td key={k} className="py-2 px-1">
                          <div className="flex items-center gap-1.5">
                            <Sparkline data={m.trend} color={sparkColor} height={26} />
                            <div className="flex flex-col gap-0">
                              <span className="text-[11px] font-semibold tabular-nums text-foreground">
                                {m.avg}{m.unit}
                              </span>
                              <div className="flex gap-1.5">
                                <StatPill label="p95" value={`${m.p95}`} />
                                <StatPill label="pk" value={`${m.peak}`} color={m.unit === "%" && m.peak > 90 ? "text-destructive" : undefined} />
                              </div>
                            </div>
                          </div>
                        </td>
                      );
                    })}
                    <td className="py-2 text-center">
                      {r.thresholdViolations > 0 ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-medium text-warning">
                          <AlertTriangle className="h-3 w-3" />
                          {r.thresholdViolations}
                        </span>
                      ) : (
                        <span className="text-[10px] text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="text-center text-xs text-muted-foreground py-8">No resources match current filters.</p>
          )}
        </CardContent>
      </Card>

      {/* ── Threshold Legend ── */}
      <div className="flex items-center justify-center gap-6 text-[10px] text-muted-foreground">
        <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-destructive/80" /> Critical (&gt;90%)</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-warning/70" /> Warning (75-90%)</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-success/50" /> Healthy (25-75%)</div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-2 rounded-sm bg-info/20" /> Underutilized (&lt;25%)</div>
      </div>
    </div>
  );
}
