import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Eye, EyeOff, Plus, Trash2, Upload, Globe, X, Check } from "lucide-react";
import { useState } from "react";
import type React from "react";

/* ── Slack SVG Logo ── */
const SlackLogo = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 122.8 122.8" width="32" height="32">
    <path d="M25.8 77.6c0 7.1-5.8 12.9-12.9 12.9S0 84.7 0 77.6s5.8-12.9 12.9-12.9h12.9v12.9zm6.5 0c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9v32.3c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V77.6z" fill="#e01e5a"/>
    <path d="M45.2 25.8c-7.1 0-12.9-5.8-12.9-12.9S38.1 0 45.2 0s12.9 5.8 12.9 12.9v12.9H45.2zm0 6.5c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H12.9C5.8 58.1 0 52.3 0 45.2s5.8-12.9 12.9-12.9h32.3z" fill="#36c5f0"/>
    <path d="M97 45.2c0-7.1 5.8-12.9 12.9-12.9s12.9 5.8 12.9 12.9-5.8 12.9-12.9 12.9H97V45.2zm-6.5 0c0 7.1-5.8 12.9-12.9 12.9s-12.9-5.8-12.9-12.9V12.9C64.7 5.8 70.5 0 77.6 0s12.9 5.8 12.9 12.9v32.3z" fill="#2eb67d"/>
    <path d="M77.6 97c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9-12.9-5.8-12.9-12.9V97h12.9zm0-6.5c-7.1 0-12.9-5.8-12.9-12.9s5.8-12.9 12.9-12.9h32.3c7.1 0 12.9 5.8 12.9 12.9s-5.8 12.9-12.9 12.9H77.6z" fill="#ecb22e"/>
  </svg>
);

/* ── Integration Data ── */
interface Integration {
  id: string;
  name: string;
  logoSrc?: string;
  logoNode?: React.ReactNode;
  status: "connected" | "not_connected";
  actionLabel: string;
  type: "credentials" | "redirect" | "workspace" | "upload";
}

const integrationsList: Integration[] = [
  { id: "servicenow", name: "ServiceNow", logoSrc: "/servicenow.png", status: "not_connected", actionLabel: "Activate", type: "credentials" },
  { id: "slack", name: "Slack", logoNode: <SlackLogo />, status: "not_connected", actionLabel: "Add to Slack", type: "redirect" },
  { id: "fabric", name: "Fabric", logoSrc: "/fabric.png", status: "connected", actionLabel: "Connect", type: "workspace" },
  { id: "agent-ai", name: "Agent AI", logoSrc: "/agent-ai.png", status: "not_connected", actionLabel: "Connect", type: "upload" },
];

/* ── ServiceNow Config ── */
function ServiceNowConfig({ onClose }: { onClose: () => void }) {
  const [showPwd, setShowPwd] = useState(false);
  return (
    <div className="space-y-3 mt-3 pt-3 border-t border-cloud-border">
      <div>
        <label className="text-[11px] font-medium text-foreground mb-1 block">URL</label>
        <Input className="h-8 text-xs" placeholder="https://instance.service-now.com" />
      </div>
      <div>
        <label className="text-[11px] font-medium text-foreground mb-1 block">Username</label>
        <Input className="h-8 text-xs" placeholder="admin" />
      </div>
      <div>
        <label className="text-[11px] font-medium text-foreground mb-1 block">Password</label>
        <div className="relative">
          <Input className="h-8 text-xs pr-8" type={showPwd ? "text" : "password"} placeholder="••••••••" />
          <button onClick={() => setShowPwd(!showPwd)} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={onClose}>Clear</Button>
        <Button size="sm" className="h-7 text-xs">Activate</Button>
      </div>
    </div>
  );
}

/* ── Fabric Config ── */
const DATASOURCE_WORKSPACE: Record<string, string> = {
  partneraccount: "539dbce5-d0e3-4345-8ce1-c48747c36ac0",
  demo: "",
};

function FabricConfig({ onClose }: { onClose: () => void }) {
  const [source, setSource] = useState("partneraccount");
  const [workspaceId, setWorkspaceId] = useState(DATASOURCE_WORKSPACE["partneraccount"]);

  const handleSourceChange = (val: string) => {
    setSource(val);
    setWorkspaceId(DATASOURCE_WORKSPACE[val] ?? "");
  };

  return (
    <div className="space-y-3 mt-3 pt-3 border-t border-cloud-border">
      {/* Data source row */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] font-medium text-foreground">Data source:</span>
        <Select value={source} onValueChange={handleSourceChange}>
          <SelectTrigger className="h-7 text-xs w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="partneraccount">partneraccount</SelectItem>
            <SelectItem value="demo">Demo</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Single Workspace ID */}
      <div>
        <label className="text-[11px] font-medium text-foreground mb-1.5 block">Workspace ID</label>
        <div className="flex items-center gap-2 bg-muted/40 border border-cloud-border rounded-md px-3 py-2 group hover:bg-muted/60 transition-colors">
          <span className="text-foreground text-xs flex-1 truncate">{workspaceId || <span className="text-muted-foreground italic">No workspace ID</span>}</span>
          {workspaceId && (
            <button onClick={() => setWorkspaceId("")} className="text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all shrink-0">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        {!workspaceId && (
          <div className="flex gap-2 mt-2">
            <Input className="h-8 text-xs flex-1" placeholder="Enter workspace ID…" value={workspaceId} onChange={(e) => setWorkspaceId(e.target.value)} />
          </div>
        )}
      </div>

      <div className="flex justify-end pt-1">
        <Button size="sm" className="h-8 text-xs px-5">Done</Button>
      </div>
    </div>
  );
}

/* ── Agent AI Config ── */
function AgentAIConfig({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState("file");
  return (
    <div className="space-y-3 mt-3 pt-3 border-t border-cloud-border">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-7">
          <TabsTrigger value="file" className="text-[11px] h-5 gap-1 px-2"><Upload className="h-3 w-3" />Files</TabsTrigger>
          <TabsTrigger value="url" className="text-[11px] h-5 gap-1 px-2"><Globe className="h-3 w-3" />URL</TabsTrigger>
        </TabsList>
        <TabsContent value="file" className="mt-2">
          <div className="border-2 border-dashed border-cloud-border rounded-md p-6 text-center cursor-pointer hover:border-primary/40 transition-colors">
            <Upload className="h-5 w-5 text-muted-foreground mx-auto mb-1.5" />
            <p className="text-xs font-medium text-foreground">Choose Files</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">or drag and drop</p>
          </div>
        </TabsContent>
        <TabsContent value="url" className="mt-2">
          <Input className="h-8 text-xs" placeholder="https://example.com/agent-config.json" />
        </TabsContent>
      </Tabs>
      <div className="flex justify-end gap-2 pt-1">
        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={onClose}>Cancel</Button>
        <Button size="sm" className="h-7 text-xs">Connect</Button>
      </div>
    </div>
  );
}

/* ── Main Component ── */
export default function IntegrationsTab() {
  const [expanded, setExpanded] = useState<string | null>(null);

  const toggle = (id: string) => setExpanded((p) => (p === id ? null : id));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {integrationsList.map((intg) => {
        const isOpen = expanded === intg.id;
        return (
          <Card key={intg.id} className={`border-cloud-border transition-all ${isOpen ? "ring-1 ring-primary/20" : ""}`}>
            <CardContent className="p-4">
              {/* Header row */}
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-muted/30 border border-cloud-border flex items-center justify-center shrink-0 overflow-hidden">
                  {intg.logoSrc
                    ? <img src={intg.logoSrc} alt={intg.name} className="h-full w-full object-contain" />
                    : intg.logoNode}
                </div>
                <span className="text-sm font-medium text-foreground flex-1">{intg.name}</span>
                {intg.status === "connected" && (
                  <Badge variant="outline" className="text-[10px] h-5 mr-1 bg-success/5 text-success border-success/30">
                    <Check className="h-2.5 w-2.5 mr-0.5" />Connected
                  </Badge>
                )}
                {intg.type === "redirect" ? (
                  <Button size="sm" variant="outline" className="h-7 text-xs">{intg.actionLabel}</Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs"
                    onClick={() => toggle(intg.id)}
                  >
                    {isOpen ? (
                      <><X className="h-3 w-3 mr-1" />Close</>
                    ) : (
                      intg.actionLabel
                    )}
                  </Button>
                )}
              </div>

              {/* Inline config panel */}
              {isOpen && intg.id === "servicenow" && <ServiceNowConfig onClose={() => setExpanded(null)} />}
              {isOpen && intg.id === "fabric" && <FabricConfig onClose={() => setExpanded(null)} />}
              {isOpen && intg.id === "agent-ai" && <AgentAIConfig onClose={() => setExpanded(null)} />}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
