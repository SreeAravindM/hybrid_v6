import { Bell, User, LogOut, HelpCircle } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const UNREAD_COUNT = 3;

export default function AppHeader() {
  const navigate = useNavigate();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-5 bg-card/95 backdrop-blur-sm border-b border-cloud-border shadow-sm">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold text-primary tracking-tight">
          Cloud<span className="font-light text-foreground">CADI</span>
        </h1>
        <span className="text-xs text-muted-foreground mt-1">↗ Amadis</span>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate({ to: "/notifications" })}
          className="relative p-2 rounded-full hover:bg-cloud-light transition-colors"
        >
          <Bell className="h-5 w-5 text-primary" />
          {UNREAD_COUNT > 0 && (
            <span className="absolute -top-0.5 -right-0.5 h-4 min-w-4 flex items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold px-1 ring-2 ring-card">
              {UNREAD_COUNT}
            </span>
          )}
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-semibold uppercase cursor-pointer ring-2 ring-primary/20 hover:ring-primary/40 transition-all">
              S
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-64 rounded-xl shadow-lg border border-border/40 overflow-hidden bg-card p-0">
            <div className="flex items-center gap-3 px-5 py-4 bg-muted/30">
              <Avatar className="h-10 w-10 shrink-0 border-2 border-primary/80 shadow-sm">
                <AvatarFallback className="bg-primary text-primary-foreground font-semibold text-sm">S</AvatarFallback>
              </Avatar>
              <div className="flex flex-col min-w-0 gap-0.5">
                <span className="text-[13px] font-semibold text-foreground leading-tight">Sree</span>
                <span className="text-[11px] text-muted-foreground leading-tight">sree@amadisglobal.com</span>
              </div>
            </div>
            <DropdownMenuSeparator className="m-0" />
            <div className="py-1">
              <DropdownMenuItem onClick={() => navigate({ to: "/profile" })} className="px-5 py-2.5 cursor-pointer gap-3 text-[13px] rounded-none">
                <User className="h-4 w-4 text-muted-foreground shrink-0" />
                My Profile
              </DropdownMenuItem>
              <DropdownMenuItem className="px-5 py-2.5 cursor-pointer gap-3 text-[13px] rounded-none">
                <HelpCircle className="h-4 w-4 text-muted-foreground shrink-0" />
                Help
              </DropdownMenuItem>
            </div>
            <DropdownMenuSeparator className="m-0" />
            <div className="py-1">
              <DropdownMenuItem onClick={() => navigate({ to: "/login" })} className="px-5 py-2.5 cursor-pointer gap-3 text-[13px] rounded-none text-destructive focus:text-destructive">
                <LogOut className="h-4 w-4 shrink-0" />
                Logout
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
