import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  DollarSign,
  TrendingUp,
  Lightbulb,
  Settings,
  Container,
  Database,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Users,
  Zap,
  Server,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSidebarState } from "./SidebarContext";

const navItems = [
  { path: "/admin", label: "Admin Dashboard", icon: Users },
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/cost-summary", label: "Cost Summary", icon: DollarSign },
  { path: "/performance", label: "Performance", icon: TrendingUp },
  { path: "/advisory", label: "Advisor Recommendation", icon: Lightbulb },
  { path: "/automation", label: "Automation", icon: Zap },
  { path: "/kubernetes", label: "Kubernetes", icon: Container },
  { path: "/databricks", label: "Databricks", icon: Database },
  { path: "/fabric", label: "Microsoft Fabric", icon: BarChart3 },
  { path: "/on-premise", label: "On-Premise", icon: Server },
  { path: "/settings", label: "Settings", icon: Settings },
];

export default function AppSidebar() {
  const { collapsed, toggle } = useSidebarState();
  const { location } = useRouterState();

  return (
    <aside
      className={cn(
        "fixed left-0 top-16 bottom-0 z-40 flex flex-col border-r border-cloud-border bg-card transition-all duration-200",
        collapsed ? "w-16" : "w-56",
      )}
    >
      <div className="flex-1 overflow-y-auto py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 mx-2 my-0.5 rounded-md text-sm transition-colors",
                isActive ? "bg-cloud-light text-primary font-medium" : "text-foreground hover:bg-cloud-light/50",
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </div>
      <button
        onClick={toggle}
        className="flex items-center justify-center p-3 border-t border-cloud-border hover:bg-cloud-light/50 transition-colors"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  );
}
