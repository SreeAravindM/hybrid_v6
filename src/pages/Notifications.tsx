import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Bell, Check, AlertTriangle, Info, CheckCheck, Circle, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export interface Notification {
  id: number;
  title: string;
  description: string;
  type: "warning" | "info" | "success";
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  { id: 1, title: "Budget Alert", description: "Azure subscription exceeded 80% threshold", type: "warning", time: "2 hours ago", read: false },
  { id: 2, title: "New Recommendation", description: "Downsize vm-prod-02 to save $30/mo", type: "info", time: "5 hours ago", read: false },
  { id: 3, title: "Auto-scaling Event", description: "Kubernetes cluster prod-aks scaled to 4 nodes", type: "info", time: "1 day ago", read: true },
  { id: 4, title: "Report Ready", description: "Monthly cost report for February 2026 is ready", type: "success", time: "2 days ago", read: true },
  { id: 5, title: "Idle Resource Detected", description: "VM staging-web-03 has been idle for 7 days", type: "warning", time: "3 days ago", read: false },
  { id: 6, title: "Integration Connected", description: "ServiceNow integration successfully configured", type: "success", time: "4 days ago", read: true },
  { id: 7, title: "Cost Anomaly", description: "Unexpected 40% spike in AWS compute costs", type: "warning", time: "5 days ago", read: true },
];

const typeConfig = {
  warning: { icon: AlertTriangle, color: "text-warning", bg: "bg-warning/10" },
  info: { icon: Info, color: "text-primary", bg: "bg-primary/10" },
  success: { icon: Check, color: "text-success", bg: "bg-success/10" },
};

function NotificationItem({
  n,
  onMarkRead,
}: {
  n: Notification;
  onMarkRead: (id: number) => void;
}) {
  const config = typeConfig[n.type];
  const Icon = config.icon;

  return (
    <div
      className={`flex items-start gap-3 p-3 rounded-lg border transition-colors ${
        !n.read
          ? "bg-primary/[0.03] border-primary/20"
          : "border-cloud-border hover:bg-muted/30"
      }`}
    >
      <div className={`mt-0.5 p-1.5 rounded-md ${config.bg} shrink-0`}>
        <Icon className={`h-3.5 w-3.5 ${config.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`text-sm leading-tight ${!n.read ? "font-semibold text-foreground" : "font-medium text-foreground/80"}`}>
            {n.title}
          </p>
          {!n.read && (
            <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{n.description}</p>
        <div className="flex items-center gap-2 mt-1.5">
          <Clock className="h-3 w-3 text-muted-foreground/60" />
          <span className="text-[11px] text-muted-foreground">{n.time}</span>
        </div>
      </div>
      {!n.read && (
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[11px] text-muted-foreground hover:text-primary shrink-0"
          onClick={() => onMarkRead(n.id)}
        >
          <Check className="h-3 w-3 mr-1" />
          Read
        </Button>
      )}
    </div>
  );
}

export default function Notifications() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const unread = notifications.filter((n) => !n.read);

  const markRead = (id: number) =>
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));

  const markAllRead = () =>
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground flex items-center gap-2">
          Notifications
          {unreadCount > 0 && (
            <Badge className="text-[10px] h-5 min-w-5 flex items-center justify-center px-1.5">
              {unreadCount}
            </Badge>
          )}
        </h1>
        {unreadCount > 0 && (
          <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={markAllRead}>
            <CheckCheck className="h-3.5 w-3.5 mr-1" />
            Mark all read
          </Button>
        )}
      </div>

      <Tabs defaultValue="unread">
        <TabsList>
          <TabsTrigger value="unread" className="gap-1.5">
            <Circle className="h-3 w-3" />
            Unread
            {unreadCount > 0 && (
              <span className="ml-1 text-[10px] bg-primary/20 text-primary rounded-full px-1.5 py-px font-semibold">
                {unreadCount}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="all" className="gap-1.5">
            <Bell className="h-3 w-3" />
            All
          </TabsTrigger>
        </TabsList>

        <TabsContent value="unread" className="mt-3">
          {unread.length === 0 ? (
            <Card className="border-cloud-border">
              <CardContent className="p-8 text-center">
                <CheckCheck className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground/60 mt-0.5">No unread notifications</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-1.5">
              {unread.map((n) => (
                <NotificationItem key={n.id} n={n} onMarkRead={markRead} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="mt-3">
          <div className="space-y-1.5">
            {notifications.map((n) => (
              <NotificationItem key={n.id} n={n} onMarkRead={markRead} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Export unread count for header badge
export function useUnreadCount() {
  // In a real app this would come from shared state/context
  return initialNotifications.filter((n) => !n.read).length;
}
