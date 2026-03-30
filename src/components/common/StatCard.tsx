import type { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  subtext?: string;
  iconClassName?: string;
  iconBgClassName?: string;
}

export function StatCard({
  icon,
  label,
  value,
  subtext,
  iconClassName,
  iconBgClassName,
}: StatCardProps) {
  return (
    <Card className="border-cloud-border">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`p-2 rounded-lg ${iconBgClassName ?? "bg-primary/10"}`}>
          <span className={iconClassName ?? "text-primary"}>{icon}</span>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold text-foreground">{value}</p>
          {subtext !== undefined && (
            <p className="text-xs text-muted-foreground">{subtext}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
