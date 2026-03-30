import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users, Plus, Edit2, Cloud,
  CheckCircle2, XCircle, Clock, RefreshCw, ArrowLeft, Trash2,
  Database, UserPlus, HelpCircle, MessageCircle,
  Copy, Loader2, Info, ChevronRight, Building2, Settings2, Check,
  Server, Wifi, LayoutGrid
} from "lucide-react";
import { useState, useEffect } from "react";
import type React from "react";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

const dataSources = [
  { id: 1, provider: "Azure", accountName: "prod-azure-sub", accountId: "sub-xxxx-1234", type: "Organization", status: "Connected", resources: 142, monthlyExpense: "$12,450", lastSync: "2 hrs ago" },
  { id: 2, provider: "AWS", accountName: "main-aws-org", accountId: "123456789012", type: "Organization", status: "Connected", resources: 89, monthlyExpense: "$8,320", lastSync: "1 hr ago" },
  { id: 3, provider: "GCP", accountName: "gcp-project-prod", accountId: "gcp-prod-001", type: "Single Account", status: "Syncing", resources: 34, monthlyExpense: "$3,100", lastSync: "5 min ago" },
  { id: 4, provider: "Azure", accountName: "dev-azure-sub", accountId: "sub-xxxx-5678", type: "Single Account", status: "Error", resources: 0, monthlyExpense: "$0", lastSync: "Failed" },
];

/* ── Provider Logo Components ── */
const providerLogoMap: Record<string, React.ReactNode> = {
  AWS: <img src="/aws.svg" alt="AWS" width="26" height="17" className="object-contain" />,
  Azure: <img src="/azure.svg" alt="Azure" width="24" height="24" className="object-contain" />,
  GCP: <img src="/gcp.svg" alt="GCP" width="22" height="19" className="object-contain" />,
  "On-Premise": <img src="/onpremise.svg" alt="On-Premise" className="h-5 w-5 object-contain" />,
};

const providers = [
  { id: "AWS", label: "AWS" },
  { id: "Azure", label: "Azure" },
  { id: "GCP", label: "GCP" },
  { id: "On-Premise", label: "On-Premise" },
];

function DataSourceList() {
  const connectedCount = dataSources.filter((d) => d.status === "Connected").length;
  const totalResources = dataSources.reduce((a, d) => a + d.resources, 0);

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Sources */}
        <div className="rounded-xl border border-cloud-border bg-white p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <Cloud className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Total Sources</p>
            <p className="text-2xl font-bold text-foreground leading-tight">{dataSources.length}</p>
          </div>
        </div>
        {/* Connected */}
        <div className="rounded-xl border border-cloud-border bg-white p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <Wifi className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Connected</p>
            <p className="text-2xl font-bold text-foreground leading-tight">{connectedCount}</p>
          </div>
        </div>
        {/* Total Resources */}
        <div className="rounded-xl border border-cloud-border bg-white p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <Server className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Total Resources</p>
            <p className="text-2xl font-bold text-foreground leading-tight">{totalResources}</p>
          </div>
        </div>
        {/* Providers */}
        <div className="rounded-xl border border-cloud-border bg-white p-4 flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <LayoutGrid className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="text-[11px] text-muted-foreground font-medium">Providers</p>
            <p className="text-2xl font-bold text-foreground leading-tight">{new Set(dataSources.map((d) => d.provider)).size}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium">Connected Data Sources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-cloud-border text-muted-foreground">
                  <th className="text-left py-2.5 font-medium">Provider</th>
                  <th className="text-left py-2.5 font-medium">Account Name</th>
                  <th className="text-left py-2.5 font-medium">Type</th>
                  <th className="text-center py-2.5 font-medium">Resources</th>
                  <th className="text-right py-2.5 font-medium">Monthly Expense</th>
                  <th className="text-center py-2.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dataSources.map((ds) => (
                  <tr key={ds.id} className="border-b border-cloud-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        {providerLogoMap[ds.provider] ?? <span>{ds.provider}</span>}
                        <span className="text-foreground">{ds.provider}</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-muted-foreground">{ds.accountName}</td>
                    <td className="py-2.5"><Badge variant="outline" className="text-xs">{ds.type}</Badge></td>
                    <td className="py-2.5 text-center text-muted-foreground">{ds.resources}</td>
                    <td className="py-2.5 text-right text-muted-foreground">{ds.monthlyExpense}</td>
                    <td className="py-2.5 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/* ── Azure Tenant Onboarding Wizard (3-step) ── */
function AzureTenantWizard() {
  const [step, setStep] = useState<1 | 2 | "validating" | 3>(1);
  const [accountName, setAccountName] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [clientId, setClientId] = useState("");
  const [workspaceId, setWorkspaceId] = useState("");
  const [dcrName, setDcrName] = useState("");
  const [storageAccount, setStorageAccount] = useState("");
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [selectedSubs, setSelectedSubs] = useState<number[]>([]);

  const oidcFields = [
    { label: "Issuer", value: "https://accounts.google.com" },
    { label: "Subject", value: "" },
    { label: "Audience", value: "api://AzureADTokenExchange" },
  ];

  const step1Valid = !!(accountName && tenantId && clientId);
  const step2Valid = !!(workspaceId && dcrName && storageAccount);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1500);
  };

  useEffect(() => {
    if (step === "validating") {
      const t = setTimeout(() => setStep(3), 2500);
      return () => clearTimeout(t);
    }
  }, [step]);

  const mockSubscriptions = [
    { name: "Microsoft Partner Network", workspaceId: "b604a010-080c-411f-88cb-f024e2612d94" },
    { name: "AmadisMCA", workspaceId: "b604a010-080c-411f-88cb-f024e2612d94" },
  ];

  const stepDefs = [
    { num: 1, label: "Credentials" },
    { num: 2, label: "Data Collection" },
    { num: 3, label: "Confirmation" },
  ];
  const currentNum = step === "validating" ? 2 : (step as number);

  const StepIndicator = () => (
    <div className="flex items-center mb-5">
      {stepDefs.map((s, i) => {
        const done = currentNum > s.num;
        const active = currentNum === s.num;
        return (
          <div key={s.num} className="flex items-center min-w-0 flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all",
                active ? "bg-primary text-white" : done ? "bg-primary/15 text-primary border border-primary/30" : "bg-muted text-muted-foreground border border-cloud-border"
              )}>
                {done ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className={cn("text-xs font-medium whitespace-nowrap", active ? "text-foreground" : done ? "text-primary" : "text-muted-foreground")}>
                {s.label}
              </span>
            </div>
            {i < stepDefs.length - 1 && (
              <div className={cn("flex-1 h-px mx-3 min-w-[8px]", done ? "bg-primary/30" : "bg-cloud-border")} />
            )}
          </div>
        );
      })}
    </div>
  );

  /* Validating */
  if (step === "validating") {
    return (
      <div>
        <StepIndicator />
        <div className="flex flex-col items-center justify-center py-10 gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-7 w-7 text-primary animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-foreground">Validating credentials…</p>
            <p className="text-xs text-muted-foreground mt-1">Please wait while we verify your Azure credentials.</p>
          </div>
          <div className="w-56 h-1.5 bg-muted rounded-full overflow-hidden mt-1">
            <div className="h-full bg-primary rounded-full" style={{ animation: "progress 2.5s linear forwards" }} />
          </div>
        </div>
      </div>
    );
  }

  /* Step 3: Confirmation */
  if (step === 3) {
    const InfoRow = ({ label, value }: { label: string; value: string }) => (
      <div className="flex items-start gap-3 py-2 px-3 border-b border-cloud-border/40 last:border-0">
        <span className="text-[11px] text-muted-foreground min-w-[110px] shrink-0 pt-px">{label}</span>
        <span className="text-[11px] text-foreground font-medium break-all">{value || "—"}</span>
      </div>
    );
    const SectionCard = ({ icon: Icon, title, color, children }: { icon: React.ElementType; title: string; color: string; children: React.ReactNode }) => (
      <div className="rounded-xl border border-cloud-border overflow-hidden">
        <div className={cn("flex items-center gap-2 px-3 py-2 border-b border-cloud-border", color)}>
          <Icon className="h-3.5 w-3.5" />
          <p className="text-[10px] font-bold uppercase tracking-wider">{title}</p>
        </div>
        <div>{children}</div>
      </div>
    );
    return (
      <div>
        <StepIndicator />
        {/* Review banner */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-primary/5 border border-primary/15 mb-3">
          <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Review your configuration</p>
            <p className="text-[10px] text-muted-foreground">Verify the details below before completing setup.</p>
          </div>
        </div>
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <SectionCard icon={Settings2} title="Credentials" color="bg-blue-50 text-blue-700 border-blue-100">
              <InfoRow label="Account name" value={accountName} />
              <InfoRow label="Tenant ID" value={tenantId} />
              <InfoRow label="Client ID" value={clientId} />
            </SectionCard>
            <SectionCard icon={Database} title="Data Collection" color="bg-blue-50 text-blue-700 border-blue-100">
              <InfoRow label="Workspace ID" value={workspaceId} />
              <InfoRow label="DCR name" value={dcrName} />
              <InfoRow label="Storage account" value={storageAccount} />
            </SectionCard>
          </div>
          {/* Subscriptions */}
          <div className="rounded-xl border border-cloud-border overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-b border-blue-100 text-blue-700">
              <Building2 className="h-3.5 w-3.5" />
              <p className="text-[10px] font-bold uppercase tracking-wider flex-1">Subscriptions</p>
              <span className="text-[10px] font-normal text-blue-600">{selectedSubs.length} of {mockSubscriptions.length} selected</span>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/20 border-b border-cloud-border">
                  <th className="w-9 py-2 px-3">
                    <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                      checked={selectedSubs.length === mockSubscriptions.length && mockSubscriptions.length > 0}
                      onChange={e => setSelectedSubs(e.target.checked ? mockSubscriptions.map((_, i) => i) : [])} />
                  </th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Subscription</th>
                  <th className="text-left py-2 px-3 font-medium text-muted-foreground">Workspace ID</th>
                </tr>
              </thead>
              <tbody>
                {mockSubscriptions.map((s, i) => {
                  const checked = selectedSubs.includes(i);
                  return (
                    <tr key={i}
                      className={cn("border-b border-cloud-border/40 last:border-0 cursor-pointer transition-colors", checked ? "bg-primary/5" : "hover:bg-muted/20")}
                      onClick={() => setSelectedSubs(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])}>
                      <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                        <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                          checked={checked} onChange={() => setSelectedSubs(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i])} />
                      </td>
                      <td className="py-2.5 px-3 font-medium text-foreground">{s.name}</td>
                      <td className="py-2.5 px-3 text-primary font-mono text-[10px]">{s.workspaceId}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-cloud-border">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setStep(2)}>Back</Button>
          <Button size="sm" className="h-8 text-xs" disabled={selectedSubs.length === 0} onClick={() => setStep(1)}>Done</Button>
        </div>
      </div>
    );
  }

  /* Step 2: Data Collection */
  if (step === 2) {
    return (
      <div>
        <StepIndicator />
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Workspace ID <span className="text-destructive">*</span></Label>
              <p className="text-[10px] text-muted-foreground leading-relaxed">Azure Portal → Log Analytics workspaces → select your workspace → copy the Workspace ID.</p>
              <Input className="h-8 text-xs" placeholder="Enter Workspace ID" value={workspaceId} onChange={e => setWorkspaceId(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium">DCR name <span className="text-destructive">*</span></Label>
              <p className="text-[10px] text-muted-foreground leading-relaxed">Azure Portal → Data Collection Rules → select the rule created during setup.</p>
              <Input className="h-8 text-xs" placeholder="Enter DCR name" value={dcrName} onChange={e => setDcrName(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs font-medium">Storage account name <span className="text-destructive">*</span></Label>
              <p className="text-[10px] text-muted-foreground leading-relaxed">Azure Portal → Storage accounts → select the account created during setup.</p>
              <Input className="h-8 text-xs" placeholder="Enter storage account name" value={storageAccount} onChange={e => setStorageAccount(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-cloud-border">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setStep(1)}>Back</Button>
          <Button size="sm" className="h-8 text-xs" disabled={!step2Valid} onClick={() => setStep("validating")}>Next</Button>
        </div>
      </div>
    );
  }

  /* Step 1: Credentials */
  return (
    <div>
      <StepIndicator />
      <div className="grid grid-cols-3 gap-2 mb-4">
        {oidcFields.map((f) => (
          <div key={f.label} className="flex items-center justify-between px-2.5 py-2 rounded-lg border border-cloud-border bg-muted/20 text-xs gap-1 min-w-0">
            <span className="truncate min-w-0"><span className="font-medium text-foreground">{f.label}:</span>{" "}<span className="text-muted-foreground">{f.value}</span></span>
            <button onClick={() => handleCopy(f.value, f.label)} className="shrink-0 text-muted-foreground hover:text-primary transition-colors">
              {copiedField === f.label ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
            </button>
          </div>
        ))}
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-medium">Account Name <span className="text-destructive">*</span></Label>
            <Input className="h-8 text-xs" placeholder="e.g., prod-azure-account" value={accountName} onChange={e => setAccountName(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-medium">Tenant ID <span className="text-destructive">*</span></Label>
            <p className="text-[10px] text-muted-foreground leading-relaxed">Azure Portal → Microsoft Entra ID → App registration → Directory (tenant) ID.</p>
            <Input className="h-8 text-xs" placeholder="Enter Tenant ID" value={tenantId} onChange={e => setTenantId(e.target.value)} />
          </div>
          <div className="space-y-1">
            <Label className="text-xs font-medium">Client ID <span className="text-destructive">*</span></Label>
            <p className="text-[10px] text-muted-foreground leading-relaxed">Azure Portal → Microsoft Entra ID → App registration → Application (client) ID.</p>
            <Input className="h-8 text-xs" placeholder="Enter Client ID" value={clientId} onChange={e => setClientId(e.target.value)} />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-cloud-border">
        <Button size="sm" className="h-8 text-xs" disabled={!step1Valid} onClick={() => setStep(2)}>Next</Button>
      </div>
    </div>
  );
}

/* ── AWS Auto-Setup Wizard (3-step) ── */
function AwsAutoSetupWizard({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState<1 | "fetching" | 3>(1);
  const [costExportPath, setCostExportPath] = useState("");
  const [selectedAccounts, setSelectedAccounts] = useState<number[]>([]);
  const [search, setSearch] = useState("");

  const mockAccounts = [
    { name: "Amadis-CloudCADI", id: "850874728253", type: "Member Account" },
    { name: "Amadis-AWS2",      id: "581302633620", type: "Member Account" },
    { name: "Amadis-AWS2",      id: "543453959859", type: "Member Account" },
  ];

  const stepDefs = [
    { num: 1, label: "Permissions & data export" },
    { num: 2, label: "Fetching accounts" },
    { num: 3, label: "Select accounts" },
  ];
  const currentNum = step === "fetching" ? 2 : (step as number);

  useEffect(() => {
    if (step === "fetching") {
      const t = setTimeout(() => setStep(3), 2500);
      return () => clearTimeout(t);
    }
  }, [step]);

  const toggleAccount = (i: number) =>
    setSelectedAccounts(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  const filteredAccounts = mockAccounts.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.id.includes(search) ||
    a.type.toLowerCase().includes(search.toLowerCase())
  );

  const StepIndicator = () => (
    <div className="flex items-center mb-5">
      {stepDefs.map((s, i) => {
        const done = currentNum > s.num;
        const active = currentNum === s.num;
        return (
          <div key={s.num} className="flex items-center min-w-0 flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all",
                active ? "bg-primary text-white" : done ? "bg-primary/15 text-primary border border-primary/30" : "bg-muted text-muted-foreground border border-cloud-border"
              )}>
                {done ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className={cn("text-xs font-medium whitespace-nowrap", active ? "text-foreground" : done ? "text-primary" : "text-muted-foreground")}>
                {s.label}
              </span>
            </div>
            {i < stepDefs.length - 1 && (
              <div className={cn("flex-1 h-px mx-3 min-w-[8px]", done ? "bg-primary/30" : "bg-cloud-border")} />
            )}
          </div>
        );
      })}
    </div>
  );

  /* Fetching / validating */
  if (step === "fetching") {
    return (
      <div>
        <StepIndicator />
        <div className="flex flex-col items-center justify-center py-10 gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-7 w-7 text-primary animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-foreground">Validating credentials…</p>
            <p className="text-xs text-muted-foreground mt-1">Please wait while we verify your AWS credentials.</p>
          </div>
          <div className="w-56 h-1.5 bg-muted rounded-full overflow-hidden mt-1">
            <div className="h-full bg-primary rounded-full" style={{ animation: "progress 2.5s linear forwards" }} />
          </div>
        </div>
      </div>
    );
  }

  /* Step 3: Select accounts */
  if (step === 3) {
    return (
      <div>
        <StepIndicator />
        <div className="rounded-xl border border-cloud-border overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 border-b border-blue-100 text-blue-700">
            <Building2 className="h-3.5 w-3.5" />
            <p className="text-[10px] font-bold uppercase tracking-wider flex-1">Accounts</p>
            <span className="text-[10px] font-normal text-blue-600">{selectedAccounts.length} of {filteredAccounts.length} selected</span>
          </div>
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-muted/20 border-b border-cloud-border">
                <th className="w-9 py-2 px-3">
                  <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                    checked={selectedAccounts.length === filteredAccounts.length && filteredAccounts.length > 0}
                    onChange={e => setSelectedAccounts(e.target.checked ? filteredAccounts.map((_, i) => i) : [])} />
                </th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Account Name</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Account ID</th>
                <th className="text-left py-2 px-3 font-medium text-muted-foreground">Type</th>
              </tr>
            </thead>
            <tbody>
              {filteredAccounts.map((a, i) => {
                const checked = selectedAccounts.includes(i);
                return (
                  <tr key={i}
                    className={cn("border-b border-cloud-border/40 last:border-0 cursor-pointer transition-colors", checked ? "bg-primary/5" : "hover:bg-muted/20")}
                    onClick={() => toggleAccount(i)}
                  >
                    <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                      <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                        checked={checked} onChange={() => toggleAccount(i)} />
                    </td>
                    <td className="py-2.5 px-3 font-medium text-foreground">{a.name}</td>
                    <td className="py-2.5 px-3 text-primary font-mono text-[10px]">{a.id}</td>
                    <td className="py-2.5 px-3 text-muted-foreground">{a.type}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-cloud-border">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={onBack}>Cancel</Button>
          <Button size="sm" className="h-8 text-xs" disabled={selectedAccounts.length === 0} onClick={onBack}>Done</Button>
        </div>
      </div>
    );
  }

  /* Step 1: Permissions & data export */
  return (
    <div>
      <StepIndicator />
      <div className="grid grid-cols-2 gap-6">
        {/* Left: Grant Permissions */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-foreground">Grant Permissions</p>
          <ol className="space-y-2 text-xs text-muted-foreground list-none">
            <li className="flex gap-2"><span className="font-medium text-foreground shrink-0">1.</span>Download the CloudFormation template.</li>
            <li className="flex gap-2"><span className="font-medium text-foreground shrink-0">2.</span>
              Follow the <span className="text-primary cursor-pointer">CloudCADI onboarding guide</span> to create stack.
            </li>
            <li className="flex gap-2"><span className="font-medium text-foreground shrink-0">3.</span>
              <span><span className="font-bold text-foreground">CloudCADIEC2Role_971650273230</span> role will be granted the following permissions:
                <ul className="mt-1 ml-3 space-y-0.5 list-none">
                  <li className="flex gap-1.5"><span className="text-muted-foreground">◦</span> Organization-level read access</li>
                  <li className="flex gap-1.5"><span className="text-muted-foreground">◦</span> CloudFormation StackSet create &amp; execute access</li>
                </ul>
              </span>
            </li>
          </ol>
        </div>
        {/* Right: Stackset Template */}
        <div className="flex flex-col items-start gap-2 pt-1">
          <p className="text-xs font-semibold text-foreground">Stackset Template</p>
          <Button size="sm" className="h-8 text-xs">Download CloudFormation template</Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mt-6">
        {/* Left: Cost Data Export */}
        <div className="space-y-4">
          <p className="text-sm font-semibold text-foreground">Cost Data Export</p>
          <ol className="space-y-2 text-xs text-muted-foreground list-none">
            <li className="flex gap-2"><span className="font-medium text-foreground shrink-0">1.</span>
              Follow the <span className="text-primary cursor-pointer">CloudCADI onboarding guide</span> for CUR export.
            </li>
            <li className="flex gap-2"><span className="font-medium text-foreground shrink-0">2.</span>Enter the cost export path in the required format.</li>
          </ol>
        </div>
        {/* Right: Cost export path input */}
        <div className="flex flex-col gap-1.5 pt-1">
          <Label className="text-xs font-medium"><span className="text-destructive mr-0.5">*</span>Cost export path <Info className="inline h-3 w-3 text-muted-foreground ml-0.5 mb-0.5" /></Label>
          <Input className="h-8 text-xs" placeholder="bucket/prefix/export" value={costExportPath} onChange={e => setCostExportPath(e.target.value)} />
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-cloud-border">
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={onBack}>Cancel</Button>
        <Button size="sm" className="h-8 text-xs" disabled={!costExportPath} onClick={() => setStep("fetching")}>Next</Button>
      </div>
    </div>
  );
}

/* ── AWS Manual Setup Wizard (2-step) ── */
function AwsManualSetupWizard() {
  const [step, setStep] = useState<1 | "validating" | 2>(1);
  const [accountId, setAccountId] = useState("");
  const [accountName, setAccountName] = useState("");
  const [costExportPath, setCostExportPath] = useState("");
  const [roleArn, setRoleArn] = useState("");

  const stepDefs = [
    { num: 1, label: "Credentials" },
    { num: 2, label: "Confirmation" },
  ];
  const currentNum = step === "validating" ? 1 : (step as number);

  useEffect(() => {
    if (step === "validating") {
      const t = setTimeout(() => setStep(2), 2500);
      return () => clearTimeout(t);
    }
  }, [step]);

  const isValid = !!(accountId && accountName && costExportPath && roleArn);

  const StepIndicator = () => (
    <div className="flex items-center mb-5">
      {stepDefs.map((s, i) => {
        const done = currentNum > s.num;
        const active = currentNum === s.num;
        return (
          <div key={s.num} className="flex items-center min-w-0 flex-1">
            <div className="flex items-center gap-2 shrink-0">
              <div className={cn(
                "h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-all",
                active ? "bg-primary text-white" : done ? "bg-primary/15 text-primary border border-primary/30" : "bg-muted text-muted-foreground border border-cloud-border"
              )}>
                {done ? <Check className="h-3 w-3" /> : s.num}
              </div>
              <span className={cn("text-xs font-medium whitespace-nowrap", active ? "text-foreground" : done ? "text-primary" : "text-muted-foreground")}>
                {s.label}
              </span>
            </div>
            {i < stepDefs.length - 1 && (
              <div className={cn("flex-1 h-px mx-3 min-w-[8px]", done ? "bg-primary/30" : "bg-cloud-border")} />
            )}
          </div>
        );
      })}
    </div>
  );

  /* Validating */
  if (step === "validating") {
    return (
      <div>
        <StepIndicator />
        <div className="flex flex-col items-center justify-center py-10 gap-4">
          <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center">
            <Loader2 className="h-7 w-7 text-primary animate-spin" />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-foreground">Validating credentials…</p>
            <p className="text-xs text-muted-foreground mt-1">Please wait while we verify your AWS credentials.</p>
          </div>
          <div className="w-56 h-1.5 bg-muted rounded-full overflow-hidden mt-1">
            <div className="h-full bg-primary rounded-full" style={{ animation: "progress 2.5s linear forwards" }} />
          </div>
        </div>
      </div>
    );
  }

  /* Step 2: Confirmation summary */
  if (step === 2) {
    const InfoRow = ({ label, value, children }: { label: string; value?: string; children?: React.ReactNode }) => (
      <div className="flex items-start gap-3 py-2 px-3 border-b border-cloud-border/40 last:border-0">
        <span className="text-[11px] text-muted-foreground min-w-[120px] shrink-0 pt-px">{label}</span>
        <span className="text-[11px] text-foreground font-medium break-all">{children ?? value ?? "—"}</span>
      </div>
    );
    const SectionCard = ({ icon: Icon, title, color, children }: { icon: React.ElementType; title: string; color: string; children: React.ReactNode }) => (
      <div className="rounded-xl border border-cloud-border overflow-hidden">
        <div className={cn("flex items-center gap-2 px-3 py-2 border-b border-cloud-border", color)}>
          <Icon className="h-3.5 w-3.5" />
          <p className="text-[10px] font-bold uppercase tracking-wider">{title}</p>
        </div>
        <div>{children}</div>
      </div>
    );
    return (
      <div>
        <StepIndicator />
        {/* Review banner */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-primary/5 border border-primary/15 mb-3">
          <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <div>
            <p className="text-xs font-semibold text-foreground">Review your configuration</p>
            <p className="text-[10px] text-muted-foreground">Verify the details below before completing setup.</p>
          </div>
        </div>
        <div className="space-y-2.5">
          {/* Account + Cross Account side by side */}
          <div className="grid grid-cols-2 gap-2.5">
            <SectionCard icon={Settings2} title="Account Details" color="bg-blue-50 text-blue-700 border-blue-100">
              <InfoRow label="Account Name" value={accountName} />
              <InfoRow label="AWS Account ID" value={accountId} />
            </SectionCard>
            <SectionCard icon={Users} title="Cross Account Credentials" color="bg-blue-50 text-blue-700 border-blue-100">
              <InfoRow label="Role ARN" value={roleArn} />
              <InfoRow label="Session Name" value={accountName} />
            </SectionCard>
          </div>
          {/* Cost export */}
          <SectionCard icon={Database} title="Cost Data Export" color="bg-blue-50 text-blue-700 border-blue-100">
            <InfoRow label="Cost export path" value={costExportPath} />
          </SectionCard>
        </div>
        <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-cloud-border">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => setStep(1)}>Cancel</Button>
          <Button size="sm" className="h-8 text-xs" onClick={() => setStep(1)}>Done</Button>
        </div>
      </div>
    );
  }

  /* Step 1: Credentials form */
  return (
    <div>
      <StepIndicator />
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="space-y-1">
          <Label className="text-xs font-medium"><span className="text-destructive mr-0.5">*</span>AWS account ID</Label>
          <Input className="h-8 text-xs" placeholder="123456789012" value={accountId} onChange={e => setAccountId(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label className="text-xs font-medium"><span className="text-destructive mr-0.5">*</span>Account name</Label>
          <Input className="h-8 text-xs" placeholder="e.g., Amadis-CloudCADI" value={accountName} onChange={e => setAccountName(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-4">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Cost Data Export</p>
          <ol className="space-y-1.5 text-xs text-muted-foreground list-none">
            <li className="flex gap-2"><span className="shrink-0">1.</span>Follow the <span className="text-primary cursor-pointer mx-1">CloudCADI onboarding guide</span> for CUR export.</li>
            <li className="flex gap-2"><span className="shrink-0">2.</span>Enter the cost export path in the required format.</li>
          </ol>
        </div>
        <div className="flex flex-col gap-1.5 pt-1">
          <Label className="text-xs font-medium"><span className="text-destructive mr-0.5">*</span>Cost export path <Info className="inline h-3 w-3 text-muted-foreground ml-0.5 mb-0.5" /></Label>
          <Input className="h-8 text-xs" placeholder="bucket/prefix/export" value={costExportPath} onChange={e => setCostExportPath(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-foreground">Cross-account IAM role</p>
          <ol className="space-y-1.5 text-xs text-muted-foreground list-none">
            <li className="flex gap-2"><span className="shrink-0">1.</span>Download the CloudFormation template.</li>
            <li className="flex gap-2"><span className="shrink-0">2.</span>Follow the <span className="text-primary cursor-pointer mx-1">CloudCADI onboarding guide</span> to create stack.</li>
            <li className="flex gap-2"><span className="shrink-0">3.</span>Copy the Role ARN from Outputs and enter it.</li>
          </ol>
        </div>
        <div className="flex flex-col gap-2 pt-1">
          <Button size="sm" className="h-8 text-xs w-fit">Download CloudFormation template</Button>
          <div className="space-y-1">
            <Label className="text-xs font-medium"><span className="text-destructive mr-0.5">*</span>Enter the Role ARN to be assumed</Label>
            <Input className="h-8 text-xs" placeholder="arn:aws:iam::123456789012:role/CloudCADIRole" value={roleArn} onChange={e => setRoleArn(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 mt-5 pt-4 border-t border-cloud-border">
        <Button variant="outline" size="sm" className="h-8 text-xs">Cancel</Button>
        <Button size="sm" className="h-8 text-xs" disabled={!isValid} onClick={() => setStep("validating")}>Confirm</Button>
      </div>
    </div>
  );
}

/* ── AWS Wizard Entry (tabs: Auto / Manual) ── */
function AwsWizard() {
  const [awsFlow, setAwsFlow] = useState<"auto" | "manual">("auto");

  return (
    <div className="flex flex-col h-full -mt-2">
      {/* Sub-tabs — same style as Azure */}
      <div className="flex border-b border-cloud-border mb-5 -mx-6 px-6">
        <button
          onClick={() => setAwsFlow("auto")}
          className={cn(
            "px-4 py-2.5 text-xs font-semibold transition-all border-b-2 -mb-px",
            awsFlow === "auto" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          Auto Setup
        </button>
        <button
          onClick={() => setAwsFlow("manual")}
          className={cn(
            "px-4 py-2.5 text-xs font-semibold transition-all border-b-2 -mb-px",
            awsFlow === "manual" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"
          )}
        >
          Manual Setup
        </button>
      </div>
      {awsFlow === "auto" ? (
        <AwsAutoSetupWizard onBack={() => {}} />
      ) : (
        <AwsManualSetupWizard />
      )}
    </div>
  );
}

/* ── Manage Azure Subscriptions ── */
function ManageAzureSubscriptions() {
  const [selectedSource, setSelectedSource] = useState("");
  const [selectedSubs, setSelectedSubs] = useState<number[]>([]);
  const [activeSection, setActiveSection] = useState<"progress" | "onboarding">("onboarding");

  const onboardedSubs: { name: string; workspaceId: string; state: "Active" | "Pending" | "Failed" }[] = [
    { name: "prod-azure-main", workspaceId: "a1b2c3d4-1234-5678-abcd-ef0123456789", state: "Active" },
  ];
  const pendingSubs = [
    { name: "Microsoft Partner Network", workspaceId: "b604a010-080c-411f-88cb-f024e2612d94" },
    { name: "AmadisMCA", workspaceId: "87097b2d-659b-4f01-83c0-2a118c041a55" },
  ];

  const toggleSub = (i: number) =>
    setSelectedSubs(prev => prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]);

  const stateStyle = (state: string) => {
    if (state === "Active") return "bg-green-50 text-green-700 border border-green-200";
    if (state === "Pending") return "bg-yellow-50 text-yellow-700 border border-yellow-200";
    return "bg-red-50 text-red-700 border border-red-200";
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header row: account selector + stats */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-50 border border-green-200">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
            <span className="text-xs font-medium text-green-700">{onboardedSubs.length} Active</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-muted/40 border border-cloud-border">
            <div className="h-1.5 w-1.5 rounded-full bg-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">{pendingSubs.length} Pending</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Account:</span>
          <Select value={selectedSource} onValueChange={setSelectedSource}>
            <SelectTrigger className="h-7 text-xs min-w-[160px]">
              <SelectValue placeholder="Select Azure Account" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="prod-azure">prod-azure-sub</SelectItem>
              <SelectItem value="dev-azure">dev-azure-sub</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Section toggle */}
      <div className="flex border-b border-cloud-border mb-4">
        <button
          onClick={() => setActiveSection("onboarding")}
          className={cn("px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-all",
            activeSection === "onboarding" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}
        >
          Pending Onboarding
          {pendingSubs.length > 0 && (
            <span className={cn("ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold",
              activeSection === "onboarding" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
              {pendingSubs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSection("progress")}
          className={cn("px-4 py-2 text-xs font-semibold border-b-2 -mb-px transition-all",
            activeSection === "progress" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}
        >
          Onboarding Progress
        </button>
      </div>

      {/* Pending Onboarding */}
      {activeSection === "onboarding" && (
        <div className="flex flex-col flex-1">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground">Select subscriptions to enable Log Analytics.</p>
            <span className="text-[10px] text-muted-foreground">{selectedSubs.length} of {pendingSubs.length} selected</span>
          </div>
          <div className="border border-cloud-border rounded-lg overflow-hidden flex-1">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/40 border-b border-cloud-border">
                  <th className="w-9 py-2.5 px-3">
                    <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                      checked={selectedSubs.length === pendingSubs.length && pendingSubs.length > 0}
                      onChange={e => setSelectedSubs(e.target.checked ? pendingSubs.map((_, i) => i) : [])} />
                  </th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Subscription name</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Workspace ID</th>
                </tr>
              </thead>
              <tbody>
                {pendingSubs.length === 0 ? (
                  <tr><td colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No pending subscriptions found.</td></tr>
                ) : pendingSubs.map((s, i) => {
                  const checked = selectedSubs.includes(i);
                  return (
                    <tr key={i}
                      className={cn("border-b border-cloud-border/50 last:border-0 cursor-pointer transition-colors", checked ? "bg-primary/5" : "hover:bg-muted/20")}
                      onClick={() => toggleSub(i)}
                    >
                      <td className="py-2.5 px-3" onClick={e => e.stopPropagation()}>
                        <input type="checkbox" className="h-3.5 w-3.5 rounded accent-primary cursor-pointer"
                          checked={checked} onChange={() => toggleSub(i)} />
                      </td>
                      <td className="py-2.5 px-3 text-foreground font-medium">{s.name}</td>
                      <td className="py-2.5 px-3 text-muted-foreground font-mono text-[10px]">{s.workspaceId}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-cloud-border">
            <Button size="sm" className="h-8 text-xs" disabled={selectedSubs.length === 0}>
              Enable Log Analytics
            </Button>
          </div>
        </div>
      )}

      {/* Onboarding Progress */}
      {activeSection === "progress" && (
        <div className="flex flex-col flex-1">
          <p className="text-xs text-muted-foreground mb-2">Subscriptions currently onboarded to this account.</p>
          <div className="border border-cloud-border rounded-lg overflow-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/40 border-b border-cloud-border">
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Subscription name</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">Workspace ID</th>
                  <th className="text-left py-2.5 px-3 font-medium text-muted-foreground">State</th>
                </tr>
              </thead>
              <tbody>
                {onboardedSubs.length === 0 ? (
                  <tr><td colSpan={3} className="py-8 text-center text-xs text-muted-foreground">No onboarded subscriptions found for this account.</td></tr>
                ) : onboardedSubs.map((s, i) => (
                  <tr key={i} className="border-b border-cloud-border/50 last:border-0">
                    <td className="py-2.5 px-3 text-foreground font-medium">{s.name}</td>
                    <td className="py-2.5 px-3 text-muted-foreground font-mono text-[10px]">{s.workspaceId}</td>
                    <td className="py-2.5 px-3">
                      <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold", stateStyle(s.state))}>{s.state}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function AddDataSource() {
  const [selectedProvider, setSelectedProvider] = useState("AWS");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [azureFlow, setAzureFlow] = useState<"tenant-onboarding" | "manage-subscriptions">("tenant-onboarding");

  const credentialFields: Record<string, { id: string; role: string }> = {
    AWS: { id: "Account ID", role: "IAM Role ARN" },
    GCP: { id: "Project ID", role: "Service Account Key" },
    "On-Premise": { id: "Server Address", role: "Access Token" },
  };

  const resetAzure = () => { setAzureFlow("tenant-onboarding"); };

  return (
    <div className="space-y-4">
      <Card className="border-cloud-border overflow-hidden">
        <div className="flex min-h-[340px]">
          {/* Provider Sidebar */}
          <div className="w-56 border-r border-cloud-border bg-muted/30 p-3 space-y-1 shrink-0">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider px-2 mb-2">Select Provider</p>
            {providers.map((p) => (
              <button
                key={p.id}
                onClick={() => { setSelectedProvider(p.id); setSelectedType(null); setAzureFlow("tenant-onboarding"); }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all text-left",
                  selectedProvider === p.id
                    ? "bg-primary/10 text-primary border border-primary/30"
                    : "text-muted-foreground hover:bg-muted/50 border border-transparent"
                )}
              >
                <span className="flex items-center">{providerLogoMap[p.id]}</span>
                {p.label}
              </button>
            ))}
          </div>

          {/* Right Content */}
          <div className="flex-1 p-6 flex flex-col overflow-y-auto">
            {selectedProvider === "Azure" ? (
              <div className="flex flex-col h-full -mt-2">
                {/* Sub-tabs */}
                <div className="flex border-b border-cloud-border mb-5 -mx-6 px-6">
                  <button
                    onClick={() => setAzureFlow("tenant-onboarding")}
                    className={cn(
                      "px-4 py-2.5 text-xs font-semibold transition-all border-b-2 -mb-px",
                      azureFlow === "tenant-onboarding"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Tenant Onboarding
                  </button>
                  <button
                    onClick={() => setAzureFlow("manage-subscriptions")}
                    className={cn(
                      "px-4 py-2.5 text-xs font-semibold transition-all border-b-2 -mb-px",
                      azureFlow === "manage-subscriptions"
                        ? "border-primary text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Manage Subscriptions
                  </button>
                </div>
                {azureFlow === "tenant-onboarding" ? <AzureTenantWizard /> : <ManageAzureSubscriptions />}
              </div>
            ) : selectedProvider === "AWS" ? (
              <AwsWizard />
            ) : (
              <>
                <h3 className="text-base font-semibold text-foreground text-center mb-6">
                  Onboarding {selectedProvider} accounts
                </h3>
                <div className="flex-1 flex items-center justify-center gap-6">
                  <button onClick={() => setSelectedType("organization")}
                    className={cn("group flex flex-col items-center justify-center w-52 h-44 rounded-xl border-2 transition-all",
                      selectedType === "organization" ? "border-primary bg-primary/5 shadow-md" : "border-cloud-border hover:border-primary/40 hover:shadow-sm")}>
                    <div className={cn("h-12 w-12 rounded-full flex items-center justify-center mb-3 transition-colors",
                      selectedType === "organization" ? "bg-primary/15" : "bg-muted")}>
                      <Users className={cn("h-6 w-6", selectedType === "organization" ? "text-primary" : "text-muted-foreground")} />
                    </div>
                    <p className="text-sm font-semibold text-foreground">Organization onboarding</p>
                    <p className="text-xs text-muted-foreground mt-1">Quick setup for organization.</p>
                  </button>
                  <button onClick={() => setSelectedType("single")}
                    className={cn("group flex flex-col items-center justify-center w-52 h-44 rounded-xl border-2 transition-all",
                      selectedType === "single" ? "border-primary bg-primary/5 shadow-md" : "border-cloud-border hover:border-primary/40 hover:shadow-sm")}>
                    <div className={cn("h-12 w-12 rounded-full flex items-center justify-center mb-3 transition-colors",
                      selectedType === "single" ? "bg-primary/15" : "bg-muted")}>
                      <UserPlus className={cn("h-6 w-6", selectedType === "single" ? "text-primary" : "text-muted-foreground")} />
                    </div>
                    <p className="text-sm font-semibold text-foreground">Single account onboarding</p>
                    <p className="text-xs text-muted-foreground mt-1">Manual setup for single account.</p>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Non-Azure/AWS: account form */}
      {selectedProvider !== "Azure" && selectedProvider !== "AWS" && selectedType && (
        <Card className="border-primary/20 bg-primary/[0.02]">
          <CardContent className="p-5 space-y-4">
            <p className="text-sm font-medium text-foreground">
              {selectedType === "organization" ? "Organization" : "Single Account"} Details — {selectedProvider}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">Account Name</Label>
                <Input className="h-8 text-xs" placeholder={`e.g., prod-${selectedProvider.toLowerCase()}-account`} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">{credentialFields[selectedProvider]?.id || "Account ID"}</Label>
                <Input className="h-8 text-xs" placeholder="Enter ID" />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">{credentialFields[selectedProvider]?.role || "Credentials"}</Label>
                <Input className="h-8 text-xs" placeholder="Enter credentials" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" className="h-7 text-xs">Connect Account</Button>
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setSelectedType(null)}>Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Help / Support Footer */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Card className="border-cloud-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <HelpCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Help</p>
              <p className="text-[10px] text-muted-foreground">Please refer to the onboarding documents for more clarification.
                <span className="text-primary cursor-pointer ml-1">Click here</span>
              </p>
            </div>
          </CardContent>
        </Card>
        <Card className="border-cloud-border">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <MessageCircle className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-foreground">Having Trouble?</p>
              <p className="text-[10px] text-muted-foreground">Feel free to contact us and we will help you through the process.
                <span className="text-primary cursor-pointer ml-1">Contact us</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function Onboarding() {
  const navigate = useNavigate();

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate({ to: "/admin" })}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-lg font-semibold text-foreground">Cloud Onboarding</h1>
            <p className="text-xs text-muted-foreground">Connect and manage your cloud accounts</p>
          </div>
        </div>
      </div>

      {/* Two Tabs */}
      <Tabs defaultValue="list" className="w-full">
        <TabsList className="bg-muted/50 h-9">
          <TabsTrigger value="list" className="text-xs gap-1.5 data-[state=active]:bg-background">
            <Database className="h-3.5 w-3.5" />
            Data source list
          </TabsTrigger>
          <TabsTrigger value="add" className="text-xs gap-1.5 data-[state=active]:bg-background">
            <Plus className="h-3.5 w-3.5" />
            Add data source
          </TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <DataSourceList />
        </TabsContent>
        <TabsContent value="add">
          <AddDataSource />
        </TabsContent>
      </Tabs>
    </div>
  );
}
