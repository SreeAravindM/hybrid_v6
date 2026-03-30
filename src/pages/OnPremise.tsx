import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Server, HardDrive, Cpu, Monitor, Layers, Network, AlertTriangle,
  CheckCircle2, XCircle, Building2, MemoryStick, Activity,
  ChevronDown, ChevronRight, TrendingUp, Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip,
} from "recharts";

/* ─────────────────── Mock Data ─────────────────── */
const INFRA = [
  {
    id: "dc1", name: "DC-Primary", location: "New York, NY",
    clusters: [
      {
        id: "cl1", name: "Prod-Cluster-01",
        hosts: [
          {
            id: "h1", name: "esxi-prod-01", cpuModel: "Intel Xeon E5-2680 v4",
            cpuCores: 28, cpuUsedPct: 36, memGB: 95.91, memUsedPct: 58,
            storTB: 7.70, storUsedPct: 8, vmCount: 4, dsCount: 2,
            uptime: "142 days", status: "healthy",
            vms: [
              { name: "cloudcadiAzure", status: "poweredOn", os: "Windows", cpu: 2, mem: 8, cpuMhz: 546,  memUsedGB: 8.05 },
              { name: "cloudcadiAWS",   status: "poweredOn", os: "Windows", cpu: 2, mem: 8, cpuMhz: 4254, memUsedGB: 8.05 },
              { name: "cloudcadiGCP",   status: "poweredOn", os: "Windows", cpu: 2, mem: 8, cpuMhz: 15,   memUsedGB: 0.12 },
              { name: "MobileApp",      status: "poweredOn", os: "Windows", cpu: 4, mem: 32, cpuMhz: 0,   memUsedGB: 0.00 },
            ],
            dataStores: [
              { name: "datastore1", type: "VMFS", capTB: 4.50, usedTB: 0.36, usedPct: 8 },
              { name: "datastore2", type: "VMFS", capTB: 3.20, usedTB: 0.22, usedPct: 7 },
            ],
          },
          {
            id: "h2", name: "esxi-prod-02", cpuModel: "Intel Xeon Gold 6248",
            cpuCores: 24, cpuUsedPct: 74, memGB: 64, memUsedPct: 82,
            storTB: 5.0, storUsedPct: 61, vmCount: 6, dsCount: 1,
            uptime: "98 days", status: "warning",
            vms: [
              { name: "app-server-01", status: "poweredOn",  os: "RHEL 9",     cpu: 4, mem: 16, cpuMhz: 3200, memUsedGB: 14.2 },
              { name: "app-server-02", status: "poweredOn",  os: "RHEL 9",     cpu: 4, mem: 16, cpuMhz: 2800, memUsedGB: 13.8 },
              { name: "db-postgres",   status: "poweredOn",  os: "Ubuntu 22",  cpu: 8, mem: 32, cpuMhz: 5400, memUsedGB: 28.1 },
              { name: "web-nginx-01",  status: "poweredOn",  os: "Ubuntu 22",  cpu: 2, mem: 8,  cpuMhz: 800,  memUsedGB: 5.2  },
              { name: "web-nginx-02",  status: "poweredOn",  os: "Ubuntu 22",  cpu: 2, mem: 8,  cpuMhz: 760,  memUsedGB: 4.9  },
              { name: "cache-redis",   status: "poweredOff", os: "Ubuntu 22",  cpu: 2, mem: 4,  cpuMhz: 0,    memUsedGB: 0    },
            ],
            dataStores: [
              { name: "ssd-pool-01", type: "VMFS", capTB: 5.0, usedTB: 3.05, usedPct: 61 },
            ],
          },
        ],
      },
      {
        id: "cl2", name: "Dev-Cluster-01",
        hosts: [
          {
            id: "h3", name: "esxi-dev-01", cpuModel: "Intel Xeon E5-2650",
            cpuCores: 16, cpuUsedPct: 42, memGB: 32, memUsedPct: 44,
            storTB: 2.0, storUsedPct: 38, vmCount: 3, dsCount: 1,
            uptime: "61 days", status: "healthy",
            vms: [
              { name: "dev-frontend",  status: "poweredOn",  os: "Ubuntu 22", cpu: 2, mem: 8, cpuMhz: 400,  memUsedGB: 3.8 },
              { name: "dev-backend",   status: "poweredOn",  os: "Ubuntu 22", cpu: 4, mem: 8, cpuMhz: 1200, memUsedGB: 5.1 },
              { name: "dev-db",        status: "poweredOff", os: "RHEL 9",    cpu: 2, mem: 8, cpuMhz: 0,    memUsedGB: 0   },
            ],
            dataStores: [
              { name: "dev-datastore", type: "NFS", capTB: 2.0, usedTB: 0.76, usedPct: 38 },
            ],
          },
        ],
      },
    ],
  },
  {
    id: "dc2", name: "DC-Secondary", location: "Chicago, IL",
    clusters: [
      {
        id: "cl3", name: "DR-Cluster-01",
        hosts: [
          {
            id: "h4", name: "esxi-dr-01", cpuModel: "AMD EPYC 7502",
            cpuCores: 20, cpuUsedPct: 89, memGB: 48, memUsedPct: 91,
            storTB: 4.0, storUsedPct: 93, vmCount: 5, dsCount: 2,
            uptime: "37 days", status: "critical",
            vms: [
              { name: "dr-app-01",  status: "poweredOn",  os: "Windows", cpu: 4, mem: 16, cpuMhz: 6800, memUsedGB: 14.8 },
              { name: "dr-app-02",  status: "poweredOn",  os: "Windows", cpu: 4, mem: 16, cpuMhz: 5900, memUsedGB: 13.2 },
              { name: "dr-db-01",   status: "poweredOn",  os: "RHEL 9",  cpu: 8, mem: 32, cpuMhz: 9200, memUsedGB: 29.8 },
              { name: "dr-web-01",  status: "poweredOn",  os: "CentOS",  cpu: 2, mem: 8,  cpuMhz: 1200, memUsedGB: 6.9  },
              { name: "dr-cache",   status: "poweredOn",  os: "Ubuntu",  cpu: 2, mem: 4,  cpuMhz: 800,  memUsedGB: 3.2  },
            ],
            dataStores: [
              { name: "dr-ssd-01", type: "VMFS", capTB: 2.0, usedTB: 1.88, usedPct: 94 },
              { name: "dr-sas-01", type: "VMFS", capTB: 2.0, usedTB: 1.84, usedPct: 92 },
            ],
          },
          {
            id: "h5", name: "esxi-dr-02", cpuModel: "AMD EPYC 7502",
            cpuCores: 20, cpuUsedPct: 18, memGB: 48, memUsedPct: 22,
            storTB: 4.0, storUsedPct: 12, vmCount: 2, dsCount: 1,
            uptime: "37 days", status: "healthy",
            vms: [
              { name: "dr-monitor", status: "poweredOn", os: "Ubuntu", cpu: 2, mem: 8, cpuMhz: 600, memUsedGB: 4.8 },
              { name: "dr-backup",  status: "poweredOn", os: "Ubuntu", cpu: 2, mem: 4, cpuMhz: 200, memUsedGB: 1.6 },
            ],
            dataStores: [
              { name: "dr-backup-ds", type: "NFS", capTB: 4.0, usedTB: 0.48, usedPct: 12 },
            ],
          },
        ],
      },
    ],
  },
];

const CPU_TREND = [
  { t: "Mon", v: 48 }, { t: "Tue", v: 55 }, { t: "Wed", v: 62 },
  { t: "Thu", v: 58 }, { t: "Fri", v: 71 }, { t: "Sat", v: 44 }, { t: "Sun", v: 52 },
];
const MEM_TREND = [
  { t: "Mon", v: 61 }, { t: "Tue", v: 63 }, { t: "Wed", v: 65 },
  { t: "Thu", v: 64 }, { t: "Fri", v: 67 }, { t: "Sat", v: 62 }, { t: "Sun", v: 63 },
];

/* ─────────────────── Helpers ─────────────────── */
type Host = (typeof INFRA)[0]["clusters"][0]["hosts"][0];

const healthColor = (pct: number) =>
  pct >= 85 ? "text-destructive" : pct >= 65 ? "text-amber-500" : "text-[#3B82F6]";

const healthBg = (pct: number) =>
  pct >= 85 ? "bg-destructive" : pct >= 65 ? "bg-amber-400" : "bg-[#3B82F6]";

const statusBadge = (s: string) => ({
  healthy:  "bg-green-50 text-green-700 border-green-200",
  warning:  "bg-amber-50 text-amber-700 border-amber-200",
  critical: "bg-red-50 text-red-700 border-red-200",
}[s] ?? "");

const statusDot = (s: string) => ({
  healthy: "bg-green-500", warning: "bg-amber-400", critical: "bg-destructive",
}[s] ?? "");

const statusIcon = (s: string) => ({
  healthy:  <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />,
  warning:  <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />,
  critical: <XCircle className="h-3.5 w-3.5 text-destructive" />,
}[s]);

const hostCardBorder = (s: string) => ({
  healthy: "border-green-200 hover:border-green-400",
  warning: "border-amber-200 hover:border-amber-400",
  critical: "border-red-200 hover:border-red-400 bg-red-50/30",
}[s] ?? "border-cloud-border");

/* ─────────────────── Sub-components ─────────────────── */
const MiniBar = ({ value, className }: { value: number; className?: string }) => (
  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
    <div className={cn("h-full rounded-full", healthBg(value), className)} style={{ width: `${Math.min(value, 100)}%` }} />
  </div>
);

const SparkLine = ({ data, color }: { data: { t: string; v: number }[]; color: string }) => (
  <ResponsiveContainer width="100%" height={44}>
    <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
      <defs>
        <linearGradient id={`sg-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.25} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={1.5} fill={`url(#sg-${color.replace("#", "")})`} dot={false} />
      <Tooltip formatter={(v: number) => [`${v}%`]} contentStyle={{ fontSize: 10, padding: "2px 6px" }} />
    </AreaChart>
  </ResponsiveContainer>
);

function ResourceCard({ label, icon: Icon, usedPct, usedVal, capVal, unit, trend, color }: {
  label: string; icon: React.ComponentType<{ className?: string }>;
  usedPct: number; usedVal: string; capVal: string; unit: string;
  trend: { t: string; v: number }[]; color: string;
}) {
  return (
    <Card className="border-cloud-border">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-primary/10 flex items-center justify-center">
              <Icon className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="text-xs font-semibold text-foreground uppercase tracking-wide">{label}</span>
          </div>
          <span className={cn("text-2xl font-bold tabular-nums", healthColor(usedPct))}>{usedPct}%</span>
        </div>
        <SparkLine data={trend} color={color} />
        <div className="mt-2">
          <div className="h-2 bg-muted rounded-full overflow-hidden mb-2">
            <div className={cn("h-full rounded-full transition-all", healthBg(usedPct))} style={{ width: `${usedPct}%` }} />
          </div>
          <div className="flex justify-between text-[11px] text-muted-foreground">
            <span>Used <span className="font-semibold text-foreground">{usedVal} {unit}</span></span>
            <span>Total <span className="font-semibold text-foreground">{capVal} {unit}</span></span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function HostCard({ host, dcName, clusterName, selected, onClick }: {
  host: Host; dcName: string; clusterName: string; selected: boolean; onClick: () => void;
}) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        "border cursor-pointer transition-all duration-150",
        hostCardBorder(host.status),
        selected && "ring-2 ring-primary ring-offset-1",
      )}
    >
      <CardContent className="p-3">
        <div className="flex items-start justify-between mb-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className={cn("h-2 w-2 rounded-full shrink-0", statusDot(host.status))} />
              <span className="text-xs font-semibold text-foreground truncate">{host.name}</span>
            </div>
            <div className="flex flex-wrap gap-1">
              <span className="text-[9px] bg-primary/10 text-primary px-1.5 py-0.5 rounded-full font-medium">{dcName}</span>
              <span className="text-[9px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-full">{clusterName}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0 ml-1">
            <Monitor className="h-3 w-3 text-muted-foreground" />
            <span className="text-[11px] font-bold text-foreground">{host.vmCount}</span>
          </div>
        </div>
        <div className="space-y-1.5">
          {[
            { label: "CPU", value: host.cpuUsedPct },
            { label: "Mem", value: host.memUsedPct },
            { label: "Disk", value: host.storUsedPct },
          ].map(r => (
            <div key={r.label} className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground w-6 shrink-0">{r.label}</span>
              <MiniBar value={r.value} />
              <span className={cn("text-[10px] font-semibold w-7 text-right tabular-nums", healthColor(r.value))}>{r.value}%</span>
            </div>
          ))}
        </div>
        <div className="mt-2 pt-2 border-t border-cloud-border/60 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground">Up {host.uptime}</span>
          <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-full border capitalize", statusBadge(host.status))}>
            {host.status}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function DetailPanel({ host, dcName, clusterName }: { host: Host; dcName: string; clusterName: string }) {
  const [tab, setTab] = useState<"vm" | "ds">("vm");
  return (
    <Card className="border-cloud-border border-primary/30">
      <CardHeader className="pb-2 pt-3 px-4 flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          {statusIcon(host.status)}
          <CardTitle className="text-sm font-semibold text-foreground">{host.name}</CardTitle>
          <Badge variant="outline" className="text-[10px] font-normal">{dcName} / {clusterName}</Badge>
        </div>
        <span className="text-[11px] text-muted-foreground">{host.cpuModel}</span>
      </CardHeader>
      <CardContent className="px-4 pb-4">
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            { label: "CPU", value: host.cpuUsedPct, detail: `${Math.round(host.cpuCores * host.cpuUsedPct / 100)} / ${host.cpuCores} Cores` },
            { label: "Memory", value: host.memUsedPct, detail: `${(host.memGB * host.memUsedPct / 100).toFixed(1)} / ${host.memGB} GB` },
            { label: "Storage", value: host.storUsedPct, detail: `${(host.storTB * host.storUsedPct / 100).toFixed(2)} / ${host.storTB} TB` },
          ].map(m => (
            <div key={m.label} className="rounded-lg bg-muted/40 p-3">
              <div className="flex justify-between mb-1.5">
                <span className="text-[11px] text-muted-foreground">{m.label}</span>
                <span className={cn("text-sm font-bold tabular-nums", healthColor(m.value))}>{m.value}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden mb-1">
                <div className={cn("h-full rounded-full", healthBg(m.value))} style={{ width: `${m.value}%` }} />
              </div>
              <p className="text-[10px] text-muted-foreground">{m.detail}</p>
            </div>
          ))}
        </div>
        <div className="flex border-b border-cloud-border mb-3">
          {(["vm", "ds"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={cn("px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-all",
                tab === t ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
              {t === "vm" ? `Virtual Machines (${host.vms.length})` : `Data Stores (${host.dataStores.length})`}
            </button>
          ))}
        </div>
        {tab === "vm" && (
          <div className="space-y-1">
            {host.vms.map(v => (
              <div key={v.name} className="flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-muted/40 text-xs">
                <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", v.status === "poweredOn" ? "bg-green-500" : "bg-muted-foreground")} />
                <span className="font-medium text-foreground w-32 truncate">{v.name}</span>
                <Badge variant="outline" className="text-[9px] h-4 px-1">{v.os}</Badge>
                <div className="flex items-center gap-1 ml-auto">
                  <Cpu className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">{v.cpu}c</span>
                </div>
                <div className="flex items-center gap-1">
                  <MemoryStick className="h-3 w-3 text-muted-foreground" />
                  <span className="text-muted-foreground">{v.mem}GB</span>
                </div>
                <span className={cn("text-[10px] font-medium", v.cpuMhz > 3000 ? "text-amber-500" : "text-muted-foreground")}>
                  {v.cpuMhz.toLocaleString()} MHz
                </span>
              </div>
            ))}
          </div>
        )}
        {tab === "ds" && (
          <div className="space-y-2">
            {host.dataStores.map(d => (
              <div key={d.name} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-muted/40 text-xs">
                <HardDrive className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="font-medium text-foreground w-28 truncate">{d.name}</span>
                <Badge variant="outline" className="text-[9px] h-4 px-1">{d.type}</Badge>
                <div className="flex-1 flex items-center gap-2 ml-2">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className={cn("h-full rounded-full", healthBg(d.usedPct))} style={{ width: `${d.usedPct}%` }} />
                  </div>
                  <span className={cn("text-[10px] font-semibold w-8 text-right tabular-nums", healthColor(d.usedPct))}>{d.usedPct}%</span>
                </div>
                <span className="text-muted-foreground text-right w-24">{d.usedTB.toFixed(2)} / {d.capTB.toFixed(2)} TB</span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const VM_PAGE_SIZE = 10;

/* ─────────────────── Main Page ─────────────────── */
export default function OnPremise() {
  const [filterDc, setFilterDc]      = useState("all");
  const [filterCluster, setFilterCluster] = useState("all");
  const [selectedHost, setSelectedHost]   = useState<string | null>(null);
  const [dcExpanded, setDcExpanded]       = useState<Record<string, boolean>>({ dc1: true, dc2: true });
  const [vmPage, setVmPage]               = useState(1);
  const [hostView, setHostView]           = useState<"list" | "grid">("list");
  const [bottomTab, setBottomTab]         = useState<"vms" | "datastores">("vms");

  // Derived data
  const allClusters = INFRA.flatMap(dc => dc.clusters.map(cl => ({ ...cl, dcId: dc.id, dcName: dc.name })));
  const visibleClusters = allClusters.filter(cl =>
    (filterDc === "all" || cl.dcId === filterDc) &&
    (filterCluster === "all" || cl.id === filterCluster)
  );
  const visibleHosts = visibleClusters.flatMap(cl =>
    cl.hosts.map(h => ({ ...h, dcId: cl.dcId, dcName: cl.dcName, clusterId: cl.id, clusterName: cl.name }))
  );

  const allHosts = INFRA.flatMap(dc => dc.clusters.flatMap(cl => cl.hosts));
  const allVMs   = allHosts.flatMap(h => h.vms);

  const aggCpuPct  = Math.round(visibleHosts.reduce((a, h) => a + h.cpuUsedPct, 0) / (visibleHosts.length || 1));
  const aggMemPct  = Math.round(visibleHosts.reduce((a, h) => a + h.memUsedPct, 0) / (visibleHosts.length || 1));
  const aggStorPct = Math.round(visibleHosts.reduce((a, h) => a + h.storUsedPct, 0) / (visibleHosts.length || 1));
  const totalCpuCores = visibleHosts.reduce((a, h) => a + h.cpuCores, 0);
  const totalMemGB    = visibleHosts.reduce((a, h) => a + h.memGB, 0);
  const totalStorTB   = visibleHosts.reduce((a, h) => a + h.storTB, 0);

  const criticalHosts = allHosts.filter(h => h.status === "critical").length;
  const warningHosts  = allHosts.filter(h => h.status === "warning").length;
  const healthyHosts  = allHosts.filter(h => h.status === "healthy").length;

  const selHostInfo = selectedHost
    ? visibleHosts.find(h => h.id === selectedHost) ?? null
    : null;

  // Group visible hosts by DC for the map
  const hostsByDc = useMemo(() => {
    const map: Record<string, typeof visibleHosts> = {};
    for (const h of visibleHosts) {
      if (!map[h.dcId]) map[h.dcId] = [];
      map[h.dcId].push(h);
    }
    return map;
  }, [visibleHosts]);

  const filteredClusters = filterDc === "all"
    ? allClusters
    : allClusters.filter(cl => cl.dcId === filterDc);

  return (
    <div className="p-5 space-y-4">
      {/* ── Header ── */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
            <Server className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h1 className="text-base font-bold text-foreground">On-Premise Infrastructure</h1>
            <p className="text-xs text-muted-foreground">VMware vCenter · CloudcadiOnpremise</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Select value={filterDc} onValueChange={v => { setFilterDc(v); setFilterCluster("all"); }}>
            <SelectTrigger className="h-8 text-xs w-40 border-cloud-border">
              <SelectValue placeholder="All Datacenters" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Datacenters</SelectItem>
              {INFRA.map(dc => <SelectItem key={dc.id} value={dc.id}>{dc.name}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterCluster} onValueChange={setFilterCluster}>
            <SelectTrigger className="h-8 text-xs w-40 border-cloud-border">
              <SelectValue placeholder="All Clusters" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Clusters</SelectItem>
              {filteredClusters.map(cl => <SelectItem key={cl.id} value={cl.id}>{cl.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>


      {/* ── KPI Strip ── */}
      <div className="grid grid-cols-3 lg:grid-cols-6 gap-2">
        {[
          { icon: Building2, label: "Datacenters",  value: INFRA.length,                             color: "text-primary" },
          { icon: Layers,    label: "Clusters",     value: INFRA.flatMap(d => d.clusters).length,    color: "text-primary" },
          { icon: Server,    label: "Hosts",        value: allHosts.length,                          color: "text-primary" },
          { icon: Monitor,   label: "Virtual Machines", value: allVMs.length,                        color: "text-primary" },
          { icon: AlertTriangle, label: "Warnings", value: warningHosts,                             color: warningHosts > 0 ? "text-amber-500" : "text-muted-foreground" },
          { icon: XCircle,   label: "Critical",     value: criticalHosts,                            color: criticalHosts > 0 ? "text-destructive" : "text-muted-foreground" },
        ].map(k => (
          <Card key={k.label} className="border-cloud-border">
            <CardContent className="p-3 flex items-center gap-2">
              <k.icon className={cn("h-4 w-4 shrink-0", k.color)} />
              <div className="min-w-0">
                <p className="text-[10px] text-muted-foreground leading-tight truncate">{k.label}</p>
                <p className={cn("text-lg font-bold leading-tight tabular-nums", k.color)}>{k.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* ── Resource Overview ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <ResourceCard
          label="CPU Utilization" icon={Cpu}
          usedPct={aggCpuPct} usedVal={Math.round(totalCpuCores * aggCpuPct / 100).toString()} capVal={totalCpuCores.toString()} unit="Cores"
          trend={CPU_TREND} color={aggCpuPct >= 85 ? "#ef4444" : aggCpuPct >= 65 ? "#f59e0b" : "#3B82F6"}
        />
        <ResourceCard
          label="Memory Utilization" icon={MemoryStick}
          usedPct={aggMemPct} usedVal={(totalMemGB * aggMemPct / 100).toFixed(1)} capVal={totalMemGB.toFixed(1)} unit="GB"
          trend={MEM_TREND} color={aggMemPct >= 85 ? "#ef4444" : aggMemPct >= 65 ? "#f59e0b" : "#8B5CF6"}
        />
        <ResourceCard
          label="Storage Utilization" icon={HardDrive}
          usedPct={aggStorPct} usedVal={(totalStorTB * aggStorPct / 100).toFixed(2)} capVal={totalStorTB.toFixed(2)} unit="TB"
          trend={CPU_TREND.map(d => ({ ...d, v: Math.round(d.v * 0.4) }))} color={aggStorPct >= 85 ? "#ef4444" : aggStorPct >= 65 ? "#f59e0b" : "#10B981"}
        />
      </div>

      {/* ── Host Health Map ── */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2 pt-3 px-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Host Health Map</h2>
              <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-green-500" /> Healthy ({healthyHosts})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-amber-400" /> Warning ({warningHosts})</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-destructive" /> Critical ({criticalHosts})</span>
              </div>
            </div>
            {/* View toggle */}
            <div className="flex items-center rounded-md border border-cloud-border overflow-hidden text-[11px]">
              <button onClick={() => setHostView("list")}
                className={cn("px-3 py-1.5 flex items-center gap-1.5 transition-colors", hostView === "list" ? "bg-primary text-primary-foreground" : "hover:bg-cloud-light text-muted-foreground")}>
                <svg className="h-3 w-3" fill="none" viewBox="0 0 16 16"><rect x="1" y="3" width="14" height="2" rx="1" fill="currentColor"/><rect x="1" y="7" width="14" height="2" rx="1" fill="currentColor"/><rect x="1" y="11" width="14" height="2" rx="1" fill="currentColor"/></svg>
                List
              </button>
              <button onClick={() => setHostView("grid")}
                className={cn("px-3 py-1.5 flex items-center gap-1.5 transition-colors border-l border-cloud-border", hostView === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-cloud-light text-muted-foreground")}>
                <svg className="h-3 w-3" fill="none" viewBox="0 0 16 16"><rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor"/><rect x="9" y="1" width="6" height="6" rx="1" fill="currentColor"/><rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor"/><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor"/></svg>
                Grid
              </button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-3">
          <div className="space-y-4">
            {Object.entries(hostsByDc).map(([dcId, hosts]) => {
              const dc = INFRA.find(d => d.id === dcId)!;
              const open = dcExpanded[dcId] !== false;
              return (
                <div key={dcId}>
                  <button
                    onClick={() => setDcExpanded(p => ({ ...p, [dcId]: !open }))}
                    className="flex items-center gap-2 mb-2 text-xs font-semibold text-foreground hover:text-primary transition-colors"
                  >
                    {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                    <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                    {dc.name}
                    <span className="text-muted-foreground font-normal">— {dc.location}</span>
                    <Badge variant="outline" className="text-[9px] font-normal h-4 px-1.5">{hosts.length} hosts</Badge>
                  </button>

                  {open && hostView === "list" && (
                    <div className="rounded-md border border-cloud-border overflow-hidden">
                      <table className="w-full text-xs">
                        <thead>
                          <tr className="bg-muted/30 border-b border-cloud-border text-muted-foreground">
                            <th className="text-left px-3 py-2 font-medium">Host</th>
                            <th className="text-left px-3 py-2 font-medium">Cluster</th>
                            <th className="px-3 py-2 font-medium text-center w-28">CPU</th>
                            <th className="px-3 py-2 font-medium text-center w-28">Memory</th>
                            <th className="px-3 py-2 font-medium text-center w-28">Disk</th>
                            <th className="text-center px-3 py-2 font-medium">VMs</th>
                            <th className="text-right px-3 py-2 font-medium">Uptime</th>
                            <th className="text-right px-3 py-2 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {hosts.map(h => (
                            <tr
                              key={h.id}
                              onClick={() => setSelectedHost(selectedHost === h.id ? null : h.id)}
                              className={cn(
                                "border-b border-cloud-border/50 cursor-pointer transition-colors hover:bg-cloud-light/40",
                                selectedHost === h.id && "bg-primary/5 hover:bg-primary/5"
                              )}
                            >
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-2">
                                  <span className={cn("h-2 w-2 rounded-full shrink-0", statusDot(h.status))} />
                                  <span className="font-medium text-foreground">{h.name}</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-muted-foreground">{h.clusterName}</td>
                              {/* CPU bar */}
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className={cn("h-full rounded-full", healthBg(h.cpuUsedPct))} style={{ width: `${h.cpuUsedPct}%` }} />
                                  </div>
                                  <span className={cn("w-8 text-right font-semibold tabular-nums text-[11px]", healthColor(h.cpuUsedPct))}>{h.cpuUsedPct}%</span>
                                </div>
                              </td>
                              {/* Mem bar */}
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className={cn("h-full rounded-full", healthBg(h.memUsedPct))} style={{ width: `${h.memUsedPct}%` }} />
                                  </div>
                                  <span className={cn("w-8 text-right font-semibold tabular-nums text-[11px]", healthColor(h.memUsedPct))}>{h.memUsedPct}%</span>
                                </div>
                              </td>
                              {/* Disk bar */}
                              <td className="px-3 py-2">
                                <div className="flex items-center gap-1.5">
                                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                    <div className={cn("h-full rounded-full", healthBg(h.storUsedPct))} style={{ width: `${h.storUsedPct}%` }} />
                                  </div>
                                  <span className={cn("w-8 text-right font-semibold tabular-nums text-[11px]", healthColor(h.storUsedPct))}>{h.storUsedPct}%</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-center">
                                <div className="flex items-center justify-center gap-1">
                                  <Monitor className="h-3 w-3 text-muted-foreground" />
                                  <span className="font-medium text-foreground">{h.vmCount}</span>
                                </div>
                              </td>
                              <td className="px-3 py-2 text-right text-muted-foreground">{h.uptime}</td>
                              <td className="px-3 py-2 text-right">
                                <span className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-full border capitalize", statusBadge(h.status))}>
                                  {h.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {open && hostView === "grid" && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2">
                      {hosts.map(h => (
                        <HostCard
                          key={h.id} host={h} dcName={h.dcName} clusterName={h.clusterName}
                          selected={selectedHost === h.id}
                          onClick={() => setSelectedHost(selectedHost === h.id ? null : h.id)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* ── Host Detail Panel (when selected) ── */}
      {selHostInfo && (
        <DetailPanel host={selHostInfo} dcName={selHostInfo.dcName} clusterName={selHostInfo.clusterName} />
      )}

      {/* ── Bottom Tabs: All VMs + Data Stores ── */}
      {(() => {
        const sortedVMs = [...allVMs].sort((a, b) => b.cpuMhz - a.cpuMhz);
        const totalPages = Math.ceil(sortedVMs.length / VM_PAGE_SIZE);
        const pageVMs = sortedVMs.slice((vmPage - 1) * VM_PAGE_SIZE, vmPage * VM_PAGE_SIZE);
        const allDataStores = allHosts.flatMap(h =>
          h.dataStores.map(ds => ({ ...ds, hostName: h.name, freeTB: +(ds.capTB - ds.usedTB).toFixed(2) }))
        );
        return (
          <Card className="border-cloud-border">
            <CardContent className="px-4 pb-3 pt-4">
              <Tabs value={bottomTab} onValueChange={v => setBottomTab(v as "vms" | "datastores")}>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <TabsList>
                    <TabsTrigger value="vms">
                      All Virtual Machines
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-muted/60 tabular-nums">{allVMs.length}</span>
                    </TabsTrigger>
                    <TabsTrigger value="datastores">
                      Data Stores
                      <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] bg-muted/60 tabular-nums">{allDataStores.length}</span>
                    </TabsTrigger>
                  </TabsList>
                  {bottomTab === "vms" && (
                    <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
                      <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-green-500" /> {allVMs.filter(v => v.status === "poweredOn").length} On</span>
                      <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-muted-foreground" /> {allVMs.filter(v => v.status === "poweredOff").length} Off</span>
                    </div>
                  )}
                </div>

                <TabsContent value="vms" className="mt-0">
                  <>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[640px]">
                      <thead>
                        <tr className="border-b border-cloud-border text-muted-foreground">
                          <th className="text-left py-2 font-medium">VM Name</th>
                          <th className="text-left py-2 font-medium">Status</th>
                          <th className="text-left py-2 font-medium">OS</th>
                          <th className="text-right py-2 font-medium">vCPU</th>
                          <th className="text-right py-2 font-medium">Memory (GB)</th>
                          <th className="text-right py-2 font-medium">CPU Usage (MHz)</th>
                          <th className="text-right py-2 font-medium">Mem Usage (GB)</th>
                          <th className="py-2 font-medium w-24">CPU Load</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pageVMs.map((v, i) => {
                          const loadPct = Math.min(Math.round(v.cpuMhz / 100), 100);
                          return (
                            <tr key={`${v.name}-${i}`} className="border-b border-cloud-border/40 hover:bg-cloud-light/30">
                              <td className="py-2 font-medium text-foreground">{v.name}</td>
                              <td className="py-2">
                                <span className={cn("px-1.5 py-0.5 rounded-full text-[10px] font-medium border",
                                  v.status === "poweredOn" ? "bg-green-50 text-green-700 border-green-200" : "bg-muted text-muted-foreground border-muted")}>
                                  {v.status === "poweredOn" ? "On" : "Off"}
                                </span>
                              </td>
                              <td className="py-2 text-muted-foreground">{v.os}</td>
                              <td className="py-2 text-right">{v.cpu}</td>
                              <td className="py-2 text-right">{v.mem}</td>
                              <td className={cn("py-2 text-right font-medium tabular-nums", v.cpuMhz > 4000 ? "text-destructive" : v.cpuMhz > 2000 ? "text-amber-500" : "text-foreground")}>
                                {v.cpuMhz.toLocaleString()}
                              </td>
                              <td className="py-2 text-right">{v.memUsedGB.toFixed(2)}</td>
                              <td className="py-2 w-24">
                                <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div className={cn("h-full rounded-full", healthBg(loadPct))} style={{ width: `${loadPct}%` }} />
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {/* Pagination */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-cloud-border">
                    <span className="text-[11px] text-muted-foreground">
                      Showing {(vmPage - 1) * VM_PAGE_SIZE + 1}–{Math.min(vmPage * VM_PAGE_SIZE, allVMs.length)} of {allVMs.length}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setVmPage(p => Math.max(1, p - 1))}
                        disabled={vmPage === 1}
                        className="h-7 w-7 flex items-center justify-center rounded-md border border-cloud-border text-xs hover:bg-cloud-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >‹</button>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                        <button
                          key={p}
                          onClick={() => setVmPage(p)}
                          className={cn(
                            "h-7 w-7 flex items-center justify-center rounded-md text-xs font-medium transition-colors",
                            p === vmPage ? "bg-primary text-primary-foreground" : "border border-cloud-border hover:bg-cloud-light"
                          )}
                        >{p}</button>
                      ))}
                      <button
                        onClick={() => setVmPage(p => Math.min(totalPages, p + 1))}
                        disabled={vmPage === totalPages}
                        className="h-7 w-7 flex items-center justify-center rounded-md border border-cloud-border text-xs hover:bg-cloud-light disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                      >›</button>
                    </div>
                  </div>
                  </>
                </TabsContent>

                <TabsContent value="datastores" className="mt-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs min-w-[560px]">
                      <thead>
                        <tr className="border-b border-cloud-border text-muted-foreground">
                          <th className="text-left py-2 font-medium">Data Store Name</th>
                          <th className="text-left py-2 font-medium">Host</th>
                          <th className="text-left py-2 font-medium">Type</th>
                          <th className="text-right py-2 font-medium">Total Capacity</th>
                          <th className="text-right py-2 font-medium">Free Space</th>
                          <th className="py-2 font-medium w-28 text-center">Usage</th>
                        </tr>
                      </thead>
                      <tbody>
                      {allDataStores.map((ds, i) => (
                        <tr key={`${ds.name}-${i}`} className="border-b border-cloud-border/40 hover:bg-cloud-light/30">
                          <td className="py-2 font-medium text-foreground">
                            <div className="flex items-center gap-2">
                              <HardDrive className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                              {ds.name}
                            </div>
                          </td>
                          <td className="py-2 text-muted-foreground">{ds.hostName}</td>
                          <td className="py-2">
                            <Badge variant="outline" className="text-[9px] h-4 px-1.5 font-normal">{ds.type}</Badge>
                          </td>
                          <td className="py-2 text-right tabular-nums">{ds.capTB.toFixed(2)} TB</td>
                          <td className={cn("py-2 text-right tabular-nums font-medium", ds.freeTB < 0.5 ? "text-destructive" : ds.freeTB < 1.5 ? "text-amber-500" : "text-green-600")}>
                            {ds.freeTB.toFixed(2)} TB
                          </td>
                          <td className="py-2 w-28">
                            <div className="flex items-center gap-2">
                              <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                                <div className={cn("h-full rounded-full", healthBg(ds.usedPct))} style={{ width: `${ds.usedPct}%` }} />
                              </div>
                              <span className={cn("text-[10px] font-semibold w-7 text-right tabular-nums", healthColor(ds.usedPct))}>{ds.usedPct}%</span>
                            </div>
                          </td>
                        </tr>
                      ))}
                      </tbody>
                    </table>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        );
      })()}
    </div>
  );
}
