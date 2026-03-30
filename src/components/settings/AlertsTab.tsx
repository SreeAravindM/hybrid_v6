import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Plus, X, Trash2, Bell, AlertTriangle, DollarSign, Cpu } from "lucide-react";

interface Alert {
  name: string;
  type: string;
  provider: string;
  account: string;
  alertType: string;
  percentage: string;
  threshold: string;
  period: string;
  notificationType: string;
  recipients: string;
  status: string;
}

const initialAlerts: Alert[] = [
  {
    name: "Budget Exceeded",
    type: "Cost",
    provider: "Azure",
    account: "Production",
    alertType: "Account",
    percentage: "90",
    threshold: "Greater than",
    period: "Every day",
    notificationType: "Email",
    recipients: "admin@company.com",
    status: "Active",
  },
  {
    name: "High CPU",
    type: "Performance",
    provider: "AWS",
    account: "Dev-Account",
    alertType: "Services",
    percentage: "90",
    threshold: "Greater than",
    period: "Every day",
    notificationType: "Email",
    recipients: "ops@company.com",
    status: "Active",
  },
];

const typeIcon: Record<string, typeof DollarSign> = {
  Cost: DollarSign,
  Performance: Cpu,
};

export default function AlertsTab() {
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [showForm, setShowForm] = useState(false);

  // form state
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [account, setAccount] = useState("");
  const [alertType, setAlertType] = useState("");
  const [percentage, setPercentage] = useState("");
  const [threshold, setThreshold] = useState("");
  const [period, setPeriod] = useState("");
  const [notificationType, setNotificationType] = useState("Email");
  const [recipients, setRecipients] = useState("");

  const resetForm = () => {
    setName(""); setProvider(""); setAccount(""); setAlertType("");
    setPercentage(""); setThreshold(""); setPeriod("");
    setNotificationType("Email"); setRecipients("");
    setShowForm(false);
  };

  const handleCreate = () => {
    if (!name || !provider || !alertType || !percentage) return;
    setAlerts((prev) => [
      ...prev,
      {
        name, type: alertType === "Account" ? "Cost" : "Performance",
        provider, account, alertType, percentage,
        threshold: threshold || "Greater than",
        period: period || "Every day",
        notificationType, recipients, status: "Active",
      },
    ]);
    resetForm();
  };

  const removeAlert = (idx: number) => setAlerts((p) => p.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {/* Inline Create Form */}
      {showForm && (
        <Card className="border-cloud-border">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium flex items-center gap-1.5">
                <Bell className="h-3.5 w-3.5 text-primary" /> New Alert Rule
              </CardTitle>
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={resetForm}>
                <X className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            {/* Row 1: Name + Provider */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Alert Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  value={name} onChange={(e) => setName(e.target.value)}
                  placeholder="Enter alert name" className="h-8 text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Provider <span className="text-destructive">*</span>
                </Label>
                <RadioGroup value={provider} onValueChange={setProvider} className="flex gap-4 pt-1">
                  {["Azure", "AWS", "GCP"].map((p) => (
                    <div key={p} className="flex items-center gap-1.5">
                      <RadioGroupItem value={p} id={`prov-${p}`} className="h-3.5 w-3.5" />
                      <Label htmlFor={`prov-${p}`} className="text-xs font-normal cursor-pointer">{p}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>

            {/* Row 2: Account + Alert Type */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Account <span className="text-destructive">*</span>
                </Label>
                <Select value={account} onValueChange={setAccount}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Select account" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Production">Production</SelectItem>
                    <SelectItem value="Dev-Account">Dev-Account</SelectItem>
                    <SelectItem value="Staging">Staging</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Alert Type <span className="text-destructive">*</span>
                </Label>
                <RadioGroup value={alertType} onValueChange={setAlertType} className="flex gap-4 pt-1">
                  {["Account", "Services", "Tags"].map((t) => (
                    <div key={t} className="flex items-center gap-1.5">
                      <RadioGroupItem value={t} id={`at-${t}`} className="h-3.5 w-3.5" />
                      <Label htmlFor={`at-${t}`} className="text-xs font-normal cursor-pointer">{t}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>

            {/* Row 3: Percentage + Threshold */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">
                  Percentage <span className="text-destructive">*</span>
                </Label>
                <Input
                  type="number" value={percentage} onChange={(e) => setPercentage(e.target.value)}
                  placeholder="e.g. 90" className="h-8 text-xs" min={1} max={100}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Threshold</Label>
                <RadioGroup value={threshold} onValueChange={setThreshold} className="flex gap-4 pt-1">
                  {["Greater than", "Less than", "Both"].map((t) => (
                    <div key={t} className="flex items-center gap-1.5">
                      <RadioGroupItem value={t} id={`th-${t}`} className="h-3.5 w-3.5" />
                      <Label htmlFor={`th-${t}`} className="text-xs font-normal cursor-pointer">{t}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            </div>

            {/* Row 4: Period + Notification */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-[11px] text-muted-foreground">Period</Label>
                <RadioGroup value={period} onValueChange={setPeriod} className="flex gap-4 pt-1">
                  {["Every day", "Every week"].map((p) => (
                    <div key={p} className="flex items-center gap-1.5">
                      <RadioGroupItem value={p} id={`pd-${p}`} className="h-3.5 w-3.5" />
                      <Label htmlFor={`pd-${p}`} className="text-xs font-normal cursor-pointer">{p}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Notification <span className="text-destructive">*</span>
                  </Label>
                  <Select value={notificationType} onValueChange={setNotificationType}>
                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Email">Email</SelectItem>
                      <SelectItem value="Slack">Slack</SelectItem>
                      <SelectItem value="Teams">Teams</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">
                    Recipients <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    value={recipients} onChange={(e) => setRecipients(e.target.value)}
                    placeholder="Enter email" className="h-8 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-1 border-t border-cloud-border">
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={resetForm}>Cancel</Button>
              <Button size="sm" className="h-7 text-xs" onClick={handleCreate}>Create Alert</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Alert Rules Table */}
      <Card className="border-cloud-border">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">Alert Rules</CardTitle>
            {!showForm && (
              <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => setShowForm(true)}>
                <Plus className="h-3 w-3 mr-1" /> Add Alert
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <AlertTriangle className="h-6 w-6 mb-2" />
              <p className="text-xs">No alert rules configured</p>
            </div>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-cloud-border text-muted-foreground">
                  <th className="text-left py-2 font-medium">Alert</th>
                  <th className="text-left py-2 font-medium">Type</th>
                  <th className="text-left py-2 font-medium">Provider</th>
                  <th className="text-left py-2 font-medium">Threshold</th>
                  <th className="text-left py-2 font-medium">Period</th>
                  <th className="text-left py-2 font-medium">Notify</th>
                  <th className="text-center py-2 font-medium">Status</th>
                  <th className="text-center py-2 font-medium w-8"></th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((a, i) => {
                  const Icon = typeIcon[a.type] || AlertTriangle;
                  return (
                    <tr key={i} className="border-b border-cloud-border last:border-0 hover:bg-muted/30 transition-colors">
                      <td className="py-2 font-medium text-foreground">
                        <div className="flex items-center gap-1.5">
                          <Icon className="h-3 w-3 text-muted-foreground" />
                          {a.name}
                        </div>
                      </td>
                      <td className="py-2">{a.type}</td>
                      <td className="py-2">{a.provider}</td>
                      <td className="py-2">{a.threshold} {a.percentage}%</td>
                      <td className="py-2">{a.period}</td>
                      <td className="py-2">
                        <span className="text-muted-foreground">{a.notificationType}</span>
                      </td>
                      <td className="py-2 text-center">
                        <Badge className="text-[10px] bg-success/15 text-success border-0 hover:bg-success/15">
                          {a.status}
                        </Badge>
                      </td>
                      <td className="py-2 text-center">
                        <Button
                          variant="ghost" size="sm"
                          className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                          onClick={() => removeAlert(i)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
