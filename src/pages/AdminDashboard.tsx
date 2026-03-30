import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Users, Cloud, Settings2, Search, Edit2, Shield,
  UserPlus, RefreshCw, Check, X,
  Server, Database, Globe, ChevronDown, ChevronUp, Save, ArrowRight, Trash2
} from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { StatCard } from "@/components/common/StatCard";
import { StatusBadge } from "@/components/common/StatusBadge";
import { UserAvatar } from "@/components/common/UserAvatar";

// ─── Users Data ───
const usersData = [
  { id: 1, name: "Karthick", email: "karthickp@amadisglobal.com", persona: "Engineer", org: "Amadis Technologies", phone: "9886585691", status: "Active", lastLogin: "2026-03-08" },
  { id: 2, name: "Abish", email: "abishr@amadisglobal.com", persona: "Engineer", org: "Amadis", phone: "23455666788", status: "Active", lastLogin: "2026-03-07" },
  { id: 3, name: "Sindhu", email: "sindhupriyad@amadisglobal.com", persona: "CXO", org: "Amadis Technologies", phone: "9790894678", status: "Active", lastLogin: "2026-03-06" },
  { id: 4, name: "Sree Lakshmi", email: "sreelakshmig@amadisglobal.com", persona: "Finance", org: "Amadis Global", phone: "0", status: "Inactive", lastLogin: "2026-02-20" },
];

// ─── Onboarding Data ───
const dataSources = [
  { id: 1, provider: "Azure", accountName: "prod-azure-sub", accountId: "sub-xxxx-1234", type: "Organization", status: "Connected", resources: 142, monthlyExpense: "$12,450", lastSync: "2 hrs ago" },
  { id: 2, provider: "AWS", accountName: "main-aws-org", accountId: "123456789012", type: "Organization", status: "Connected", resources: 89, monthlyExpense: "$8,320", lastSync: "1 hr ago" },
  { id: 3, provider: "GCP", accountName: "gcp-project-prod", accountId: "gcp-prod-001", type: "Single Account", status: "Syncing", resources: 34, monthlyExpense: "$3,100", lastSync: "5 min ago" },
  { id: 4, provider: "Azure", accountName: "dev-azure-sub", accountId: "sub-xxxx-5678", type: "Single Account", status: "Error", resources: 0, monthlyExpense: "$0", lastSync: "Failed" },
];

// ─── Configuration Data ───
const configSections = [
  {
    category: "General",
    icon: Settings2,
    fields: [
      { key: "org_name", label: "Organization Name", value: "Amadis Technologies", type: "text" },
      { key: "org_domain", label: "Domain", value: "amadisglobal.com", type: "text" },
      { key: "timezone", label: "Default Timezone", value: "Asia/Kolkata", type: "select", options: ["Asia/Kolkata", "America/New_York", "Europe/London", "Asia/Tokyo"] },
      { key: "currency", label: "Default Currency", value: "USD", type: "select", options: ["USD", "EUR", "GBP", "INR"] },
      { key: "fiscal_year_start", label: "Fiscal Year Start", value: "April", type: "select", options: ["January", "April", "July", "October"] },
    ],
  },
  {
    category: "Cost Thresholds",
    icon: Shield,
    fields: [
      { key: "budget_alert_pct", label: "Budget Alert Threshold (%)", value: "80", type: "text" },
      { key: "anomaly_sensitivity", label: "Anomaly Detection Sensitivity", value: "Medium", type: "select", options: ["Low", "Medium", "High"] },
      { key: "cost_allocation_method", label: "Cost Allocation Method", value: "Tag-based", type: "select", options: ["Tag-based", "Account-based", "Hybrid"] },
      { key: "showback_enabled", label: "Enable Showback Reports", value: true, type: "toggle" },
    ],
  },
  {
    category: "Optimization",
    icon: RefreshCw,
    fields: [
      { key: "auto_recommendation", label: "Auto-generate Recommendations", value: true, type: "toggle" },
      { key: "recommendation_freq", label: "Recommendation Frequency", value: "Daily", type: "select", options: ["Hourly", "Daily", "Weekly"] },
      { key: "auto_execute", label: "Auto-execute Low-risk Actions", value: false, type: "toggle" },
      { key: "retention_days", label: "Metric Retention (days)", value: "90", type: "text" },
      { key: "idle_threshold_hrs", label: "Idle Resource Threshold (hours)", value: "72", type: "text" },
    ],
  },
  {
    category: "Notifications",
    icon: Globe,
    fields: [
      { key: "email_notifications", label: "Email Notifications", value: true, type: "toggle" },
      { key: "slack_webhook", label: "Slack Webhook URL", value: "https://hooks.slack.com/services/xxx", type: "text" },
      { key: "teams_webhook", label: "MS Teams Webhook URL", value: "", type: "text" },
      { key: "digest_frequency", label: "Digest Frequency", value: "Daily", type: "select", options: ["Real-time", "Hourly", "Daily", "Weekly"] },
    ],
  },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("users");
  const [searchUser, setSearchUser] = useState("");
  const [expandedSection, setExpandedSection] = useState<string>("General");
  const [editingId, setEditingId] = useState<number | "new" | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", persona: "Engineer", org: "", phone: "" });

  const startEdit = (u: typeof usersData[0]) => {
    setEditingId(u.id);
    setEditForm({ name: u.name, email: u.email, persona: u.persona, org: u.org, phone: u.phone });
  };
  const startAdd = () => {
    setEditingId("new");
    setEditForm({ name: "", email: "", persona: "Engineer", org: "", phone: "" });
  };
  const cancelEdit = () => setEditingId(null);

  const filteredUsers = usersData.filter(
    (u) =>
      u.name.toLowerCase().includes(searchUser.toLowerCase()) ||
      u.email.toLowerCase().includes(searchUser.toLowerCase())
  );

  const totalUsers = usersData.length;
  const activeUsers = usersData.filter((u) => u.status === "Active").length;
  const totalProviders = new Set(dataSources.map((d) => d.provider)).size;
  const connectedSources = dataSources.filter((d) => d.status === "Connected").length;

  return (
    <div className="space-y-5">
      <h1 className="text-lg font-semibold text-foreground">Admin Dashboard</h1>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={<Users className="h-5 w-5" />} label="Total Users" value={totalUsers} subtext={`${activeUsers} active`} />
        <StatCard icon={<Cloud className="h-5 w-5" />} label="Cloud Providers" value={totalProviders} subtext={`${connectedSources} connected`} />
        <StatCard icon={<Database className="h-5 w-5" />} label="Data Sources" value={dataSources.length} subtext={`${dataSources.reduce((a, d) => a + d.resources, 0)} resources`} />
        <StatCard icon={<Server className="h-5 w-5" />} label="Monthly Expense" value="$23,870" subtext="across all sources" />
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="users" className="gap-1.5"><Users className="h-3.5 w-3.5" />Users</TabsTrigger>
          <TabsTrigger value="onboarding" className="gap-1.5"><Cloud className="h-3.5 w-3.5" />Onboarding</TabsTrigger>
          <TabsTrigger value="configuration" className="gap-1.5"><Settings2 className="h-3.5 w-3.5" />Configuration</TabsTrigger>
        </TabsList>

        {/* ═══════════ USERS TAB ═══════════ */}
        <TabsContent value="users" className="space-y-4">
          <Card className="border-cloud-border">
            <CardHeader className="pb-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <CardTitle className="text-sm font-medium">User Management</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      className="h-8 text-xs pl-8 w-48"
                      placeholder="Search users..."
                      value={searchUser}
                      onChange={(e) => setSearchUser(e.target.value)}
                    />
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={startAdd}
                    disabled={editingId !== null}
                  >
                    <UserPlus className="h-3.5 w-3.5 mr-1" /> Add User
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-cloud-border text-muted-foreground">
                      <th className="text-left py-2.5 px-2 font-medium">User</th>
                      <th className="text-left py-2.5 px-2 font-medium">Email</th>
                      <th className="text-left py-2.5 px-2 font-medium">Persona</th>
                      <th className="text-left py-2.5 px-2 font-medium">Organization</th>
                      <th className="text-left py-2.5 px-2 font-medium">Phone</th>
                      <th className="text-center py-2.5 px-2 font-medium">Status</th>
                      <th className="text-left py-2.5 px-2 font-medium">Last Login</th>
                      <th className="text-center py-2.5 px-2 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) =>
                      editingId === u.id ? (
                        /* ── Inline Edit Row ── */
                        <tr key={u.id} className="border-b border-cloud-border bg-muted/20">
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-2">
                              <UserAvatar initials={editForm.name.charAt(0) || u.name.charAt(0)} />
                              <Input
                                className="h-7 text-xs w-32"
                                value={editForm.name}
                                onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                                placeholder="Name"
                              />
                            </div>
                          </td>
                          <td className="py-2 px-2">
                            <Input
                              className="h-7 text-xs w-44"
                              value={editForm.email}
                              onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                              placeholder="Email"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <Select value={editForm.persona} onValueChange={(v) => setEditForm((p) => ({ ...p, persona: v }))}>
                              <SelectTrigger className="h-7 text-xs w-28"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Engineer">Engineer</SelectItem>
                                <SelectItem value="CXO">CXO</SelectItem>
                                <SelectItem value="Finance">Finance</SelectItem>
                                <SelectItem value="Admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                          </td>
                          <td className="py-2 px-2">
                            <Input
                              className="h-7 text-xs w-32"
                              value={editForm.org}
                              onChange={(e) => setEditForm((p) => ({ ...p, org: e.target.value }))}
                              placeholder="Organization"
                            />
                          </td>
                          <td className="py-2 px-2">
                            <Input
                              className="h-7 text-xs w-28"
                              value={editForm.phone}
                              onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                              placeholder="Phone"
                            />
                          </td>
                          <td className="py-2 px-2 text-center">
                            <StatusBadge status={u.status} />
                          </td>
                          <td className="py-2 px-2 text-muted-foreground">{u.lastLogin}</td>
                          <td className="py-2 px-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-success/10 text-success transition-colors" onClick={cancelEdit}>
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 text-destructive transition-colors" onClick={cancelEdit}>
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        /* ── Normal Row ── */
                        <tr key={u.id} className="border-b border-cloud-border last:border-0 hover:bg-muted/30 transition-colors">
                          <td className="py-2.5 px-2">
                            <div className="flex items-center gap-2">
                              <UserAvatar initials={u.name.charAt(0)} />
                              <span className="font-medium text-foreground">{u.name}</span>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-muted-foreground">{u.email}</td>
                          <td className="py-2.5 px-2"><Badge variant="outline" className="text-xs">{u.persona}</Badge></td>
                          <td className="py-2.5 px-2 text-muted-foreground">{u.org}</td>
                          <td className="py-2.5 px-2 text-muted-foreground">{u.phone}</td>
                          <td className="py-2.5 px-2 text-center">
                            <StatusBadge status={u.status} />
                          </td>
                          <td className="py-2.5 px-2 text-muted-foreground">{u.lastLogin}</td>
                          <td className="py-2.5 px-2 text-center">
                            <div className="flex items-center justify-center gap-1">
                              <button
                                className="h-6 w-6 flex items-center justify-center rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                onClick={() => startEdit(u)}
                                disabled={editingId !== null}
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </button>
                              <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    )}

                    {/* ── Inline Add Row ── */}
                    {editingId === "new" && (
                      <tr className="border-b border-cloud-border bg-muted/20">
                        <td className="py-2 px-2">
                          <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-muted border border-cloud-border flex items-center justify-center shrink-0">
                              <Users className="h-3.5 w-3.5 text-muted-foreground" />
                            </div>
                            <Input
                              className="h-7 text-xs w-32"
                              value={editForm.name}
                              onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
                              placeholder="Name"
                              autoFocus
                            />
                          </div>
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            className="h-7 text-xs w-44"
                            value={editForm.email}
                            onChange={(e) => setEditForm((p) => ({ ...p, email: e.target.value }))}
                            placeholder="Email"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Select value={editForm.persona} onValueChange={(v) => setEditForm((p) => ({ ...p, persona: v }))}>
                            <SelectTrigger className="h-7 text-xs w-28"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Engineer">Engineer</SelectItem>
                              <SelectItem value="CXO">CXO</SelectItem>
                              <SelectItem value="Finance">Finance</SelectItem>
                              <SelectItem value="Admin">Admin</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            className="h-7 text-xs w-32"
                            value={editForm.org}
                            onChange={(e) => setEditForm((p) => ({ ...p, org: e.target.value }))}
                            placeholder="Organization"
                          />
                        </td>
                        <td className="py-2 px-2">
                          <Input
                            className="h-7 text-xs w-28"
                            value={editForm.phone}
                            onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
                            placeholder="Phone"
                          />
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span className="text-xs text-muted-foreground">—</span>
                        </td>
                        <td className="py-2 px-2 text-muted-foreground">—</td>
                        <td className="py-2 px-2 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-success/10 text-success transition-colors" onClick={cancelEdit}>
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-destructive/10 text-destructive transition-colors" onClick={cancelEdit}>
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════ ONBOARDING TAB ═══════════ */}
        <TabsContent value="onboarding" className="space-y-4">
          <Card className="border-cloud-border">
            <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
              <div className="p-4 rounded-full bg-primary/10">
                <Cloud className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-foreground">Cloud Account Onboarding</h3>
                <p className="text-xs text-muted-foreground mt-1 max-w-md">
                  Connect your Azure, AWS, and GCP accounts to start monitoring resources, tracking costs, and generating optimization recommendations.
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[hsl(var(--success))]" /> {connectedSources} connected</span>
                <span>•</span>
                <span>{dataSources.length} total sources</span>
                <span>•</span>
                <span>{dataSources.reduce((a, d) => a + d.resources, 0)} resources</span>
              </div>
              <Button size="sm" className="h-9 text-xs gap-1.5" onClick={() => navigate({ to: "/admin/onboarding" })}>
                Manage Cloud Accounts <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ═══════════ CONFIGURATION TAB ═══════════ */}
        <TabsContent value="configuration" className="space-y-3">
          <p className="text-xs text-muted-foreground">Platform prerequisites and operational settings. Click a section to expand and edit.</p>

          {configSections.map((section) => {
            const isExpanded = expandedSection === section.category;
            const SectionIcon = section.icon;
            return (
              <Card key={section.category} className="border-cloud-border">
                <button
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-cloud-light/30 transition-colors"
                  onClick={() => setExpandedSection(isExpanded ? "" : section.category)}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-1.5 rounded-md bg-primary/10">
                      <SectionIcon className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{section.category}</p>
                      <p className="text-[10px] text-muted-foreground">{section.fields.length} settings</p>
                    </div>
                  </div>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                </button>

                {isExpanded && (
                  <CardContent className="pt-0 pb-4">
                    <div className="border-t border-cloud-border pt-4 space-y-3">
                      {section.fields.map((field) => (
                        <div key={field.key} className="flex items-center justify-between py-1.5">
                          <Label className="text-xs text-muted-foreground w-1/3">{field.label}</Label>
                          <div className="w-2/3 max-w-xs">
                            {field.type === "toggle" ? (
                              <Switch defaultChecked={field.value as boolean} />
                            ) : field.type === "select" ? (
                              <Select defaultValue={field.value as string}>
                                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  {(field.options || []).map((opt) => (
                                    <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            ) : (
                              <Input className="h-8 text-xs" defaultValue={field.value as string} />
                            )}
                          </div>
                        </div>
                      ))}
                      <div className="flex justify-end pt-2">
                        <Button size="sm" className="h-7 text-xs gap-1"><Save className="h-3 w-3" /> Save Changes</Button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
