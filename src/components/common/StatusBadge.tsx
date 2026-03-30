import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const statusColors: Record<string, string> = {
  Connected: "bg-[hsl(var(--success))]",
  Active: "bg-[hsl(var(--success))]",
  Syncing: "bg-[hsl(var(--warning))]",
  Pending: "bg-[hsl(var(--warning))]",
  Error: "bg-destructive",
  Inactive: "bg-muted-foreground",
};

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <Badge
      className={cn(
        "text-xs text-primary-foreground",
        statusColors[status] ?? "bg-muted-foreground",
      )}
    >
      {status}
    </Badge>
  );
}
