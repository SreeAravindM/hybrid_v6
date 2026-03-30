interface CloudBadgeProps {
  cloud: string;
}

export function CloudBadge({ cloud }: CloudBadgeProps) {
  const cls =
    cloud === "Azure"
      ? "bg-primary/10 text-primary border-primary/20"
      : cloud === "AWS"
        ? "bg-warning/10 text-warning border-warning/20"
        : "bg-destructive/10 text-destructive border-destructive/20";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold border ${cls}`}
    >
      {cloud}
    </span>
  );
}
