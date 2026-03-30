import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, Info, Loader2, Building2, Wifi, RefreshCw } from "lucide-react";

const dataSources = [
  { id: "aws-demo", label: "aws / Demo", onboarded: true, accountId: "9f4e9d87-bab6-4518-b071-d541ddfb1be1", workspaces: [{ name: "workspace", tier: "PREMIUM", id: "4096417225701072" }] },
  { id: "aws-amadis", label: "aws / Amadis-AWS2", onboarded: false, accountId: "", workspaces: [] },
  { id: "azure-prod", label: "azure / Production", onboarded: true, accountId: "ab12cd34-ef56-7890-gh12-ij34kl56mn78", workspaces: [{ name: "analytics-ws", tier: "STANDARD", id: "8834521009443256" }, { name: "ml-workspace", tier: "PREMIUM", id: "7721093456221890" }] },
];

export default function DatabricksTab() {
  const [selectedSource, setSelectedSource] = useState(dataSources[0].id);
  const [accountId, setAccountId] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [wsPage, setWsPage] = useState(0);

  const source = dataSources.find((s) => s.id === selectedSource)!;
  const wsPerPage = 3;
  const totalPages = Math.max(1, Math.ceil(source.workspaces.length / wsPerPage));
  const pagedWorkspaces = source.workspaces.slice(wsPage * wsPerPage, (wsPage + 1) * wsPerPage);

  const handleFetch = () => {
    setIsFetching(true);
    setTimeout(() => setIsFetching(false), 1500);
  };

  return (
    <div className="space-y-4">
      {/* Data Source Selector */}
      <div className="flex items-center gap-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Data Source</span>
        <Select value={selectedSource} onValueChange={(v) => { setSelectedSource(v); setWsPage(0); }}>
          <SelectTrigger className="h-7 text-xs w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            {dataSources.map((ds) => (
              <SelectItem key={ds.id} value={ds.id}>
                <span className="flex items-center gap-2">
                  {ds.label}
                  {ds.onboarded && <Check className="h-3 w-3 text-success" />}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {source.onboarded ? (
        /* ── Onboarded View ── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Account Details */}
          <Card className="border-cloud-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Account Details</CardTitle>
                <Badge variant="outline" className="bg-success/5 text-success border-success/30 text-[10px] h-5 gap-1">
                  <Check className="h-2.5 w-2.5" /> Connected
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-3">
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Account ID</label>
                <div className="text-xs font-mono bg-muted/40 rounded-md px-2.5 py-2 border border-cloud-border text-foreground leading-relaxed break-all">
                  {source.accountId}
                </div>
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Data Source</label>
                <div className="text-xs bg-muted/40 rounded-md px-2.5 py-2 border border-cloud-border text-foreground">
                  {source.label}
                </div>
              </div>
              <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 w-full" onClick={handleFetch} disabled={isFetching}>
                {isFetching ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
                {isFetching ? "Syncing…" : "Fetch Workspaces"}
              </Button>
            </CardContent>
          </Card>

          {/* Workspace Details */}
          <Card className="border-cloud-border">
            <CardHeader className="pb-2 pt-4 px-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Workspace Details</CardTitle>
                <span className="text-[10px] text-muted-foreground">{source.workspaces.length} workspace{source.workspaces.length !== 1 ? "s" : ""}</span>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-2">
              {pagedWorkspaces.length === 0 ? (
                <p className="text-xs text-muted-foreground py-2">No workspaces found.</p>
              ) : (
                pagedWorkspaces.map((ws) => (
                  <div key={ws.id} className="flex items-center justify-between rounded-md border border-cloud-border bg-muted/20 px-3 py-2.5 hover:bg-muted/30 transition-colors">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-medium text-foreground">{ws.name}</span>
                        <Badge variant="outline" className={`text-[9px] px-1.5 py-0 h-4 font-semibold ${ws.tier === "PREMIUM" ? "border-warning/40 text-warning bg-warning/5" : "border-muted-foreground/30 text-muted-foreground"}`}>{ws.tier}</Badge>
                      </div>
                      <span className="text-[10px] text-muted-foreground">ID: {ws.id}</span>
                    </div>
                    <Badge variant="outline" className="bg-success/5 text-success border-success/30 text-[10px] h-5 gap-1 shrink-0">
                      <Check className="h-2.5 w-2.5" /> Connected
                    </Badge>
                  </div>
                ))
              )}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-1">
                  <Button variant="ghost" size="icon" className="h-6 w-6" disabled={wsPage === 0} onClick={() => setWsPage((p) => p - 1)}>
                    <ChevronLeft className="h-3 w-3" />
                  </Button>
                  <span className="text-[10px] text-muted-foreground">{wsPage + 1} / {totalPages}</span>
                  <Button variant="ghost" size="icon" className="h-6 w-6" disabled={wsPage >= totalPages - 1} onClick={() => setWsPage((p) => p + 1)}>
                    <ChevronRight className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        /* ── Not Onboarded View ── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Create Account Form */}
          <Card className="border-cloud-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Create Account</CardTitle>
              <p className="text-[11px] text-muted-foreground">Enter Databricks credentials to onboard this data source</p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Account ID</label>
                <Input className="h-8 text-xs" placeholder="e.g. 9f4e9d87-bab6-4518-..." value={accountId} onChange={(e) => setAccountId(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Client ID</label>
                <Input className="h-8 text-xs" placeholder="Enter client ID" value={clientId} onChange={(e) => setClientId(e.target.value)} />
              </div>
              <div>
                <label className="text-[11px] text-muted-foreground mb-1 block">Client Secret</label>
                <Input className="h-8 text-xs" type="password" placeholder="Enter client secret" value={clientSecret} onChange={(e) => setClientSecret(e.target.value)} />
              </div>
              <Button size="sm" className="h-7 text-xs" disabled={!accountId || !clientId || !clientSecret}>
                Done
              </Button>
            </CardContent>
          </Card>

          {/* Status Card */}
          <Card className="border-cloud-border">
            <CardContent className="flex items-center gap-3 p-6">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Info className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-foreground">Workspace not found</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">Complete the account setup to discover and connect workspaces for this data source.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
