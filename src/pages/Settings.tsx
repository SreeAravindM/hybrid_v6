import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, Check, ChevronDown, ChevronRight, ArrowLeft } from "lucide-react";
import { useState } from "react";
import IntegrationsTab from "@/components/settings/IntegrationsTab";
import AlertsTab from "@/components/settings/AlertsTab";
import DatabricksTab from "@/components/settings/DatabricksTab";

/* ── Custom Tag Groups (left panel) ── */
const initialTagGroups = [
  {
    name: "Application",
    active: true,
    tags: ["team", "aks-managed-cluster-name", "aks-managed-cluster-rg", "Owner", "aks-managed-type", "k8s-label/app"],
  },
  {
    name: "Production",
    active: true,
    tags: ["env", "region", "tier", "cost-center"],
  },
  {
    name: "CreatedBy",
    active: false,
    tags: ["creator", "department", "project-id"],
  },
  {
    name: "Environment",
    active: true,
    tags: ["dev", "staging", "prod", "qa"],
  },
  {
    name: "Kubernetes",
    active: true,
    tags: ["cluster-name", "namespace", "node-pool"],
  },
  {
    name: "DatabrickResources",
    active: false,
    tags: ["workspace", "cluster-id", "job-id"],
  },
];

/* ── Data Source Tag Keys (right panel) ── */
const dataSourceTagKeys: Record<string, Record<string, { tags: string[]; selected: string[] }>> = {
  ALL: {
    Demo: {
      tags: ["ServingType", "aws:cloudformation:stack-name", "Owner", "ModelServing", "Vendor", "env", "Abish", "Name", "aws:ec2launchtemplate.id", "EndpointId", "TaskDefinitionOwner", "aws:cloudformation:stack-id", "eks-cluster-name", "name", "createdBy"],
      selected: ["Owner", "env", "TaskDefinitionOwner", "createdBy"],
    },
    Production: {
      tags: ["environment", "cost-center", "team", "Owner", "region", "service-name"],
      selected: ["Owner", "environment"],
    },
  },
  AZURE: {
    Demo: {
      tags: ["aks-managed-cluster-name", "Owner", "environment", "createdBy", "department"],
      selected: ["Owner", "createdBy"],
    },
  },
  AWS: {
    Demo: {
      tags: ["aws:cloudformation:stack-name", "ServingType", "env", "TaskDefinitionOwner", "eks-cluster-name"],
      selected: ["env", "TaskDefinitionOwner"],
    },
  },
  GCP: {
    Demo: {
      tags: ["gcp-project", "gke-cluster", "labels/env", "labels/team"],
      selected: ["labels/env"],
    },
  },
};


const alerts = [
  { name: "Budget Exceeded", type: "Cost", threshold: "$1000/mo", status: "Active", provider: "Azure" },
  { name: "High CPU", type: "Performance", threshold: ">90%", status: "Active", provider: "All" },
];

/* ── Tags Tab Component ── */
function TagsTab() {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({ Application: true });
  const [selectedGroupTags, setSelectedGroupTags] = useState<Record<string, string[]>>({});
  const [provider, setProvider] = useState("ALL");
  const [dataSource, setDataSource] = useState("Demo");
  const [selectedSourceTags, setSelectedSourceTags] = useState<string[]>(
    dataSourceTagKeys.ALL.Demo.selected
  );

  const toggleGroup = (name: string) =>
    setExpandedGroups((p) => ({ ...p, [name]: !p[name] }));

  const toggleGroupTag = (group: string, tag: string) =>
    setSelectedGroupTags((p) => {
      const cur = p[group] || [];
      return { ...p, [group]: cur.includes(tag) ? cur.filter((t) => t !== tag) : [...cur, tag] };
    });

  const toggleSourceTag = (tag: string) =>
    setSelectedSourceTags((p) => (p.includes(tag) ? p.filter((t) => t !== tag) : [...p, tag]));

  const providerData = dataSourceTagKeys[provider] || {};
  const sources = Object.keys(providerData);
  const currentSource = providerData[dataSource] || providerData[sources[0]] || { tags: [], selected: [] };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Left: Custom Tag Groups */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">Custom Tag List</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Default tag group keys across Azure, AWS, GCP</p>
            </div>
            <div className="flex gap-1.5">
              <Button variant="outline" size="sm" className="h-7 text-xs">
                <Plus className="h-3 w-3 mr-1" /> Create
              </Button>
              <Button variant="outline" size="sm" className="h-7 text-xs text-destructive hover:text-destructive">
                <Trash2 className="h-3 w-3 mr-1" /> Remove
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-0.5 max-h-[420px] overflow-y-auto pr-1">
            {initialTagGroups.map((group) => (
              <div key={group.name}>
                {/* Group header */}
                <button
                  onClick={() => toggleGroup(group.name)}
                  className="flex items-center gap-1.5 w-full py-1.5 px-1 rounded hover:bg-muted/50 transition-colors text-left"
                >
                  {expandedGroups[group.name] ? (
                    <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                  <span className="text-xs font-semibold text-foreground">{group.name}</span>
                  {group.active && <Check className="h-3 w-3 text-success ml-1" />}
                  <span className="text-[10px] text-muted-foreground ml-auto">{group.tags.length} keys</span>
                </button>
                {/* Expanded tag list */}
                {expandedGroups[group.name] && (
                  <div className="ml-5 border-l border-cloud-border pl-3 py-1 space-y-1">
                    {group.tags.map((tag) => (
                      <label
                        key={tag}
                        className="flex items-center gap-2 py-0.5 cursor-pointer hover:bg-muted/30 rounded px-1 -mx-1"
                      >
                        <Checkbox
                          checked={(selectedGroupTags[group.name] || []).includes(tag)}
                          onCheckedChange={() => toggleGroupTag(group.name, tag)}
                          className="h-3.5 w-3.5"
                        />
                        <span className="text-xs text-foreground">{tag}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Right: Data Source Tag Keys */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-sm font-medium">Tag Key List of Data Sources</CardTitle>
              <p className="text-[11px] text-muted-foreground mt-0.5">Tag keys across Azure, AWS, GCP</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Provider</span>
              <Select value={provider} onValueChange={setProvider}>
                <SelectTrigger className="h-7 text-xs w-20"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">ALL</SelectItem>
                  <SelectItem value="AZURE">AZURE</SelectItem>
                  <SelectItem value="AWS">AWS</SelectItem>
                  <SelectItem value="GCP">GCP</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between mt-2">
            <Button variant="outline" size="sm" className="h-7 text-xs">
              <ArrowLeft className="h-3 w-3 mr-1" /> Add
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground uppercase tracking-wide">Data source</span>
              <Select value={dataSource} onValueChange={setDataSource}>
                <SelectTrigger className="h-7 text-xs w-28"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {sources.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-1">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-medium text-foreground uppercase tracking-wide">
              {provider} / {dataSource}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {selectedSourceTags.length} selected
            </span>
          </div>
          <div className="space-y-0.5 max-h-[380px] overflow-y-auto pr-1">
            {currentSource.tags.map((tag) => (
              <label
                key={tag}
                className="flex items-center gap-2 py-1 cursor-pointer hover:bg-muted/30 rounded px-1 -mx-1"
              >
                <Checkbox
                  checked={selectedSourceTags.includes(tag)}
                  onCheckedChange={() => toggleSourceTag(tag)}
                  className="h-3.5 w-3.5"
                />
                <span className="text-xs text-foreground">{tag}</span>
              </label>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("tags");

  return (
    <div className="space-y-5">
      <h1 className="text-lg font-semibold text-foreground">Settings</h1>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="tags">Tags</TabsTrigger>
          <TabsTrigger value="integrations">Integration</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="databricks">Databricks</TabsTrigger>
        </TabsList>

        <TabsContent value="tags" className="space-y-4">
          <TagsTab />
        </TabsContent>

        <TabsContent value="integrations" className="space-y-4">
          <IntegrationsTab />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <AlertsTab />
        </TabsContent>

        <TabsContent value="databricks" className="space-y-4">
          <DatabricksTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}