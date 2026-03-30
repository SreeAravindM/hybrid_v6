import { Outlet } from "@tanstack/react-router";
import AppHeader from "./AppHeader";
import AppSidebar from "./AppSidebar";
import { SidebarProvider, useSidebarState } from "./SidebarContext";
import { cn } from "@/lib/utils";
import AmBlueChat from "../chat/AmBlueChat";

function LayoutInner() {
  const { collapsed } = useSidebarState();

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <AppSidebar />
      <main className={cn("mt-16 p-5 min-h-[calc(100vh-4rem)] transition-all duration-200", collapsed ? "ml-16" : "ml-56")}>
        <Outlet />
      </main>
      <footer className={cn("py-4 text-center text-xs text-muted-foreground border-t border-cloud-border transition-all duration-200", collapsed ? "ml-16" : "ml-56")}>
        Copyright ©2026 All rights reserved | <a href="https://www.amadisglobal.com" className="text-primary hover:underline">www.amadisglobal.com</a>
      </footer>
      <AmBlueChat />
    </div>
  );
}

export default function AppLayout() {
  return (
    <SidebarProvider>
      <LayoutInner />
    </SidebarProvider>
  );
}
